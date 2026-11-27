(function (root) {
  const MINUTE = 60000;
  const timestamp = function (value) { return +new Date(value); };

  function detectSignals(events, parameters) {
    const signals = [];
    const windows = {};
    const lastEmitted = {};
    const sortedEvents = events.slice().sort(function (left, right) {
      if (left.fecha_hora < right.fecha_hora) return -1;
      if (left.fecha_hora > right.fecha_hora) return 1;
      if (left.evento_id < right.evento_id) return -1;
      return 1;
    });
    const addSignal = function (event, type, message, related) {
      signals.push({ t: type, m: message, e: event, rel: related || [event] });
    };

    sortedEvents.forEach(function (event) {
      const currentTime = timestamp(event.fecha_hora);
      const ruleGroups = [
        ['F|' + event.origen_ip + '|' + event.destino_ip + '|' + event.usuario_prueba,
          event.tipo === 'autenticacion' && event.resultado === 'fallo',
          'Fallos repetidos', 'fallos de acceso', parameters.fallos],
        ['D|' + event.origen_ip + '|' + event.destino_ip,
          event.accion === 'deny',
          'Bloqueos repetidos', 'conexiones bloqueadas', parameters.deny]
      ];

      ruleGroups.forEach(function (group) {
        const key = group[0];
        if (!group[1]) return;
        const queue = windows[key] || (windows[key] = []);
        queue.push(event);
        while (queue.length && currentTime - timestamp(queue[0].fecha_hora) > parameters.vent * MINUTE) {
          queue.shift();
        }
        if (queue.length >= group[4] &&
            (!(key in lastEmitted) || currentTime - lastEmitted[key] > parameters.vent * MINUTE)) {
          addSignal(event, group[2], queue.length + ' ' + group[3] + ' en ' + parameters.vent + ' min con el mismo origen y destino', queue.slice());
          lastEmitted[key] = currentTime;
        }
      });

      const hour = new Date(event.fecha_hora).getHours();
      if (event.tipo === 'autenticacion' && event.resultado === 'exito' &&
          !(hour >= parameters.h0 && hour < parameters.h1)) {
        addSignal(event, 'Fuera de horario', 'Acceso exitoso fuera del horario ' + parameters.h0 + ':00–' + parameters.h1 + ':00');
      }
      if (+event.bytes >= parameters.vol) {
        addSignal(event, 'Volumen para revisión', (+event.bytes / 1e6).toFixed(0) + ' MB superan el umbral; no confirma extracción de datos');
      }
      if (event.regla_id === 'R01' &&
          !(event.destino_ip === '10.60.10.10' && +event.puerto_destino === 443 && event.accion === 'allow')) {
        addSignal(event, 'Inconsistencia de registro', 'El evento no coincide con R01 (Internet → WEB-LAB, TCP/443, permitir)');
      }
    });
    return signals;
  }

  function groupSignals(signals) {
    const grouped = {};
    const cases = [];
    signals.forEach(function (signal) {
      const key = /repetidos/.test(signal.t) ? signal.t + signal.e.evento_id : signal.e.evento_id;
      if (!grouped[key]) {
        grouped[key] = { ts: [], ms: [], e: signal.e, rel: signal.rel };
        cases.push(grouped[key]);
      }
      grouped[key].ts.push(signal.t);
      grouped[key].ms.push(signal.m);
    });
    return cases;
  }

  function analyze(events, parameters, context) {
    return groupSignals(detectSignals(events, parameters))
      .map(function (item) {
        return root.KenworthEvidenceEngine.enrichCase(item, events, parameters, context);
      })
      .sort(function (left, right) { return right.sc - left.sc; });
  }

  const api = {
    detectSignals: detectSignals,
    groupSignals: groupSignals,
    analyze: analyze
  };

  root.KenworthAlertEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
