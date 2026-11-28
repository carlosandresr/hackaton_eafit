"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { createServer } = require("../src/api/server");

const projectRoot = path.resolve(__dirname, "..", "..");
const dataDirectory = path.join(
  projectRoot,
  "data",
  "synthetic",
  "kenworth",
  "events"
);
const expectedSources = [
  {
    fuente_id: "eventos-csv",
    etiqueta: "Eventos normalizados (CSV)",
    formato: "csv",
    contenido_url: "/fuentes/eventos-csv/contenido",
  },
  {
    fuente_id: "eventos-jsonl",
    etiqueta: "Eventos normalizados (JSONL)",
    formato: "jsonl",
    contenido_url: "/fuentes/eventos-jsonl/contenido",
  },
];

let server;
let baseUrl;

function request(pathname, method = "GET") {
  return new Promise((resolve, reject) => {
    const outgoingRequest = http.request(
      `${baseUrl}${pathname}`,
      { method },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          resolve({
            statusCode: response.statusCode,
            headers: response.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    outgoingRequest.on("error", reject);
    outgoingRequest.end();
  });
}

before(async () => {
  server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("GET /fuentes returns exactly the two public source entries", async () => {
  const response = await request("/fuentes");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /^application\/json(?:;|$)/);

  const catalog = JSON.parse(response.body);
  assert.deepEqual(catalog, {
    conjunto_id: "eventos_normalizados",
    fuentes: expectedSources,
  });
  assert.equal(catalog.fuentes.length, 2);
  assert.ok(
    catalog.fuentes.every(
      (source) =>
        !Object.values(source).some((value) =>
          /(?:[A-Z]:\\|\/Users\/|\/home\/|data[\\/]+synthetic[\\/]+kenworth)/i.test(
            value
          )
        )
    )
  );
});

test("each allowlisted source serves its original content with the correct type", async () => {
  const csv = await request("/fuentes/eventos-csv/contenido");
  const jsonl = await request("/fuentes/eventos-jsonl/contenido");

  assert.equal(csv.statusCode, 200);
  assert.match(csv.headers["content-type"], /^text\/csv(?:;|$)/);
  assert.equal(jsonl.statusCode, 200);
  assert.match(
    jsonl.headers["content-type"],
    /^application\/x-ndjson(?:;|$)/
  );

  const expectedCsv = require("node:fs").readFileSync(
    path.join(dataDirectory, "eventos_normalizados.csv"),
    "utf8"
  );
  const expectedJsonl = require("node:fs").readFileSync(
    path.join(dataDirectory, "eventos_normalizados.jsonl"),
    "utf8"
  );
  assert.equal(csv.body, expectedCsv);
  assert.equal(jsonl.body, expectedJsonl);

  const csvRows = csv.body.trimEnd().split(/\r?\n/);
  const csvIds = csvRows.slice(1).map((row) => row.split(",")[0]);
  const jsonlEvents = jsonl.body
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
  const jsonlIds = jsonlEvents.map((event) => event.evento_id);

  assert.equal(csvIds.length, 324);
  assert.equal(jsonlEvents.length, 324);
  assert.equal(new Set(csvIds).size, 324);
  assert.equal(new Set(jsonlIds).size, 324);
  assert.deepEqual([...csvIds].sort(), [...jsonlIds].sort());
});

test("unknown IDs and traversal-like paths return 404", async () => {
  for (const pathname of [
    "/fuentes/no-existe/contenido",
    "/fuentes/%2e%2e/contenido",
    "/fuentes/%2e%2e%2fevents/eventos_normalizados.csv/contenido",
  ]) {
    const response = await request(pathname);
    assert.equal(response.statusCode, 404, pathname);
  }
});

test("non-GET methods are rejected without modifying data", async () => {
  const response = await request("/fuentes/eventos-csv/contenido", "POST");
  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.allow, "GET");
});

test("read failures are explicit without exposing the physical path", async (t) => {
  const failingServer = createServer({
    dataDirectory: path.join(__dirname, "missing-fixture"),
  });
  await new Promise((resolve, reject) => {
    failingServer.once("error", reject);
    failingServer.listen(0, "127.0.0.1", resolve);
  });
  t.after(
    () =>
      new Promise((resolve, reject) => {
        failingServer.close((error) => (error ? reject(error) : resolve()));
      })
  );

  const previousBaseUrl = baseUrl;
  baseUrl = `http://127.0.0.1:${failingServer.address().port}`;
  const response = await request("/fuentes/eventos-csv/contenido");
  baseUrl = previousBaseUrl;

  assert.equal(response.statusCode, 500);
  assert.match(response.body, /No se pudo leer/i);
  assert.doesNotMatch(response.body, /missing-fixture|data[\\/]+synthetic[\\/]+kenworth/i);
});
