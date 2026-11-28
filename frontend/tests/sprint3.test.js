const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const adapter = require('../src/services/data-adapter.js');
const sourceApi = require('../src/services/source-api.js');
global.KenworthEvidenceEngine = require('../src/features/alerts/evidence-engine.js');
const alertEngine = require('../src/features/alerts/alert-engine.js');

const dataRoot = path.join(__dirname, '..', '..', 'data', 'synthetic', 'kenworth');
const csvText = fs.readFileSync(path.join(dataRoot, 'events', 'eventos_normalizados.csv'), 'utf8');
const jsonlText = fs.readFileSync(path.join(dataRoot, 'events', 'eventos_normalizados.jsonl'), 'utf8');
const referenceText = fs.readFileSync(path.join(dataRoot, 'validation', 'Referencia_alertas.csv'), 'utf8');
const context = {
  INV: [
    { nombre_prueba: 'ADMIN-LAB', ip_prueba: '10.60.0.20', criticidad: 'Alta', responsable_rol: 'Infraestructura' },
    { nombre_prueba: 'BACKUP-LAB', ip_prueba: '10.60.30.10', criticidad: 'Alta', responsable_rol: 'Infraestructura' },
    { nombre_prueba: 'PC-LAB-01', ip_prueba: '10.60.40.21', criticidad: 'Media', responsable_rol: 'Soporte' },
    { nombre_prueba: 'DB-LAB', ip_prueba: '10.60.20.20', criticidad: 'Alta', responsable_rol: 'Datos' },
    { nombre_prueba: 'WEB-LAB', ip_prueba: '10.60.10.10', criticidad: 'Alta', responsable_rol: 'Aplicaciones' }
  ],
  POL: [{ regla_id: 'R03', origen: 'ADMIN-LAB', destino: 'Servidores', servicio: 'TCP/22,TCP/3389', accion: 'allow', registro: 'si', observacion: 'Administración de prueba' }],
  CH: [{ cambio_id: 'CH01', activo: 'BACKUP-LAB', inicio: '2026-11-20T02:00:00', fin: '2026-11-20T02:30:00', origen_autorizado: '10.60.0.20', usuario_prueba: 'admin_prueba', motivo: 'Revisión programada de copia', limite: 'No autoriza envío externo de datos' }],
  HAL: [],
  SRV: {}
};

function makeFailedEvents(minutes) {
  return minutes.map(function (minute, index) {
    return {
      evento_id: 'T' + index,
      fecha_hora: '2026-11-20T10:' + String(minute).padStart(2, '0') + ':00',
      zona_horaria: 'America/Bogota',
      tipo: 'autenticacion',
      origen_ip: '10.60.40.21',
      destino_ip: '10.60.20.20',
      puerto_destino: '22',
      accion: 'allow',
      regla_id: 'R02',
      usuario_prueba: 'usuario_prueba',
      resultado: 'fallo',
      bytes: '1200'
    };
  });
}

const parameters = { fallos: 5, vent: 10, h0: 7, h1: 19, vol: 50000000, deny: 5 };

test('valida el contrato del catálogo y rechaza catálogos incompletos', function () {
  const catalog = sourceApi.validateCatalog({
    conjunto_id: 'eventos_normalizados',
    fuentes: [{
      fuente_id: 'eventos-csv',
      etiqueta: 'Eventos normalizados (CSV)',
      formato: 'csv',
      contenido_url: '/fuentes/eventos-csv/contenido'
    }]
  });
  assert.equal(catalog.fuentes.length, 1);
  assert.throws(function () {
    sourceApi.validateCatalog({ conjunto_id: 'otro', fuentes: [] });
  }, /conjunto_id/);
  assert.throws(function () {
    sourceApi.validateCatalog({
      conjunto_id: 'eventos_normalizados',
      fuentes: [{ fuente_id: 'eventos-csv', etiqueta: 'CSV', formato: 'txt', contenido_url: '/contenido' }]
    });
  }, /formato/);
  assert.throws(function () {
    sourceApi.validateCatalog({
      conjunto_id: 'eventos_normalizados',
      fuentes: [{ fuente_id: 'eventos-csv', etiqueta: 'CSV', formato: 'csv', contenido_url: '//example.invalid/contenido' }]
    });
  }, /URL de contenido no válida/);
});

test('fetchCatalog usa la ruta relativa y fetchSourceContent carga una sola fuente', async function () {
  const calls = [];
  const source = {
    fuente_id: 'eventos-jsonl',
    etiqueta: 'Eventos normalizados (JSONL)',
    formato: 'jsonl',
    contenido_url: '/fuentes/eventos-jsonl/contenido'
  };
  const mockFetch = async function (url) {
    calls.push(url);
    if (url === '/fuentes') {
      return { ok: true, status: 200, json: async function () {
        return { conjunto_id: 'eventos_normalizados', fuentes: [source] };
      } };
    }
    if (url === source.contenido_url) {
      return { ok: true, status: 200, text: async function () { return '{"evento_id":"E1"}\n'; } };
    }
    throw new Error('URL inesperada');
  };

  const catalog = await sourceApi.fetchCatalog(mockFetch);
  const content = await sourceApi.fetchSourceContent(catalog.fuentes[0], mockFetch);
  assert.deepEqual(calls, ['/fuentes', '/fuentes/eventos-jsonl/contenido']);
  assert.equal(content, '{"evento_id":"E1"}\n');
});

