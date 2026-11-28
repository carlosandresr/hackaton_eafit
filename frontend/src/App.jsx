import React, { useEffect, useMemo, useState } from 'react';

const scenario = window.KenworthScenario;
const adapter = window.KenworthDataAdapter;
const alertEngine = window.KenworthAlertEngine;
const sourceApi = window.KenworthSourceApi;
const sectionAccess = window.KenworthSectionAccess;
const context = {
  INV: scenario.assets,
  POL: scenario.policies,
  CH: scenario.changes,
  HAL: scenario.findings,
  SRV: scenario.servers
};

const SECTIONS = [
  { id: 'alerts', name: 'Alertas' },
  { id: 'frequency', name: 'Frecuencia' },
  { id: 'hardening', name: 'Hardening' },
  { id: 'tests', name: 'Pruebas' },
  { id: 'limits', name: 'Límites' },
  { id: 'report', name: 'Gráficos y reporte' }
];

function assetName(ip) {
  const asset = scenario.assets.find((item) => item.ip_prueba === ip);
  return asset ? asset.nombre_prueba : `${ip} · externo`;
}

function formatTime(value) {
  return String(value || '').replace('T', ' ');
}

function Card({ children, className = '' }) {
  return <section className={`panel ${className}`.trim()}>{children}</section>;
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="section-description">{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, note, accent = '' }) {
  return (
    <div className={`stat-card ${accent}`}>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="stat-note">{note}</span>
    </div>
  );
}

function Priority({ value }) {
  return <span className={`priority priority-${String(value).toLowerCase()}`}>{value}</span>;
}

