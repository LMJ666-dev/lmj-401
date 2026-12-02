/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 说明：验收展示页交互 - 用例筛选、数字滚动
 */

(function () {
  'use strict';

  var wy_filters = document.querySelectorAll('[data-wy-filter]');
  var wy_rows = document.querySelectorAll('.wy_pg_table tbody tr');

  // 用例分类筛选
  wy_filters.forEach(function (wy_btn) {
    wy_btn.addEventListener('click', function () {
      var wy_cat = wy_btn.getAttribute('data-wy-filter');

      wy_filters.forEach(function (wy_item) {
        wy_item.classList.toggle('wy_pg_filter--active', wy_item === wy_btn);
      });

      wy_rows.forEach(function (wy_row) {
        var wy_match = wy_cat === 'all' || wy_row.getAttribute('data-wy-cat') === wy_cat;
        wy_row.hidden = !wy_match;
      });

      console.log('[wy] 用例筛选：', wy_cat);
    });
  });

  // 数字从 0 滚动到目标值
  var wy_counters = document.querySelectorAll('[data-wy-count]');

  if (!('IntersectionObserver' in window)) {
    return;
  }

  var wy_observer = new IntersectionObserver(
    function (wy_entries) {
      wy_entries.forEach(function (wy_entry) {
        if (!wy_entry.isIntersecting) {
          return;
        }

        var wy_el = wy_entry.target;
        var wy_target = parseInt(wy_el.getAttribute('data-wy-count'), 10) || 0;
        var wy_start = performance.now();

        function wy_step(wy_now) {
          var wy_progress = Math.min(1, (wy_now - wy_start) / 620);
          wy_el.textContent = Math.round(wy_target * (1 - Math.pow(1 - wy_progress, 3)));

          if (wy_progress < 1) {
            requestAnimationFrame(wy_step);
          }
        }

        requestAnimationFrame(wy_step);
        wy_observer.unobserve(wy_el);
      });
    },
    { threshold: 0.4 }
  );

  wy_counters.forEach(function (wy_el) {
    wy_observer.observe(wy_el);
  });
})();
