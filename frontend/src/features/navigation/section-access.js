(function (root) {
  const protectedSectionIds = new Set(['hardening', 'tests']);

  function canAccessSection(sectionId, hasLoadedDataset) {
    return hasLoadedDataset || !protectedSectionIds.has(sectionId);
  }

  function visibleSections(sections, hasLoadedDataset) {
    return sections.filter(function (section) {
      return canAccessSection(section.id, hasLoadedDataset);
    });
  }

  const sectionAccess = {
    canAccessSection: canAccessSection,
    visibleSections: visibleSections
  };

  root.KenworthSectionAccess = sectionAccess;
  if (typeof module !== 'undefined' && module.exports) module.exports = sectionAccess;
})(typeof window !== 'undefined' ? window : globalThis);
