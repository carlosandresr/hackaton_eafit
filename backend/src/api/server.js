"use strict";

const http = require("node:http");
const path = require("node:path");
const { readFile } = require("node:fs/promises");

const HOST = "127.0.0.1";
const PORT = 3001;
const DEFAULT_DATA_DIRECTORY = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "data",
  "synthetic",
  "kenworth",
  "events"
);
const SOURCES = Object.freeze([
  Object.freeze({
    fuente_id: "eventos-csv",
    etiqueta: "Eventos normalizados (CSV)",
    formato: "csv",
    contenido_url: "/fuentes/eventos-csv/contenido",
    fileName: "eventos_normalizados.csv",
    contentType: "text/csv; charset=utf-8",
  }),
  Object.freeze({
    fuente_id: "eventos-jsonl",
    etiqueta: "Eventos normalizados (JSONL)",
    formato: "jsonl",
    contenido_url: "/fuentes/eventos-jsonl/contenido",
    fileName: "eventos_normalizados.jsonl",
    contentType: "application/x-ndjson; charset=utf-8",
  }),
]);

const publicSources = SOURCES.map(
  ({ fuente_id, etiqueta, formato, contenido_url }) => ({
    fuente_id,
    etiqueta,
    formato,
    contenido_url,
  })
);
const sourceById = new Map(SOURCES.map((source) => [source.fuente_id, source]));

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(body));
}

function createServer({ dataDirectory = DEFAULT_DATA_DIRECTORY } = {}) {
  return http.createServer(async (request, response) => {
    if (request.method !== "GET") {
      response.writeHead(405, {
        Allow: "GET",
        "Content-Type": "application/json; charset=utf-8",
      });
      response.end(JSON.stringify({ error: "Método no permitido." }));
      return;
    }

    let pathname;
    try {
      pathname = new URL(request.url, `http://${HOST}`).pathname;
    } catch {
      sendJson(response, 400, { error: "Solicitud no válida." });
      return;
    }

    if (pathname === "/fuentes") {
      sendJson(response, 200, {
        conjunto_id: "eventos_normalizados",
        fuentes: publicSources,
      });
      return;
    }

    const match = pathname.match(/^\/fuentes\/([^/]+)\/contenido$/);
    const source = match && sourceById.get(match[1]);
    if (!source) {
      sendJson(response, 404, { error: "Fuente no encontrada." });
      return;
    }

    let content;
    try {
      content = await readFile(path.join(dataDirectory, source.fileName), "utf8");
    } catch {
      sendJson(response, 500, {
        error: "No se pudo leer el contenido de la fuente.",
      });
      return;
    }

    response.writeHead(200, {
      "Content-Type": source.contentType,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(content);
  });
}

function startServer(port = PORT) {
  const server = createServer();
  server.listen(port, HOST, () => {
    console.log(`API local disponible en http://${HOST}:${port}`);
  });
  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { createServer, startServer };