test('reporta errores HTTP de catálogo y lectura', async function () {
  await assert.rejects(
    sourceApi.fetchCatalog(async function () { return { ok: false, status: 503 }; }),
    /catálogo.*503/i
  );
  await assert.rejects(
    sourceApi.fetchSourceContent({
      fuente_id: 'eventos-csv',
      etiqueta: 'CSV',
      formato: 'csv',
      contenido_url: '/fuentes/eventos-csv/contenido'
    }, async function () { return { ok: false, status: 500 }; }),
    /contenido.*500/i
  );
});

test('CSV y JSONL normalizan el mismo conjunto de 324 eventos', function () {
  const csvEvents = adapter.parseFile('eventos_normalizados.csv', csvText);
  const jsonlEvents = adapter.parseFile('eventos_normalizados.jsonl', jsonlText);
  assert.equal(csvEvents.length, 324);
  assert.equal(jsonlEvents.length, 324);
  assert.deepEqual(jsonlEvents, csvEvents);
  assert.equal(new Set(csvEvents.map(function (event) { return event.evento_id; })).size, 324);
});

test('los dos formatos generan las seis señales de referencia y los mismos análisis', function () {
  const csvEvents = adapter.parseFile('eventos_normalizados.csv', csvText);
  const jsonlEvents = adapter.parseFile('eventos_normalizados.jsonl', jsonlText);
  const parseReference = function (text) {
    return text.trim().split(/\r?\n/).slice(1).map(function (line) {
      const fields = line.split(',');
      return { evento_id: fields[1], tipo: fields[3] };
    });
  };
  const expected = parseReference(referenceText);
  const csvSignals = alertEngine.detectSignals(csvEvents, parameters);
  const jsonlSignals = alertEngine.detectSignals(jsonlEvents, parameters);
  const referenceSignals = function (signals) {
    return signals.filter(function (signal) { return signal.t !== 'Bloqueos repetidos'; })
      .map(function (signal) { return [signal.e.evento_id, signal.t]; });
  };
  assert.deepEqual(referenceSignals(csvSignals), expected.map(function (signal) { return [signal.evento_id, signal.tipo]; }));
  assert.deepEqual(referenceSignals(jsonlSignals), expected.map(function (signal) { return [signal.evento_id, signal.tipo]; }));
  assert.deepEqual(csvSignals.map(function (signal) { return [signal.e.evento_id, signal.t]; }), jsonlSignals.map(function (signal) { return [signal.e.evento_id, signal.t]; }));
  assert.deepEqual(alertEngine.analyze(csvEvents, parameters, context), alertEngine.analyze(jsonlEvents, parameters, context));
});

test('rechaza archivos JSONL malformados y CSV sin columna obligatoria', function () {
  assert.throws(function () { adapter.parseFile('eventos.jsonl', '{"evento_id":\n'); }, /JSONL inválido en la línea 1/);
  assert.throws(function () { adapter.parseFile('eventos.csv', 'evento_id,fecha_hora\nE1,2026-11-20T10:00:00\n'); }, /Falta la columna obligatoria/);
});

test('rechaza ID duplicado en un solo archivo', function () {
  const event = makeFailedEvents([0])[0];
  const text = JSON.stringify(event) + '\n' + JSON.stringify(event);
  assert.throws(function () { adapter.parseFile('eventos.jsonl', text); }, /está duplicado/);
});

test('CSV respeta comas y comillas escapadas dentro de un campo', function () {
  const event = makeFailedEvents([0])[0];
  const headers = adapter.requiredFields;
  const values = headers.map(function (field) {
    return field === 'usuario_prueba' ? '"usuario, ""demo"""' : event[field];
  });
  const parsed = adapter.parseFile('eventos.csv', headers.join(',') + '\r\n' + values.join(',') + '\r\n');
  assert.equal(parsed[0].usuario_prueba, 'usuario, "demo"');
});

test('mantiene los umbrales de cuatro, cinco y diez minutos', function () {
  assert.equal(alertEngine.detectSignals(makeFailedEvents([0, 1, 2, 3]), parameters).filter(function (signal) {
    return signal.t === 'Fallos repetidos';
  }).length, 0);
  assert.equal(alertEngine.detectSignals(makeFailedEvents([0, 1, 2, 3, 4]), parameters).filter(function (signal) {
    return signal.t === 'Fallos repetidos';
  }).length, 1);
  assert.equal(alertEngine.detectSignals(makeFailedEvents([0, 2, 4, 6, 10]), parameters).filter(function (signal) {
    return signal.t === 'Fallos repetidos';
  }).length, 1);
});

test('CH01 conserva el cierre justificado para actividad autorizada', function () {
  const events = ['02:00:00', '02:01:00', '02:02:00'].map(function (time, index) {
    return {
      evento_id: 'B' + index,
      fecha_hora: '2026-11-20T' + time,
      zona_horaria: 'America/Bogota',
      tipo: 'autenticacion',
      origen_ip: '10.60.0.20',
      destino_ip: '10.60.30.10',
      puerto_destino: '22',
      accion: 'allow',
      regla_id: 'R03',
      usuario_prueba: 'admin_prueba',
      resultado: 'exito',
      bytes: '1200'
    };
  });
  const cases = alertEngine.analyze(events, parameters, context);
  assert.equal(cases.length, 3);
  assert.ok(cases.every(function (item) { return item.disp.startsWith('Cerrar con justificación: coincide con CH01'); }));
});
