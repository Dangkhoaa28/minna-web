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

  /** Trả về bản kana thuần từ chuỗi đánh dấu `{漢字|かな}` để máy đọc đúng. */
  function kanaOf(marked) {
    return String(marked ?? '').replace(/\{([^|{}]+)\|([^{}]+)\}/g, '$2');
  }

  /**
   * Hiển thị chuỗi tiếng Nhật đã đánh dấu `{漢字|かな}` thành HTML `<ruby>` (đã thoát HTML).
   * Nếu truyền `bold`, in đậm phần khớp `bold` trên bề mặt chữ gốc.
   */
  function rubyMarked(marked, bold) {
    const str = String(marked ?? '');
    const re = /\{([^|{}]+)\|([^{}]+)\}/g;
    if (!bold) return escapeHtml(str).replace(re, '<ruby>$1<rt>$2</rt></ruby>');

    const segs = [];
    let plain = '';
    let last = 0;
    let m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) {
        const t = str.slice(last, m.index);
        segs.push({ type: 'text', t, start: plain.length, end: plain.length + t.length });
        plain += t;
      }
      segs.push({ type: 'ruby', k: m[1], r: m[2], start: plain.length, end: plain.length + m[1].length });
      plain += m[1];
      last = m.index + m[0].length;
    }
    if (last < str.length) {
      const t = str.slice(last);
      segs.push({ type: 'text', t, start: plain.length, end: plain.length + t.length });
      plain += t;
    }

    const idx = plain.indexOf(bold);
    if (idx < 0) return escapeHtml(str).replace(re, '<ruby>$1<rt>$2</rt></ruby>');
    const bStart = idx;
    const bEnd = idx + bold.length;

    let out = '';
    let inBold = false;
    const setBold = (on) => {
      if (on === inBold) return;
      out += on ? '<b>' : '</b>';
      inBold = on;
    };
    for (const s of segs) {
      if (s.type === 'ruby') {
        const overlap = s.end > bStart && s.start < bEnd;
        setBold(overlap);
        out += `<ruby>${escapeHtml(s.k)}<rt>${escapeHtml(s.r)}</rt></ruby>`;
      } else {
        const len = s.t.length;
        const cut1 = Math.max(0, Math.min(len, bStart - s.start));
        const cut2 = Math.max(cut1, Math.min(len, bEnd - s.start));
        if (cut1 > 0) { setBold(false); out += escapeHtml(s.t.slice(0, cut1)); }
        if (cut2 > cut1) { setBold(true); out += escapeHtml(s.t.slice(cut1, cut2)); }
        if (cut2 < len) { setBold(false); out += escapeHtml(s.t.slice(cut2)); }
      }
    }
    setBold(false);
    return out;
  }

  Minna.core.utils = { furigana, rubyMarked, kanaOf, pinyinRuby, escapeHtml, byId, shuffle, toDateKey, todayKey, addDays, shortDate, dayStart, timeUntil };
})(window.Minna);
