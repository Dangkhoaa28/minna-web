/**
 * Quản lý gói ngôn ngữ đang học (tiếng Nhật / tiếng Trung).
 * Đọc và lưu lựa chọn ở localStorage khoá `mnn-lang`, mặc định là tiếng Nhật (`ja`).
 */
(function (Minna) {
  'use strict';

  const { storage } = Minna.core;

  const LANG_KEY = 'mnn-lang';
  const DEFAULT_LANG = 'ja';

  const PACKAGES = Object.freeze({
    ja: Object.freeze({
      code: 'ja',
      label: 'Tiếng Nhật',
      shortLabel: 'Nhật',
      flag: '🇯🇵',
      speechLang: 'ja-JP',
      storageKey: 'mnn-app',
      levels: ['n5', 'n4', 'n3', 'n2'],
      disabledViews: [],
    }),
    zh: Object.freeze({
      code: 'zh',
      label: 'Tiếng Trung',
      shortLabel: 'Trung',
      flag: '🇨🇳',
      speechLang: 'zh-CN',
      storageKey: 'mnn-app-zh',
      levels: ['hsk1', 'hsk2', 'hsk3', 'hsk4', 'hsk5', 'hsk6', 'hsk7-9'],
      disabledViews: [],
    }),
  });

  function getCode() {
    const saved = storage.read(LANG_KEY, DEFAULT_LANG);
    return Object.prototype.hasOwnProperty.call(PACKAGES, saved) ? saved : DEFAULT_LANG;
  }

  function setCode(code) {
    if (!Object.prototype.hasOwnProperty.call(PACKAGES, code)) return false;
    return storage.write(LANG_KEY, code);
  }

  function current() {
    return PACKAGES[getCode()];
  }

  function isViewEnabled(viewName) {
    return !current().disabledViews.includes(viewName);
  }

  Minna.core.lang = {
    LANG_KEY,
    DEFAULT_LANG,
    PACKAGES,
    getCode,
    setCode,
    current,
    isViewEnabled,
  };
})(window.Minna);
