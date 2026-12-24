(() => {
  const DEFAULT_KEYWORDS = [
    { term: "互关", category: "互关", enabled: true },
    { term: "蓝v互关", category: "蓝 V 互关", enabled: true },
    { term: "蓝 V 互关", category: "蓝 V 互关", enabled: true },
    { term: "互粉", category: "互关", enabled: true },
    { term: "回关", category: "互关", enabled: true },
    { term: "互fo", category: "互关", enabled: true },
    { term: "涨粉", category: "涨粉讨论", enabled: true },
    { term: "创作者交流", category: "创作者交流", enabled: true },
    { term: "follow back", category: "互关", enabled: true },
    { term: "follow for follow", category: "互关", enabled: true },
    { term: "f4f", category: "互关", enabled: true },
    { term: "mutuals", category: "互关", enabled: true },
    { term: "grow together", category: "创作者交流", enabled: true },
    { term: "creator community", category: "创作者交流", enabled: true },
    { term: "blue check", category: "蓝 V 互关", enabled: true }
  ];

  function normalize(value) {
    return String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[\s\u200b]+/g, " ").trim();
  }
  function classify(text, custom = [], excluded = []) {
    const normalized = normalize(text);
    if (!normalized) return { matched: false, categories: [], terms: [], excluded: false };
    const blocked = excluded.filter(term => term && normalized.includes(normalize(term)));
    if (blocked.length) return { matched: false, categories: [], terms: [], excluded: true, excludedTerms: blocked };
    const rules = [...DEFAULT_KEYWORDS, ...custom].filter(rule => rule && rule.enabled !== false && rule.term);
    const hits = rules.filter(rule => normalized.includes(normalize(rule.term)));
    return {
      matched: hits.length > 0,
      categories: [...new Set(hits.map(hit => hit.category || "自定义"))],
      terms: [...new Set(hits.map(hit => hit.term))],
      excluded: false
    };
  }
  window.XOrbitKeywords = { DEFAULT_KEYWORDS, classify, normalize };
})();
