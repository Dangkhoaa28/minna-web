/** Bọc localStorage an toàn: không làm hỏng trang khi trình duyệt chặn bộ nhớ. */
(function (Minna) {
  'use strict';

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn('[storage] Không đọc được', key, err);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('[storage] Không ghi được', key, err);
      return false;
    }
  }

  Minna.core.storage = { read, write };
})(window.Minna);
