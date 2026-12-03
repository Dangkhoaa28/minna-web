/** Mô hình ngữ pháp: chia nhóm (Minna bài 1–24, bài 25–50, phần N3, phần N2), tra theo id. */
(function (Minna) {
  'use strict';

  const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
  const minna1 = window.GRAMMAR_MINNA1 || [];
  const minna = window.GRAMMAR_MINNA || [];
  const n3 = window.GRAMMAR_N3 || [];
  const n2 = window.GRAMMAR_N2 || [];
  const zhHsk1 = window.GRAMMAR_ZH_HSK1 || [];
  const zhHsk2 = window.GRAMMAR_ZH_HSK2 || [];
  const zhHsk3 = window.GRAMMAR_ZH_HSK3 || [];

  /** Các bộ ngữ pháp, mỗi bộ gồm nhiều nhóm. */
  const sets = isZh ? { hsk1: [], hsk2: [], hsk3: [] } : { minna1: [], minna: [], n3: [], n2: [] };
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
  if (isZh) {
    const lbl = (offset, n) => (Minna.core.vocab && Minna.core.vocab.lessonLabel
      ? Minna.core.vocab.lessonLabel(offset + n, { short: true }).main
      : `Bài ${n}`);
    for (const raw of zhHsk1) add('hsk1', `hsk1-${raw.l}`, lbl(1000, raw.l), raw, next(`hsk1-${raw.l}`));
    for (const raw of zhHsk2) add('hsk2', `hsk2-${raw.l}`, lbl(2000, raw.l), raw, next(`hsk2-${raw.l}`));
    for (const raw of zhHsk3) add('hsk3', `hsk3-${raw.l}`, lbl(3000, raw.l), raw, next(`hsk3-${raw.l}`));
  } else {
    for (const raw of minna1) add('minna1', `m${raw.l}`, `Bài ${raw.l}`, raw, next(`m${raw.l}`));
    for (const raw of minna) add('minna', `m${raw.l}`, `Bài ${raw.l}`, raw, next(`m${raw.l}`));
    for (const raw of n3) add('n3', `n3-${raw.u}`, `N3 · Phần ${raw.u}`, raw, next(`n3-${raw.u}`));
    for (const raw of n2) add('n2', `n2-${raw.u}`, `N2 · Phần ${raw.u}`, raw, next(`n2-${raw.u}`));
  }

  Minna.core.grammar = { sets, all, byId, byGroup };
})(window.Minna);
