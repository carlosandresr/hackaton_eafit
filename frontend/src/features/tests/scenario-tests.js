(function (root) {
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

  function runScenarioTests(parameters, context) {
    const make = makeFailedEvents;
    const countRepeatedFailures = function (minutes) {
      return root.KenworthAlertEngine.detectSignals(make(minutes), parameters)
        .filter(function (signal) { return signal.t === 'Fallos repetidos'; }).length;
    };
    const formatCount = function (count) {
      return count + (count === 1 ? ' señal' : ' señales');
    };
    const cases = [
      { name: 'Cuatro fallos', expected: '0 señales', actual: formatCount(countRepeatedFailures([0, 1, 2, 3])) },
      { name: 'Cinco fallos', expected: '1 señal', actual: formatCount(countRepeatedFailures([0, 1, 2, 3, 4])) },
      { name: 'Fallos dispersos (>10 min)', expected: '0 señales', actual: formatCount(countRepeatedFailures([0, 3, 6, 9, 12])) },
      { name: 'Frontera de 10 minutos', expected: '1 señal', actual: formatCount(countRepeatedFailures([0, 2, 4, 6, 10])) }
    ].map(function (item) {
      return Object.assign(item, { pass: item.expected === item.actual });
    });

    const authorizedEvents = ['02:00:00', '02:01:00', '02:02:00'].map(function (time, index) {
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
    const authorizedCases = root.KenworthAlertEngine.analyze(authorizedEvents, parameters, context);
    const closedCount = authorizedCases.filter(function (item) {
      return item.disp.startsWith('Cerrar con justificación: coincide con CH01');
    }).length;
    cases.push({
      name: 'Cambio autorizado CH01',
      expected: '3 señales cerradas con justificación',
      actual: authorizedCases.length + ' señales, ' + closedCount + ' cerradas',
      pass: authorizedCases.length === 3 && closedCount === 3
    });

    return cases;
  }

  root.KenworthScenarioTests = { run: runScenarioTests };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.KenworthScenarioTests;
})(typeof window !== 'undefined' ? window : globalThis);
