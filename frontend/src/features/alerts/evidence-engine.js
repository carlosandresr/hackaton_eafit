(function (root) {
  const CRITICALITY = { Alta: 3, Media: 2, Baja: 1 };
  const timestamp = function (value) { return +new Date(value); };

  function assetForIp(assets, ip) {
    return assets.find(function (asset) { return asset.ip_prueba === ip; });
  }

  function assetName(assets, ip) {
    const asset = assetForIp(assets, ip);
    return asset ? asset.nombre_prueba : ip + ' (externo)';
  }

  function assetIp(assets, name) {
    const asset = assets.find(function (item) { return item.nombre_prueba === name; });
    return asset ? asset.ip_prueba : undefined;
  }

  function configurationFlags(servers, name) {
    const server = servers[name];
    if (!server) return null;
    const flags = [];
    if (!server.mfa_administracion) flags.push('sin MFA para administrar');
    if (server.cuentas_compartidas) flags.push('cuentas compartidas');
    if (!server.registro_centralizado) flags.push('sin registro centralizado');
    if (server.respaldo_ultima_prueba === 'No registrada') flags.push('prueba de respaldo no registrada');
    if (!server.administracion_restringida) flags.push('administración no restringida');
    if (server.actualizaciones_pendientes > 0) flags.push(server.actualizaciones_pendientes + ' actualizaciones pendientes (sin versiones)');
    return flags.length ? name + ': ' + flags.join(', ') : null;
  }

  function enrichCase(item, events, parameters, context) {
    const assets = context.INV;
    const event = item.e;
    const related = item.rel.slice();
    const externalDestination = !event.destino_ip.startsWith('10.60.');
    let exposure = 2;
    let disposition;
    let note = '';
    const change = context.CH.find(function (candidate) {
      return event.fecha_hora >= candidate.inicio && event.fecha_hora <= candidate.fin;
    });

    if (item.ts.includes('Fuera de horario') && change &&
        event.origen_ip === change.origen_autorizado &&
        event.destino_ip === assetIp(assets, change.activo) &&
        event.usuario_prueba === change.usuario_prueba) {
      exposure = 1;
      disposition = 'Cerrar con justificación: coincide con ' + change.cambio_id + ' (' + change.motivo + ').';
    } else if (change && event.origen_ip === assetIp(assets, change.activo) && externalDestination) {
      exposure = 3;
      disposition = 'Escalar: ocurre dentro de ' + change.cambio_id + ', pero ese cambio dice: "' + change.limite + '".';
    } else if (item.ts.includes('Fallos repetidos')) {
      const success = events.find(function (candidate) {
        return candidate.tipo === 'autenticacion' &&
          candidate.resultado === 'exito' &&
          candidate.origen_ip === event.origen_ip &&
          candidate.destino_ip === event.destino_ip &&
          candidate.usuario_prueba === event.usuario_prueba &&
          candidate.fecha_hora > event.fecha_hora &&
          timestamp(candidate.fecha_hora) - timestamp(event.fecha_hora) <= parameters.vent * 60000;
      });
      if (success) {
        exposure = 3;
        related.push(success);
        note = 'Hubo un acceso exitoso después (' + success.evento_id + ', ' + success.fecha_hora.slice(11, 16) + '). Amerita revisión; no demuestra que las credenciales se hayan comprometido.';
      }
      disposition = 'Revisar contexto con el responsable del activo.';
    } else if (item.ts.includes('Bloqueos repetidos')) {
      disposition = 'Revisar: el firewall bloqueó estas conexiones. Un bloqueo no prueba intrusión; confirmar si el origen es esperado.';
    } else if (item.ts.includes('Fuera de horario')) {
      disposition = 'Revisar: no hay cambio autorizado que lo cubra.';
    } else {
      disposition = 'Revisar contexto; no confirma incidente.';
    }

    const sourceAsset = assetForIp(assets, event.origen_ip);
    const targetAsset = assetForIp(assets, event.destino_ip);
    const impact = Math.max(
      sourceAsset ? CRITICALITY[sourceAsset.criticidad] : 0,
      targetAsset ? CRITICALITY[targetAsset.criticidad] : 0
    ) || 2;
    const score = impact * exposure;
    const priority = score >= 6 ? 'Alta' : score >= 3 ? 'Media' : 'Baja';
    const corroboration = [];
    const policy = context.POL.find(function (candidate) { return candidate.regla_id === event.regla_id; });

    if (policy) {
      corroboration.push('Regla ' + policy.regla_id + ': ' + policy.origen + ' → ' + policy.destino + ', ' +
        policy.servicio + ', ' + policy.accion + ', registro: ' + policy.registro + '. ' + policy.observacion);
    }
    [assetName(assets, event.origen_ip), assetName(assets, event.destino_ip)].forEach(function (name) {
      const flags = configurationFlags(context.SRV, name);
      if (flags) corroboration.push('Configuración de ' + flags);
    });

    const findings = context.HAL.filter(function (finding) {
      return [assetName(assets, event.origen_ip), assetName(assets, event.destino_ip)].includes(finding.activo);
    });
    if (findings.length) {
      corroboration.push('Hallazgos iniciales del activo: ' +
        findings.map(function (finding) { return finding.hallazgo_id + ' (' + finding.categoria + ')'; }).join(', '));
    }
    if (change && !/^Cerrar/.test(disposition)) {
      corroboration.push('Cambio ' + change.cambio_id + ': ' + change.activo + ' desde ' +
        change.origen_autorizado + ', ' + change.inicio.slice(11, 16) + '–' +
        change.fin.slice(11, 16) + '. Límite: ' + change.limite);
    }

    return Object.assign({}, item, {
      rel: related,
      exp: exposure,
      imp: impact,
      sc: score,
      pr: priority,
      disp: disposition,
      nota: note,
      ev2: corroboration,
      activo: targetAsset ? targetAsset.nombre_prueba : sourceAsset ? sourceAsset.nombre_prueba : '—',
      rol: (targetAsset || sourceAsset || {}).responsable_rol || '—'
    });
  }

  const api = {
    assetName: assetName,
    enrichCase: enrichCase
  };

  root.KenworthEvidenceEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
