/** Mô hình ngữ pháp: chia nhóm (Minna bài 1–24, bài 25–50, phần N3, phần N2), tra theo id. */
(function (Minna) {
  'use strict';

  const minna1 = window.GRAMMAR_MINNA1 || [];
  const minna = window.GRAMMAR_MINNA || [];
  const n3 = window.GRAMMAR_N3 || [];
  const n2 = window.GRAMMAR_N2 || [];

  /** Các bộ ngữ pháp, mỗi bộ gồm nhiều nhóm. */
  const sets = { minna1: [], minna: [], n3: [], n2: [] };
  const all = [];
  const byId = {};
  const byGroup = {};

  function add(setName, groupKey, label, raw, index) {
    let group = byGroup[groupKey];
    if (!group) {
      group = byGroup[groupKey] = { key: groupKey, set: setName, label, items: [] };
      sets[setName].push(group);
    }
    const item = {
      id: `g:${groupKey}:${index}`,
      group: groupKey,
      pattern: raw.p,
      meaning: raw.m,
      form: raw.f || '',
      note: raw.n || '',
      examples: raw.ex || [],
    };
    group.items.push(item);
    all.push(item);
    byId[item.id] = item;
  }

  const counters = {};
  const next = (key) => (counters[key] = (counters[key] || 0) + 1) - 1;
  for (const raw of minna1) add('minna1', `m${raw.l}`, `Bài ${raw.l}`, raw, next(`m${raw.l}`));
  for (const raw of minna) add('minna', `m${raw.l}`, `Bài ${raw.l}`, raw, next(`m${raw.l}`));
  for (const raw of n3) add('n3', `n3-${raw.u}`, `N3 · Phần ${raw.u}`, raw, next(`n3-${raw.u}`));
  for (const raw of n2) add('n2', `n2-${raw.u}`, `N2 · Phần ${raw.u}`, raw, next(`n2-${raw.u}`));

  Minna.core.grammar = { sets, all, byId, byGroup };
})(window.Minna);
