/** Mô hình ngữ pháp: chia nhóm (Minna bài 1–25 = N5, bài 26–50 = N4, phần N3, phần N2), tra theo id. */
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
    const id = `g:${groupKey}:${index}`;
    const item = {
      id,
      group: groupKey,
      pattern: raw.p,
      meaning: raw.m,
      form: raw.f || '',
      note: raw.n || '',
      examples: raw.ex || [],
      detail: ((isZh ? window.GRAMMAR_ZH_DETAIL : window.GRAMMAR_JA_DETAIL) || {})[id] || null,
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
    for (const raw of minna) add(raw.l <= 25 ? 'minna1' : 'minna', `m${raw.l}`, `Bài ${raw.l}`, raw, next(`m${raw.l}`));
    for (const raw of n3) add('n3', `n3-${raw.u}`, `N3 · Phần ${raw.u}`, raw, next(`n3-${raw.u}`));
    for (const raw of n2) add('n2', `n2-${raw.u}`, `N2 · Phần ${raw.u}`, raw, next(`n2-${raw.u}`));
  }

  function examplesOf(item) {
    if (!item) return [];
    const list = (item.examples || []).slice();
    const d = item.detail;
    if (d) {
      if (d.fix && Number.isInteger(d.fix[0]) && d.fix[1]) list[d.fix[0]] = d.fix[1];
      if (Array.isArray(d.x)) list.push(...d.x);
    }
    return list;
  }

  function lessonsOf(set) {
    return sets[set] || [];
  }

  function neighbors(id) {
    const item = byId[id];
    const group = item && byGroup[item.group];
    if (!group) return { prev: null, next: null };
    const list = (sets[group.set] || []).flatMap((g) => g.items);
    const i = list.indexOf(item);
    return {
      prev: i > 0 ? list[i - 1] : null,
      next: i >= 0 && i < list.length - 1 ? list[i + 1] : null,
    };
  }

  Minna.core.grammar = { sets, all, byId, byGroup, examplesOf, lessonsOf, neighbors };
})(window.Minna);
