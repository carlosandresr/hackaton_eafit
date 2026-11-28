(function (root) {
  function validateCatalog(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('El catálogo de fuentes no tiene un formato válido.');
    }
    if (payload.conjunto_id !== 'eventos_normalizados') {
      throw new Error('El conjunto_id del catálogo no corresponde a eventos_normalizados.');
    }
    if (!Array.isArray(payload.fuentes)) {
      throw new Error('El catálogo no incluye la lista de fuentes.');
    }

    const ids = new Set();
    const fuentes = payload.fuentes.map(function (source, index) {
      if (!source || typeof source !== 'object' || Array.isArray(source)) {
        throw new Error('La fuente ' + (index + 1) + ' del catálogo no es válida.');
      }
      ['fuente_id', 'etiqueta', 'formato', 'contenido_url'].forEach(function (field) {
        if (typeof source[field] !== 'string' || !source[field].trim()) {
          throw new Error('La fuente ' + (index + 1) + ' no incluye "' + field + '".');
        }
      });
      if (!['csv', 'jsonl'].includes(source.formato)) {
        throw new Error('La fuente "' + source.etiqueta + '" tiene un formato no compatible.');
      }
      let contentUrl;
      try {
        contentUrl = new URL(source.contenido_url, 'http://kenworth.local');
      } catch {
        throw new Error('La fuente "' + source.etiqueta + '" tiene una URL de contenido no válida.');
      }
      if (!source.contenido_url.startsWith('/') ||
          source.contenido_url.startsWith('//') ||
          contentUrl.origin !== 'http://kenworth.local') {
        throw new Error('La fuente "' + source.etiqueta + '" tiene una URL de contenido no válida.');
      }
      if (ids.has(source.fuente_id)) {
        throw new Error('El catálogo contiene la fuente duplicada "' + source.fuente_id + '".');
      }
      ids.add(source.fuente_id);
      return {
        fuente_id: source.fuente_id,
        etiqueta: source.etiqueta,
        formato: source.formato,
        contenido_url: source.contenido_url
      };
    });

    if (!fuentes.length) {
      throw new Error('El catálogo no contiene fuentes disponibles.');
    }
    return { conjunto_id: payload.conjunto_id, fuentes: fuentes };
  }

  async function fetchCatalog(fetchImpl) {
    const fetcher = fetchImpl || fetch;
    let response;
    try {
      response = await fetcher('/fuentes');
    } catch (error) {
      throw new Error('No se pudo consultar el catálogo de fuentes: ' + error.message);
    }
    if (!response || !response.ok) {
      throw new Error('No se pudo consultar el catálogo de fuentes (HTTP ' + (response && response.status ? response.status : 'sin respuesta') + ').');
    }
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error('La respuesta del catálogo no contiene JSON válido.');
    }
    return validateCatalog(payload);
  }

  function validateSource(source) {
    if (!source || typeof source !== 'object') {
      throw new Error('Seleccione una fuente válida del catálogo.');
    }
    validateCatalog({
      conjunto_id: 'eventos_normalizados',
      fuentes: [source]
    });
  }

  async function fetchSourceContent(source, fetchImpl) {
    validateSource(source);
    const fetcher = fetchImpl || fetch;
    let response;
    try {
      response = await fetcher(source.contenido_url);
    } catch (error) {
      throw new Error('No se pudo leer el contenido de la fuente: ' + error.message);
    }
    if (!response || !response.ok) {
      throw new Error('No se pudo leer el contenido de la fuente (HTTP ' + (response && response.status ? response.status : 'sin respuesta') + ').');
    }
    try {
      return await response.text();
    } catch (error) {
      throw new Error('No se pudo leer el texto UTF-8 de la fuente.');
    }
  }

  const api = {
    validateCatalog: validateCatalog,
    fetchCatalog: fetchCatalog,
    fetchSourceContent: fetchSourceContent
  };
  root.KenworthSourceApi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