function EventTable({ events }) {
  if (!events.length) return <p className="empty-note">Sin eventos relacionados para mostrar.</p>;
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ID / Hora</th>
            <th>Origen</th>
            <th>Destino</th>
            <th>Puerto</th>
            <th>Acción</th>
            <th>Resultado</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.evento_id}>
              <td><strong>{event.evento_id}</strong><small>{formatTime(event.fecha_hora)}</small></td>
              <td>{assetName(event.origen_ip)}</td>
              <td>{assetName(event.destino_ip)}</td>
              <td>{event.puerto_destino}</td>
              <td><span className="mono">{event.accion}</span></td>
              <td>{event.resultado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AlertCard({ item, index }) {
  return (
    <details className="alert-card" style={{ '--stagger': `${index * 45}ms` }}>
      <summary>
        <span className="alert-index">{String(index + 1).padStart(2, '0')}</span>
        <Priority value={item.pr} />
        <span className="alert-summary">
          <strong>{item.ts.join(' + ')}</strong>
          <small>{item.activo} · {formatTime(item.e.fecha_hora)} · {item.rel.length} evento(s)</small>
        </span>
        {item.disp.startsWith('Cerrar') && <span className="status-pill status-closed">Justificado</span>}
        <span className="score-pill">{item.imp} × {item.exp} = {item.sc}</span>
        <span className="chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="alert-content">
        <div className="evidence-grid">
          <div>
            <p className="eyebrow">Señal observada</p>
            <ul>{item.ms.map((message, i) => <li key={`${i}-${message}`}>{message}</li>)}</ul>
            {item.nota && <p className="callout">{item.nota}</p>}
          </div>
          <div>
            <p className="eyebrow">Revisión sugerida</p>
            <p>{item.disp}</p>
            <p className="muted">Responsable por rol: <strong>{item.rol}</strong></p>
          </div>
        </div>
        <div className="evidence-source">
          <p className="eyebrow">Contexto relacionado</p>
          {item.ev2.length
            ? <ul>{item.ev2.map((entry, i) => <li key={`${i}-${entry}`}>{entry}</li>)}</ul>
            : <p className="muted">No se encontró una fuente adicional en el paquete.</p>}
        </div>
        <p className="eyebrow event-heading">Eventos vinculados</p>
        <EventTable events={item.rel} />
        <p className="footnote">Señal para revisión humana; no confirma un incidente. El nivel es didáctico, no CVSS.</p>
      </div>
    </details>
  );
}

function AlertsView({ events, sourceName, parameters, onParameterChange, onLoadSource, error, sources, catalogLoading, catalogError }) {
  const [selectedSourceId, setSelectedSourceId] = useState('');
  const [loadingSource, setLoadingSource] = useState(false);
  const [filter, setFilter] = useState('Todas');
  const signals = useMemo(
    () => events.length ? alertEngine.detectSignals(events, parameters) : [],
    [events, parameters]
  );
  const cases = useMemo(
    () => events.length ? alertEngine.analyze(events, parameters, context) : [],
    [events, parameters]
  );
  const visibleCases = filter === 'Todas' ? cases : cases.filter((item) => item.pr === filter);
  const escalationCount = cases.filter((item) => item.disp.startsWith('Escalar')).length;

  useEffect(() => {
    if (!sources.some((source) => source.fuente_id === selectedSourceId)) {
      setSelectedSourceId(sources[0]?.fuente_id || '');
    }
  }, [sources, selectedSourceId]);

  async function loadSelectedSource() {
    const source = sources.find((item) => item.fuente_id === selectedSourceId);
    if (!source) return;
    setLoadingSource(true);
    try {
      await onLoadSource(source);
    } finally {
      setLoadingSource(false);
    }
  }

  return (
    <>
      <SectionTitle
        eyebrow="MOTOR DE CORRELACIÓN / 01"
        title="Alertas explicadas"
        description="Cada señal conserva su evidencia y requiere revisión humana."
        action={<span className="local-chip"><span className="pulse-dot" /> Procesamiento local</span>}
      />
      <div className="upload-zone source-loader">
        <div className="upload-icon" aria-hidden="true">↥</div>
        <div className="upload-copy">
          <strong>Fuente de eventos</strong>
          <span>Selecciona una opción del catálogo local y carga una sola fuente.</span>
          <small>{catalogLoading ? 'Consultando catálogo…' : 'Servicio local de fuentes · UTF-8'}</small>
        </div>
        <label className="source-select">
          <span className="visually-hidden">Fuente disponible</span>
          <select
            value={selectedSourceId}
            disabled={catalogLoading || loadingSource || sources.length === 0}
            onChange={(event) => setSelectedSourceId(event.target.value)}
          >
            <option value="" disabled>{sources.length ? 'Selecciona una fuente' : 'Sin fuentes disponibles'}</option>
            {sources.map((source) => (
              <option key={source.fuente_id} value={source.fuente_id}>
                {source.etiqueta} · {source.formato.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button button-primary"
          type="button"
          disabled={!selectedSourceId || loadingSource || catalogLoading}
          onClick={loadSelectedSource}
        >
          {loadingSource ? 'Cargando…' : 'Cargar fuente'}
        </button>
      </div>
      {(catalogError || error) && <div className="error-banner" role="alert">{catalogError || error}</div>}
      {sourceName && (
        <div className="loaded-file">
          <span className="file-mark">✓</span>
          <span><strong>{sourceName}</strong><small>{events.length} eventos validados · dataset sintético</small></span>
        </div>
      )}

      {events.length ? (
        <>
          <div className="stats-grid">
            <StatCard label="Eventos procesados" value={events.length} note="Una sola fuente activa" accent="stat-cyan" />
            <StatCard label="Señales detectadas" value={signals.length} note="6 de referencia + regla de bloqueos" accent="stat-blue" />
            <StatCard label="Casos correlacionados" value={cases.length} note="Eventos relacionados agrupados" accent="stat-violet" />
            <StatCard label="Revisión prioritaria" value={escalationCount} note="Requieren contexto humano" accent="stat-amber" />
          </div>

          <Card className="parameters-panel">
            <div className="panel-heading">
              <div><p className="eyebrow">CONTROLES DEL EJERCICIO</p><h2>Parámetros de análisis</h2></div>
              <span className="muted">Supuestos modificables · no son políticas reales</span>
            </div>
            <div className="parameter-grid">
              {[
                ['fallos', 'Fallos para alertar', 1, 100],
                ['vent', 'Ventana (min)', 1, 1440],
                ['h0', 'Hora inicio', 0, 23],
                ['h1', 'Hora fin', 1, 24],
                ['vol', 'Bytes para revisar', 1, 10000000000],
                ['deny', 'Bloqueos para alertar', 1, 100]
              ].map(([key, label, min, max]) => (
                <label key={key} className="parameter-field">
                  <span>{label}</span>
                  <input type="number" min={min} max={max} value={parameters[key]}
                    onChange={(event) => onParameterChange(key, Number(event.target.value))} />
                </label>
              ))}
            </div>
          </Card>

          <div className="list-heading">
            <div><p className="eyebrow">CASOS ORDENADOS POR PUNTAJE DIDÁCTICO</p><h2>Señales para revisar <span>{visibleCases.length}</span></h2></div>
            <label className="filter-field">
              <span className="visually-hidden">Filtrar por prioridad</span>
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option>Todas</option><option>Alta</option><option>Media</option><option>Baja</option>
              </select>
            </label>
          </div>
          <div className="alert-list">
            {visibleCases.map((item, index) => <AlertCard key={`${item.e.evento_id}-${item.ts.join('-')}`} item={item} index={index} />)}
            {!visibleCases.length && <Card><p className="empty-note">No hay casos para el filtro seleccionado.</p></Card>}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-orbit" aria-hidden="true">◎</span>
          <p className="eyebrow">LABORATORIO LISTO</p>
          <h2>Carga una muestra para comenzar</h2>
          <p>El MVP analiza exclusivamente datos sintéticos seleccionados localmente.</p>
          <div className="empty-facts"><span>CSV o JSONL (una fuente)</span><span>Sin conexión a dispositivos</span><span>Revisión humana</span></div>
        </div>
      )}
    </>
  );
}

function FrequencyView({ events }) {
  const rows = useMemo(() => {
    const groups = new Map();
    events.forEach((event) => {
      if (event.accion !== 'deny' && !(event.tipo === 'autenticacion' && event.resultado === 'fallo')) return;
      const key = `${event.origen_ip}|${event.destino_ip}`;
      const entry = groups.get(key) || {
        origin: event.origen_ip, destination: event.destino_ip, failures: 0, denies: 0,
        ports: new Set(), first: event.fecha_hora, last: event.fecha_hora
      };
      if (event.accion === 'deny') entry.denies += 1;
      else entry.failures += 1;
      entry.ports.add(event.puerto_destino);
      if (event.fecha_hora < entry.first) entry.first = event.fecha_hora;
      if (event.fecha_hora > entry.last) entry.last = event.fecha_hora;
      groups.set(key, entry);
    });
    return [...groups.values()].sort((left, right) =>
      right.failures + right.denies - left.failures - left.denies
    );
  }, [events]);

  return (
    <>
      <SectionTitle eyebrow="ACTIVIDAD AGREGADA / 02" title="Frecuencia" description="Los conteos ayudan a contextualizar; una frecuencia alta no confirma intrusión." />
      {events.length ? (
        <>
          <div className="stats-grid stats-grid-three">
            <StatCard label="Pares observados" value={rows.length} note="Origen y destino" accent="stat-cyan" />
            <StatCard label="Fallos de autenticación" value={rows.reduce((sum, item) => sum + item.failures, 0)} note="Eventos del dataset" accent="stat-violet" />
            <StatCard label="Conexiones denegadas" value={rows.reduce((sum, item) => sum + item.denies, 0)} note="Bloqueos registrados" accent="stat-amber" />
          </div>
          <Card className="data-panel">
            <div className="panel-heading"><div><p className="eyebrow">RESUMEN DE TRÁFICO</p><h2>Pares de origen y destino</h2></div><span className="muted">Ordenado por frecuencia</span></div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>Origen</th><th>Destino</th><th>Fallos</th><th>Bloqueos</th><th>Puertos</th><th>Primero / último</th></tr></thead>
                <tbody>{rows.map((item) => (
                  <tr key={`${item.origin}-${item.destination}`}>
                    <td>{assetName(item.origin)}</td><td>{assetName(item.destination)}</td>
                    <td><span className="count-chip">{item.failures}</span></td>
                    <td><span className="count-chip count-muted">{item.denies}</span></td>
                    <td className="mono">{[...item.ports].join(', ')}</td>
                    <td><small>{item.first.slice(11, 16)} — {item.last.slice(11, 16)}</small></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </Card>
        </>
      ) : <EmptyPrompt text="Carga una fuente en Alertas para explorar la frecuencia." />}
    </>
  );
}

function HardeningView() {
  return (
    <>
      <SectionTitle eyebrow="MEJORAS PROPUESTAS / 03" title="Plan de hardening" description="Tres acciones sugeridas a partir del escenario; ninguna se aplica automáticamente." />
      <div className="score-explainer"><span className="score-symbol">×</span><span><strong>Prioridad didáctica = impacto × exposición</strong><small>No es CVSS. La prioridad orienta la conversación, no sustituye la decisión de los responsables.</small></span></div>
      <div className="hardening-list">
        {scenario.hardening.map((item, index) => {
          const score = item.impactScore * item.exposureScore;
          const priority = score >= 6 ? 'Alta' : score >= 3 ? 'Media' : 'Baja';
          return (
            <Card className="hardening-card" key={item.id}>
              <div className="hardening-top">
                <span className="hardening-number">{String(index + 1).padStart(2, '0')}</span>
                <Priority value={priority} />
                <span className="score-pill">{item.impactScore} × {item.exposureScore} = {score}</span>
                <span className="status-pill status-proposal">Propuesta</span>
              </div>
              <h2>{item.id} · {item.asset}</h2>
              <p className="hardening-change">{item.change}</p>
              <div className="hardening-details">
                <div><span>Evidencia</span><p>{item.evidence}</p></div>
                <div><span>Responsable</span><p>{item.owner}</p></div>
                <div><span>Beneficio esperado</span><p>{item.benefit}</p></div>
                <div><span>Impacto operativo</span><p>{item.impact}</p></div>
                <div><span>Validación</span><p>{item.validation}</p></div>
                <div><span>Reversión</span><p>{item.rollback}</p></div>
              </div>
            </Card>
          );
        })}
      </div>
      <Card className="questions-card">
        <p className="eyebrow">PENDIENTE DE VALIDACIÓN CON LA EMPRESA</p><h2>Información que falta confirmar</h2>
        <ul>{scenario.questions.map((question) => <li key={question}>{question}</li>)}</ul>
      </Card>
    </>
  );
}

function TestsView({ parameters, hasLoadedDataset }) {
  const [results, setResults] = useState(null);
  const canRunTests = sectionAccess.canAccessSection('tests', hasLoadedDataset);
  const run = () => {
    if (!canRunTests) return;
    setResults(window.KenworthScenarioTests.run(parameters, context));
  };
  return (
    <>
      <SectionTitle eyebrow="VERIFICACIÓN DEL EJERCICIO / 04" title="Pruebas controladas" description="Pruebas locales de umbrales y contexto; no validan sistemas reales ni detectan todos los riesgos." />
      <Card className="test-intro">
        <div><p className="eyebrow">CONJUNTO DE PRUEBAS DEL MVP</p><h2>Comprobar límites conocidos</h2><p>Ejecuta casos sintéticos con los parámetros actuales, incluido el cambio autorizado CH01.</p></div>
        <button className="button button-primary" type="button" disabled={!canRunTests} onClick={run}>Ejecutar pruebas</button>
      </Card>
      {results && (
        <Card className="data-panel">
          <div className="panel-heading"><div><p className="eyebrow">RESULTADO DE ESTA EJECUCIÓN</p><h2>{results.filter((item) => item.pass).length}/{results.length} casos correctos</h2></div></div>
          <div className="test-results">
            {results.map((item) => (
              <div className="test-row" key={item.name}>
                <span className={`test-state ${item.pass ? 'test-pass' : 'test-fail'}`}>{item.pass ? '✓' : '!'}</span>
                <strong>{item.name}</strong><span>{item.expected}</span><span>{item.actual}</span>
                <span className={item.pass ? 'text-good' : 'text-bad'}>{item.pass ? 'Correcto' : 'Revisar'}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

function LimitsView() {
  return (
    <>
      <SectionTitle eyebrow="ALCANCE Y TRANSPARENCIA / 05" title="Límites del MVP" description="Qué hace el laboratorio y qué no se debe concluir a partir de sus resultados." />
      <Card className="limits-banner"><span className="limits-icon">i</span><div><strong>Este tablero es una herramienta académica con datos sintéticos.</strong><p>No representa la infraestructura real de Kenworth y no se conecta a ella.</p></div></Card>
      <div className="limits-grid">
        {scenario.limitations.map((text, index) => (
          <Card className="limit-card" key={text}><span>{String(index + 1).padStart(2, '0')}</span><p>{text}</p></Card>
        ))}
      </div>
      <div className="human-review"><span className="review-dot" /><p><strong>Decisión humana requerida.</strong> Toda señal necesita revisión contextual; no es una confirmación de incidente.</p></div>
    </>
  );
}

function ReportView() {
  return (
    <>
      <SectionTitle eyebrow="GRÁFICOS Y REPORTE / 06" title="Gráficos y reporte" description="Vista de presentación generada con Python a partir del mismo dataset sintético. No modifica alertas ni datos." />
      <Card className="limits-banner">
        <span className="limits-icon">i</span>
        <div>
          <strong>Salida estatica generada fuera del navegador.</strong>
          <p>Los graficos y el reporte se producen con los scripts de Python en python/laboratorio/. Esta pestaña solo los muestra; no ejecuta procesos ni se conecta a red.</p>
        </div>
      </Card>
      <Card className="data-panel">
        <div className="panel-heading">
          <div><p className="eyebrow">COMO GENERAR</p><h2>Pasos locales</h2></div>
          <span className="muted">Ejecutar desde python/</span>
        </div>
        <ol>
          <li><code>pip install -r requirements.txt</code></li>
          <li><code>python laboratorio/analizador.py</code></li>
          <li><code>python laboratorio/graficos.py</code></li>
          <li><code>python laboratorio/reporte.py</code></li>
        </ol>
        <p className="footnote">Después de regenerar, copia el contenido de outputs/kenworth/ a frontend/public/graficos/ para que Vite lo sirva.</p>
      </Card>
      <div className="report-actions">
        <a className="button button-primary" href="/graficos/reporte.html" target="_blank" rel="noreferrer">
          Abrir reporte HTML
        </a>
      </div>
      <div className="report-preview-grid">
        <Card className="data-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">GRAFICO</p><h2>Alertas por tipo</h2></div>
          </div>
          <img src="/graficos/grafico_alertas_por_tipo.png" alt="Grafico de alertas por tipo" loading="lazy" />
        </Card>
        <Card className="data-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">GRAFICO</p><h2>Alertas por hora</h2></div>
          </div>
          <img src="/graficos/grafico_alertas_por_hora.png" alt="Grafico de alertas por hora" loading="lazy" />
        </Card>
      </div>
    </>
  );
}

function EmptyPrompt({ text }) {
  return <div className="empty-state compact-empty"><span className="empty-orbit">◎</span><p>{text}</p></div>;
}

function Sidebar({
  visibleSections,
  activeSection,
  hasLoadedDataset,
  events,
  sidebarVisible,
  onToggle,
  onSelectSection
}) {
  return (
    <>
      <aside className="sidebar" id="workspace-sidebar">
        <div className="sidebar-heading">
          <span className="eyebrow">ESPACIO DE TRABAJO</span>
          <div className="sidebar-title-row">
            <span className="workspace-name">Laboratorio sintético</span>
            <button
              className="sidebar-toggle"
              type="button"
              aria-label="Ocultar barra lateral"
              aria-controls="workspace-sidebar"
              aria-expanded="true"
              title="Ocultar barra lateral"
              onClick={() => onToggle(false)}
            >
              <span className="sidebar-toggle-icon" aria-hidden="true">‹</span>
            </button>
          </div>
        </div>
        <nav className="side-nav" aria-label="Secciones del MVP">
          {visibleSections.map((section) => (
            <button
              type="button"
              key={section.id}
              className={`nav-item ${activeSection === section.id ? 'nav-active' : ''}`}
              onClick={() => {
                if (!sectionAccess.canAccessSection(section.id, hasLoadedDataset)) return;
                onSelectSection(section.id);
              }}
            >
              <span className="nav-label"><strong>{section.name}</strong></span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="data-status"><span className={events.length ? 'status-led led-ready' : 'status-led'} /><span><strong>{events.length ? 'Dataset cargado' : 'Esperando fuente'}</strong><small>{events.length ? `${events.length} eventos activos` : 'Sin datos en memoria'}</small></span></div>
          <div className="side-note"><span className="shield-mark">◇</span><span>Solo datos de prueba.<br />Sin conexiones externas.</span></div>
        </div>
      </aside>
      {!sidebarVisible && (
        <button
          className="sidebar-toggle sidebar-toggle-floating"
          type="button"
          aria-label="Mostrar barra lateral"
          aria-controls="workspace-sidebar"
          aria-expanded="false"
          title="Mostrar barra lateral"
          onClick={() => onToggle(true)}
        >
          <span className="sidebar-toggle-icon" aria-hidden="true">›</span>
        </button>
      )}
    </>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState('alerts');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [events, setEvents] = useState([]);
  const [sourceName, setSourceName] = useState('');
  const [error, setError] = useState('');
  const [sources, setSources] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [parameters, setParameters] = useState(scenario.parameters);
  const [dataRevision, setDataRevision] = useState(0);

  useEffect(() => {
    let active = true;
    sourceApi.fetchCatalog()
      .then((catalog) => {
        if (!active) return;
        setSources(catalog.fuentes);
        setCatalogError('');
      })
      .catch((catalogError) => {
        if (!active) return;
        setSources([]);
        setCatalogError(catalogError.message);
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function handleLoadSource(source) {
    setError('');
    setEvents([]);
    setSourceName('');
    try {
      const text = await sourceApi.fetchSourceContent(source);
      const parsedEvents = adapter.parseFile(source.fuente_id + '.' + source.formato, text);
      if (!parsedEvents.length) throw new Error('La fuente no contiene eventos válidos.');
      setEvents(parsedEvents);
      setSourceName(source.etiqueta);
      setDataRevision((revision) => revision + 1);
    } catch (loadError) {
      setEvents([]);
      setSourceName('');
      setError(loadError.message || 'No se pudo cargar la fuente seleccionada.');
    }
  }

  function updateParameter(key, value) {
    setParameters((current) => ({ ...current, [key]: value }));
  }

  const currentSection = SECTIONS.find((section) => section.id === activeSection);
  const hasLoadedDataset = events.length > 0 && Boolean(sourceName);
  const visibleSections = sectionAccess.visibleSections(SECTIONS, hasLoadedDataset);

  useEffect(() => {
    if (!sectionAccess.canAccessSection(activeSection, hasLoadedDataset)) {
      setActiveSection('alerts');
    }
  }, [activeSection, hasLoadedDataset]);

  return (
    <div className="app-shell">
      <div className="bg-3d" aria-hidden="true">
        <span className="shape shape-line s1"></span>
        <span className="shape shape-line s2"></span>
        <span className="shape shape-ring s3"></span>
        <span className="shape shape-ring s4"></span>
        <span className="shape shape-dot s5"></span>
        <span className="shape shape-dot s6"></span>
      </div>
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">K<span>+</span></div>
          <div><strong>KENWORTH <span>LAB</span></strong><small>CYBER OPERATIONS · MVP</small></div>
        </div>
        <div className="topbar-meta">
          <span className="environment-tag"><span className="pulse-dot" /> ENTORNO LOCAL</span>
          <span className="build-tag">BUILD / 0.1</span>
        </div>
      </header>

      <div className={sidebarVisible ? 'workspace' : 'workspace sidebar-hidden'}>
        <Sidebar
          visibleSections={visibleSections}
          activeSection={activeSection}
          hasLoadedDataset={hasLoadedDataset}
          events={events}
          sidebarVisible={sidebarVisible}
          onToggle={setSidebarVisible}
          onSelectSection={setActiveSection}
        />

        <main className="main-content">
          <div className="content-topline">
            <div className="content-breadcrumb"><span>KENWORTH LAB</span><b>/</b><span>{currentSection?.name.toUpperCase()}</span></div>
            <div className="sync-indicator"><span className="pulse-dot" /> {events.length ? 'ANÁLISIS ACTUALIZADO' : 'LISTO PARA ANALIZAR'}</div>
          </div>
          <div className="page-content" key={activeSection}>
            {activeSection === 'alerts' && (
              <AlertsView
                events={events}
                sourceName={sourceName}
                parameters={parameters}
                onParameterChange={updateParameter}
                onLoadSource={handleLoadSource}
                error={error}
                sources={sources}
                catalogLoading={catalogLoading}
                catalogError={catalogError}
              />
            )}
            {activeSection === 'frequency' && <FrequencyView events={events} key={`frequency-${dataRevision}`} />}
            {activeSection === 'hardening' && sectionAccess.canAccessSection(activeSection, hasLoadedDataset) && <HardeningView />}
            {activeSection === 'tests' && sectionAccess.canAccessSection(activeSection, hasLoadedDataset) && (
              <TestsView parameters={parameters} hasLoadedDataset={hasLoadedDataset} />
            )}
            {activeSection === 'limits' && <LimitsView />}
            {activeSection === 'report' && <ReportView />}
          </div>
          <footer className="app-footer"><span>KENWORTH MVP · LABORATORIO ACADÉMICO OFFLINE</span><span>SEÑALES ≠ INCIDENTES · PUNTAJE ≠ CVSS</span></footer>
        </main>
      </div>
    </div>
  );
}
