/** Các hàm tiện ích dùng chung: DOM, chuỗi, ngày tháng, mảng. */
(function (Minna) {
  'use strict';

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Thoát ký tự HTML trước khi ghép chuỗi vào innerHTML. */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
  }

  /** Lấy phần tử theo id. */
  function byId(id) {
    return document.getElementById(id);
  }

  /** Xáo trộn mảng tại chỗ (Fisher–Yates) và trả về chính mảng đó. */
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  /** Ngày theo giờ máy, dạng YYYY-MM-DD. */
  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function todayKey() {
    return toDateKey(new Date());
  }

  /** Cộng (hoặc trừ) số ngày vào một khóa ngày YYYY-MM-DD. */
  function addDays(dateKey, days) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return toDateKey(new Date(y, m - 1, d + days));
  }

  /** "2026-12-05" -> "05/12" */
  function shortDate(dateKey) {
    return `${dateKey.slice(8)}/${dateKey.slice(5, 7)}`;
  }

  /** Mốc 0 giờ (giờ máy) của khóa ngày YYYY-MM-DD, tính bằng mili giây. */
  function dayStart(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
  }

  /**
   * Thời gian còn lại tới hạn ôn (0 giờ của ngày hạn).
   * @returns {{ state: 'overdue'|'due'|'soon'|'later', text: string, ms: number }}
   */
  function timeUntil(dueKey, now = Date.now()) {
    const today = toDateKey(new Date(now));
    if (dueKey < today) {
      const days = Math.round((dayStart(today) - dayStart(dueKey)) / 86400000);
      return { state: 'overdue', text: `Quá hạn ${days} ngày`, ms: dayStart(dueKey) - now };
    }
    if (dueKey === today) return { state: 'due', text: 'Đến hạn hôm nay', ms: 0 };
    const ms = dayStart(dueKey) - now;
    const totalMin = Math.max(1, Math.ceil(ms / 60000));
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    const text = days
      ? `Còn ${days} ngày${hours ? ` ${hours} giờ` : ''}`
      : hours ? `Còn ${hours} giờ${mins ? ` ${mins} phút` : ''}` : `Còn ${mins} phút`;
    return { state: ms < 86400000 ? 'soon' : 'later', text, ms };
  }

  /**
   * Câu tiếng Nhật kèm furigana (ruby) nếu có trong data/furigana.js (tính sẵn bằng kuromoji.js).
   * Trả về HTML đã thoát ký tự; câu không có dữ liệu thì trả về chữ thường.
   */
  function furigana(text) {
    const marked = (window.FURIGANA || {})[text];
    if (!marked) return escapeHtml(text);
    return escapeHtml(marked).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  }

  /**
   * Câu tiếng Trung kèm pinyin nhỏ phía trên từng chữ Hán (dùng thư viện pinyin-pro).
   * Tắt biến điệu thanh (toneSandhi: false) để khớp pinyin gốc trong từ vựng/giáo trình.
   */
  function pinyinRuby(text) {
    const str = String(text ?? '');
    const pp = window.pinyinPro;
    if (!pp || typeof pp.pinyin !== 'function') return escapeHtml(str);
    return pp.pinyin(str, { type: 'all', toneSandhi: false }).map((it) => (
      it.isZh && it.pinyin
        ? `<ruby>${escapeHtml(it.origin)}<rt>${escapeHtml(it.pinyin)}</rt></ruby>`
        : escapeHtml(it.origin)
    )).join('');
  }

  Minna.core.utils = { furigana, pinyinRuby, escapeHtml, byId, shuffle, toDateKey, todayKey, addDays, shortDate, dayStart, timeUntil };
})(window.Minna);
