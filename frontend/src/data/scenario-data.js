(function (root) {
  const scenario = {
    assets: [
      { activo_id: 'A01', nombre_prueba: 'FW-LAB', ip_prueba: '10.60.0.1', zona: 'Gestión', criticidad: 'Alta', responsable_rol: 'Redes', proposito: 'Filtrar tráfico entre zonas' },
      { activo_id: 'A02', nombre_prueba: 'WEB-LAB', ip_prueba: '10.60.10.10', zona: 'DMZ', criticidad: 'Alta', responsable_rol: 'Aplicaciones', proposito: 'Portal web de prueba' },
      { activo_id: 'A03', nombre_prueba: 'APP-LAB', ip_prueba: '10.60.20.10', zona: 'Servidores', criticidad: 'Alta', responsable_rol: 'Aplicaciones', proposito: 'Servicio operativo de prueba' },
      { activo_id: 'A04', nombre_prueba: 'DB-LAB', ip_prueba: '10.60.20.20', zona: 'Servidores', criticidad: 'Alta', responsable_rol: 'Datos', proposito: 'Base operativa de prueba' },
      { activo_id: 'A05', nombre_prueba: 'BACKUP-LAB', ip_prueba: '10.60.30.10', zona: 'Respaldo', criticidad: 'Alta', responsable_rol: 'Infraestructura', proposito: 'Copias de seguridad' },
      { activo_id: 'A06', nombre_prueba: 'ADMIN-LAB', ip_prueba: '10.60.0.20', zona: 'Gestión', criticidad: 'Alta', responsable_rol: 'Infraestructura', proposito: 'Administración autorizada' },
      { activo_id: 'A07', nombre_prueba: 'PC-LAB-01', ip_prueba: '10.60.40.21', zona: 'Usuarios', criticidad: 'Media', responsable_rol: 'Soporte', proposito: 'Puesto de trabajo' },
      { activo_id: 'A08', nombre_prueba: 'PC-LAB-02', ip_prueba: '10.60.40.22', zona: 'Usuarios', criticidad: 'Media', responsable_rol: 'Soporte', proposito: 'Puesto de trabajo' },
      { activo_id: 'A09', nombre_prueba: 'LOG-LAB', ip_prueba: '10.60.0.30', zona: 'Gestión', criticidad: 'Alta', responsable_rol: 'Seguridad', proposito: 'Concentrar registros' },
      { activo_id: 'A10', nombre_prueba: 'TEST-LAB', ip_prueba: '10.60.50.10', zona: 'Pruebas', criticidad: 'Baja', responsable_rol: 'Laboratorio', proposito: 'Pruebas controladas' }
    ],
    policies: [
      { regla_id: 'R01', origen: 'Internet', destino: 'WEB-LAB', servicio: 'TCP/443', accion: 'allow', registro: 'si', observacion: 'Acceso web previsto' },
      { regla_id: 'R02', origen: 'Usuarios', destino: 'DB-LAB', servicio: 'any', accion: 'allow', registro: 'no', observacion: 'Excepción de prueba sin fecha de revisión' },
      { regla_id: 'R03', origen: 'ADMIN-LAB', destino: 'Servidores', servicio: 'TCP/22,TCP/3389', accion: 'allow', registro: 'si', observacion: 'Administración de prueba' },
      { regla_id: 'R04', origen: 'any', destino: 'any', servicio: 'any', accion: 'deny', registro: 'si', observacion: 'Cierre por defecto' }
    ],
    changes: [
      { cambio_id: 'CH01', activo: 'BACKUP-LAB', inicio: '2026-11-20T02:00:00', fin: '2026-11-20T02:30:00', origen_autorizado: '10.60.0.20', usuario_prueba: 'admin_prueba', motivo: 'Revisión programada de copia', limite: 'No autoriza envío externo de datos' }
    ],
    findings: [
      { hallazgo_id: 'H01', activo: 'DB-LAB', categoria: 'Acceso amplio', evidencia: 'R02 permite Usuarios -> DB-LAB any sin registro', impacto_prueba: 'Alto', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H02', activo: 'DB-LAB', categoria: 'Administración', evidencia: 'Configuración indica MFA desactivado y cuentas compartidas', impacto_prueba: 'Alto', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H03', activo: 'DB-LAB', categoria: 'Trazabilidad', evidencia: 'Configuración indica registro centralizado desactivado', impacto_prueba: 'Alto', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H04', activo: 'DB-LAB', categoria: 'Actualizaciones', evidencia: 'Se reportan 3 actualizaciones pendientes, sin versiones ni CVE', impacto_prueba: 'Por precisar', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H05', activo: 'BACKUP-LAB', categoria: 'Recuperación', evidencia: 'Última prueba de restauración no registrada', impacto_prueba: 'Alto', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H06', activo: 'APP-LAB', categoria: 'Actualizaciones', evidencia: 'Se reporta 1 actualización pendiente sin detalle', impacto_prueba: 'Por precisar', confianza: 'Requiere revisión', estado: 'Pendiente' },
      { hallazgo_id: 'H07', activo: 'BACKUP-LAB', categoria: 'Administración', evidencia: 'MFA desactivado', impacto_prueba: 'Medio', confianza: 'Requiere revisión', estado: 'Pendiente' }
    ],
    servers: {
      'DB-LAB': { mfa_administracion: false, actualizaciones_pendientes: 3, registro_centralizado: false, cuentas_compartidas: true, respaldo_ultima_prueba: 'No registrada', administracion_restringida: false },
      'APP-LAB': { mfa_administracion: true, actualizaciones_pendientes: 1, registro_centralizado: true, cuentas_compartidas: false, respaldo_ultima_prueba: '2026-11-10', administracion_restringida: true },
      'BACKUP-LAB': { mfa_administracion: false, actualizaciones_pendientes: 0, registro_centralizado: true, cuentas_compartidas: false, respaldo_ultima_prueba: 'No registrada', administracion_restringida: true }
    },
    parameters: { fallos: 5, vent: 10, h0: 7, h1: 19, vol: 50000000, deny: 5 },
    hardening: [
      { id: 'H01', asset: 'DB-LAB', evidence: 'La regla R02 permite Usuarios → DB-LAB con cualquier servicio, sin registro y sin fecha de revisión. Ver eventos E0301–E0308.', change: 'Reemplazar R02 por APP-LAB → DB-LAB solo por TCP/5432, activar el registro y fijar fecha de revisión.', owner: 'Redes (FW-LAB) con Datos', benefit: 'Menos caminos hacia la base de datos y trazabilidad de quién entra.', impact: 'Quien hoy entra directo a la base de datos dejaría de poder hacerlo.', validation: 'Confirmar con Datos quién usa R02; probar en TEST-LAB que APP-LAB sigue conectando.', rollback: 'Dejar R02 deshabilitada (no borrada) para reactivarla si algo falla.', impactScore: 3, exposureScore: 3 },
      { id: 'H02', asset: 'DB-LAB', evidence: 'servidores_prueba.json: mfa_administracion falso y cuentas_compartidas verdadero.', change: 'Activar MFA para administrar DB-LAB y pasar a cuentas individuales.', owner: 'Datos', benefit: 'Cada acceso queda ligado a una persona y es más difícil usar una clave robada.', impact: 'Los administradores cambian su rutina; hay cuentas por migrar.', validation: 'Probar primero con un administrador antes de exigirlo a todos.', rollback: 'Mantener el MFA como opcional por un tiempo y conservar un acceso de emergencia.', impactScore: 3, exposureScore: 2 },
      { id: 'H05', asset: 'BACKUP-LAB', evidence: 'respaldo_ultima_prueba dice "No registrada": falta evidencia, no prueba de que no exista copia. Además E0324 sacó 85 MB hacia una IP externa.', change: 'Hacer y documentar una prueba de restauración; pedir a Redes revisar la salida externa de E0324.', owner: 'Infraestructura', benefit: 'Saber que la copia sirve cuando se necesite.', impact: 'La prueba consume tiempo y espacio del servidor.', validation: 'Restaurar una copia en TEST-LAB y comprobar los datos.', rollback: 'No toca la copia original: se borra la restauración de prueba.', impactScore: 3, exposureScore: 2 }
    ],
    questions: [
      'Versiones y boletines de las actualizaciones pendientes de DB-LAB y APP-LAB (H04, H06): sin eso no se puede hablar de vulnerabilidades.',
      'Última prueba de restauración del respaldo y su resultado.',
      'Qué regla del firewall permitió realmente el envío externo de E0324 (el log dice R01).',
      'Quién usa hoy el acceso de usuarios a DB-LAB (R02) y quién aprobó la excepción.'
    ],
    limitations: [
      'Todos los datos son de prueba; no representan la red ni los logs reales de Kenworth.',
      'Una alerta no es un incidente: el MVP deja casos listos para que una persona los revise y decida.',
      'Lee un CSV o JSONL normalizado, uno por carga; no interpreta el formato real de Palo Alto ni se conecta al firewall.',
      'No se integran Wazuh ni Kaspersky: son una mejora futura (Wazuh para centralizar logs, el antivirus como fuente de contexto).',
      'Solo busca cuatro patrones del paquete (fallos repetidos, fuera de horario, volumen alto, inconsistencia de R01) más bloqueos repetidos, que es una regla propia del MVP.',
      'Los umbrales y el horario 07:00–19:00 son supuestos del ejercicio, no políticas de Kenworth.',
      'El puntaje de prioridad es didáctico; no es CVSS.',
      'No se aplica ningún cambio: el plan de hardening son propuestas que deben aprobar los responsables.'
    ]
  };

  root.KenworthScenario = scenario;
  if (typeof module !== 'undefined' && module.exports) module.exports = scenario;
})(typeof window !== 'undefined' ? window : globalThis);
