const test = require('node:test');
const assert = require('node:assert/strict');

const sectionAccess = require('../src/features/navigation/section-access.js');

const sections = [
  { id: 'alerts' },
  { id: 'frequency' },
  { id: 'hardening' },
  { id: 'tests' },
  { id: 'limits' },
  { id: 'report' }
];

test('oculta Hardening y Pruebas mientras no haya un dataset cargado', function () {
  assert.deepEqual(
    sectionAccess.visibleSections(sections, false).map(function (section) { return section.id; }),
    ['alerts', 'frequency', 'limits', 'report']
  );
  assert.equal(sectionAccess.canAccessSection('hardening', false), false);
  assert.equal(sectionAccess.canAccessSection('tests', false), false);
});

test('habilita Hardening y Pruebas después de cargar un dataset', function () {
  assert.deepEqual(
    sectionAccess.visibleSections(sections, true).map(function (section) { return section.id; }),
    sections.map(function (section) { return section.id; })
  );
  assert.equal(sectionAccess.canAccessSection('tests', true), true);
});
