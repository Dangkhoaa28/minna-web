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
      nav: ['today', 'review', 'learn', 'cards', 'kanji', 'radicals', 'grammar', 'listen', 'stats'],
      ui: Object.freeze({
        navLearn: 'Học mới',
        navGrammar: 'Ngữ pháp',
        kanjiNav: 'Kanji',
        kanjiHeading: 'Kanji theo cấp độ',
        kanjiPanelInWord: 'Học kanji trong từ này',
        kanjiPanelTitle: 'Học kanji',
        noKanjiInWord: 'Từ này không có kanji.',
        kanjiOfDay: 'Kanji của ngày',
        kanjiNew: 'kanji mới',
        kanjiReview: 'lượt ôn kanji',
        kanjiRunReview: 'Ôn kanji',
        kanjiRunNew: 'Học kanji mới',
        kanjiBackToList: 'Về danh sách kanji',
        radicalCharsTitle: 'Kanji có bộ này',
        radicalSelfChar: 'Bộ này cũng là một chữ kanji riêng.',
        radicalNoChars: 'Chưa có kanji nào trong app dùng bộ này.',
        radicalsDesc: '214 bộ thủ Khang Hy, chia theo số nét. Nên học nhóm ⭐ hay gặp trước: nhớ bộ rồi thì tách và nhớ kanji dễ hơn nhiều.',
        statsChartDesc: 'Mỗi cột là một ngày: từ mới + lượt ôn + câu kiểm tra + kanji và bộ thủ. Rê chuột hoặc chạm vào cột để xem chi tiết.',
      }),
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
      nav: ['today', 'learn', 'review', 'kanji', 'grammar', 'stats'],
      ui: Object.freeze({
        navLearn: 'Học',
        navGrammar: 'Ngữ pháp & Nghe',
        kanjiNav: 'Chữ Hán',
        kanjiHeading: 'Chữ Hán HSK 1–9',
        kanjiDesc: () => `${Object.keys(window.HANZI_ZH || {}).length.toLocaleString('vi-VN')} chữ Hán giản thể trong từ vựng HSK 1–9. Bấm vào chữ để xem pinyin, bộ thủ, thứ tự nét và các từ chứa chữ đó.`,
        kanjiPanelInWord: 'Chữ Hán trong từ này',
        kanjiPanelTitle: 'Chữ Hán',
        noKanjiInWord: 'Từ này không có chữ Hán.',
        kanjiOfDay: 'Chữ Hán của ngày',
        kanjiNew: 'chữ Hán mới',
        kanjiReview: 'lượt ôn chữ Hán',
        kanjiRunReview: 'Ôn chữ Hán',
        kanjiRunNew: 'Học chữ Hán mới',
        kanjiBackToList: 'Về danh sách chữ Hán',
        radicalCharsTitle: 'Chữ Hán có bộ này',
        radicalSelfChar: 'Bộ này cũng là một chữ Hán riêng.',
        radicalNoChars: 'Chưa có chữ Hán nào trong app dùng bộ này.',
        radicalsDesc: '214 bộ thủ Khang Hy, chia theo số nét. Nên học nhóm ⭐ hay gặp trước: nhớ bộ rồi thì tách và nhớ chữ Hán dễ hơn nhiều.',
        statsChartDesc: 'Mỗi cột là một ngày: từ mới + lượt ôn + câu kiểm tra + chữ Hán và bộ thủ. Rê chuột hoặc chạm vào cột để xem chi tiết.',
      }),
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

  function t(key) {
    const pkg = current();
    const val = (pkg.ui && Object.prototype.hasOwnProperty.call(pkg.ui, key))
      ? pkg.ui[key]
      : ((PACKAGES[DEFAULT_LANG].ui && PACKAGES[DEFAULT_LANG].ui[key]) || key);
    return typeof val === 'function' ? val() : val;
  }

  Minna.core.lang = {
    LANG_KEY,
    DEFAULT_LANG,
    PACKAGES,
    getCode,
    setCode,
    current,
    isViewEnabled,
    t,
  };
})(window.Minna);
