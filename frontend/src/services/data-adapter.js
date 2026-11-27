(function (root) {
  const REQUIRED_FIELDS = [
    'evento_id',
    'fecha_hora',
    'zona_horaria',
    'tipo',
    'origen_ip',
    'destino_ip',
    'puerto_destino',
    'accion',
    'regla_id',
    'usuario_prueba',
    'resultado',
    'bytes'
  ];

  function normalizeRecords(records) {
    if (!records.length) {
      throw new Error('El archivo no contiene eventos.');
    }

    const ids = new Set();
    return records.map(function (record, index) {
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error('El registro ' + (index + 1) + ' no es un objeto válido.');
      }

      const normalized = {};
      REQUIRED_FIELDS.forEach(function (field) {
        if (!Object.prototype.hasOwnProperty.call(record, field)) {
          throw new Error('Falta la columna obligatoria "' + field + '" en el registro ' + (index + 1) + '.');
        }
        const value = record[field];
        if (value === null || value === undefined || String(value).trim() === '') {
          throw new Error('El campo "' + field + '" está vacío en el registro ' + (index + 1) + '.');
        }
        normalized[field] = String(value).trim();
      });

      if (ids.has(normalized.evento_id)) {
        throw new Error('El ID de evento "' + normalized.evento_id + '" está duplicado.');
      }
      ids.add(normalized.evento_id);

      Object.keys(record).forEach(function (field) {
        if (!Object.prototype.hasOwnProperty.call(normalized, field)) {
          const value = record[field];
          normalized[field] = value === null || value === undefined ? '' : String(value).trim();
        }
      });

      return normalized;
    });
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;
    let closedQuote = false;
    text = String(text).replace(/^\uFEFF/, '');

    function finishRow() {
      row.push(field);
      field = '';
      closedQuote = false;
      if (row.some(function (value) { return value !== ''; })) rows.push(row);
      row = [];
    }

    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      if (quoted) {
        if (char === '"') {
          if (text[index + 1] === '"') {
            field += '"';
            index += 1;
          } else {
            quoted = false;
            closedQuote = true;
          }
        } else {
          field += char;
        }
      } else if (closedQuote && char === ',') {
        row.push(field);
        field = '';
        closedQuote = false;
      } else if (closedQuote && (char === '\n' || char === '\r')) {
        if (char === '\r' && text[index + 1] === '\n') index += 1;
        finishRow();
      } else if (closedQuote && (char === ' ' || char === '\t')) {
        continue;
      } else if (closedQuote) {
        throw new Error('El CSV contiene texto inesperado después de un campo entre comillas.');
      } else if (char === ',') {
        row.push(field);
        field = '';
      } else if (char === '\n' || char === '\r') {
        if (char === '\r' && text[index + 1] === '\n') index += 1;
        finishRow();
      } else if (char === '"' && field === '' && !closedQuote) {
        quoted = true;
      } else if (char === '"') {
        throw new Error('El CSV contiene una comilla en una posición inválida.');
      } else if (!closedQuote) {
        field += char;
      }
    }

    if (quoted) throw new Error('El CSV termina dentro de un campo entre comillas.');
    if (field !== '' || row.length) {
      finishRow();
    }
    if (!rows.length) throw new Error('El CSV está vacío.');

    const headers = rows.shift().map(function (header) { return header.trim(); });
    if (new Set(headers).size !== headers.length) {
      throw new Error('El CSV contiene encabezados duplicados.');
    }
    REQUIRED_FIELDS.forEach(function (fieldName) {
      if (!headers.includes(fieldName)) {
        throw new Error('Falta la columna obligatoria "' + fieldName + '" en el CSV.');
      }
    });

    const records = rows.map(function (values, index) {
      if (values.length !== headers.length) {
        throw new Error('La fila ' + (index + 2) + ' tiene ' + values.length + ' campos; se esperaban ' + headers.length + '.');
      }
      return Object.fromEntries(headers.map(function (header, column) {
        return [header, values[column]];
      }));
    });
    return normalizeRecords(records);
  }

  function parseJsonl(text) {
    const records = [];
    String(text).split(/\r?\n/).forEach(function (line, index) {
      if (!line.trim()) return;
      let record;
      try {
        record = JSON.parse(line);
      } catch (error) {
        throw new Error('JSONL inválido en la línea ' + (index + 1) + ': ' + error.message);
      }
      records.push(record);
    });
    return normalizeRecords(records);
  }

  function parseFile(filename, text) {
    const extension = String(filename).toLowerCase().split('.').pop();
    if (extension === 'csv') return parseCsv(text);
    if (extension === 'jsonl') return parseJsonl(text);
    throw new Error('Formato no compatible. Seleccione un archivo .csv o .jsonl.');
  }

  const api = {
    requiredFields: REQUIRED_FIELDS.slice(),
    parseCsv: parseCsv,
    parseJsonl: parseJsonl,
    parseFile: parseFile
  };

  root.KenworthDataAdapter = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
