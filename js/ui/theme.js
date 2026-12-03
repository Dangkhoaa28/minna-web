/** Chọn theme daisyUI: lưu trong cấu hình (được đồng bộ cùng tiến độ). */
(function (Minna) {
  'use strict';

  const { progress } = Minna.core;
  const { escapeHtml: esc } = Minna.core.utils;

  const DEFAULT_THEME = 'winter';
  /** Những theme hợp với app học (đọc chữ lâu không mỏi mắt). */
  const THEMES = [
    ['winter', 'Mùa đông'], ['light', 'Sáng'], ['cupcake', 'Cupcake'], ['emerald', 'Lục bảo'],
    ['corporate', 'Công sở'], ['pastel', 'Pastel'], ['lofi', 'Lofi'], ['retro', 'Retro'],
    ['autumn', 'Mùa thu'], ['nord', 'Nord'], ['dark', 'Tối'], ['night', 'Đêm'],
    ['dim', 'Mờ'], ['dracula', 'Dracula'], ['coffee', 'Cà phê'], ['sunset', 'Hoàng hôn'],
  ];

  function apply(name) {
    const theme = THEMES.some(([id]) => id === name) ? name : DEFAULT_THEME;
    document.documentElement.setAttribute('data-theme', theme);
    const select = document.getElementById('theme-select');
    if (select) select.value = theme;
  }

  function init() {
    const select = document.getElementById('theme-select');
    select.innerHTML = THEMES.map(([id, label]) => `<option value="${esc(id)}">${esc(label)}</option>`).join('');
    select.addEventListener('change', () => {
      progress.updateConfig({ theme: select.value });
      apply(select.value);
    });
    apply(progress.config.theme);
    // Theme có thể đổi sau khi tải tiến độ từ Supabase.
    progress.onChange((state) => apply(state.config.theme));
  }

  Minna.ui.theme = { init, apply };
})(window.Minna);
