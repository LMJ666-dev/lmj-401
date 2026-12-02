/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图书图文列表页脚本 - 请求接口并渲染图文卡片
 */

(function () {
  'use strict';

  var wy_grid = document.getElementById('wy_books_list');
  var wy_countText = document.getElementById('wy_books_count');
  var wy_refreshBtn = document.getElementById('wy_books_refresh');
  var wy_apiLink = document.getElementById('wy_books_api_link');

  wy_apiLink.textContent = window.location.origin + '/api/books';
  wy_apiLink.href = '/api/books';

  // 状态提示（加载中 / 空数据 / 错误）
  function wy_showState(wy_message, wy_detail, wy_isError) {
    wy_grid.textContent = '';

    var wy_box = document.createElement('div');
    wy_box.className = 'wy_books_state' + (wy_isError ? ' wy_books_state--error' : '');
    wy_box.textContent = wy_message;

    if (wy_detail) {
      var wy_detailEl = document.createElement('p');
      wy_detailEl.className = 'wy_books_state__detail';
      wy_detailEl.textContent = wy_detail;
      wy_box.appendChild(wy_detailEl);
    }

    wy_grid.appendChild(wy_box);
  }

  // 封面加载失败时隐藏图片，露出底层文字占位
  function wy_handleCoverError(wy_img) {
    wy_img.addEventListener('error', function () {
      console.error('[wy] 封面图片加载失败：', wy_img.src);
      wy_img.hidden = true;
    });
  }

  // 渲染单本图书卡片
  function wy_createBookCard(wy_book, wy_index) {
    var wy_card = document.createElement('article');
    wy_card.className = 'wy_book_card';
    wy_card.style.animationDelay = Math.min(wy_index * 0.05, 0.5) + 's';

    // 封面
    var wy_cover = document.createElement('div');
    wy_cover.className = 'wy_book_cover';

    var wy_fallback = document.createElement('span');
    wy_fallback.className = 'wy_book_cover__fallback';
    wy_fallback.textContent = wy_book.wy_title.slice(0, 1);

    var wy_img = document.createElement('img');
    wy_img.src = wy_book.wy_cover_url;
    wy_img.alt = wy_book.wy_title + ' 封面';
    wy_img.loading = 'lazy';
    wy_handleCoverError(wy_img);

    var wy_tag = document.createElement('span');
    wy_tag.className = 'wy_book_cover__tag';
    wy_tag.textContent = wy_book.wy_category;

    wy_cover.appendChild(wy_fallback);
    wy_cover.appendChild(wy_img);
    wy_cover.appendChild(wy_tag);

    // 文本
    var wy_body = document.createElement('div');
    wy_body.className = 'wy_book_body';

    var wy_title = document.createElement('h2');
    wy_title.className = 'wy_book_title';
    wy_title.textContent = wy_book.wy_title;

    var wy_author = document.createElement('p');
    wy_author.className = 'wy_book_author';
    wy_author.textContent = wy_book.wy_author;

    var wy_intro = document.createElement('p');
    wy_intro.className = 'wy_book_intro';
    wy_intro.textContent = wy_book.wy_intro;

    var wy_meta = document.createElement('div');
    wy_meta.className = 'wy_book_meta';

    var wy_rating = document.createElement('span');
    wy_rating.className = 'wy_book_rating';
    wy_rating.textContent = '★ ' + wy_book.wy_rating;

    var wy_stock = document.createElement('span');
    wy_stock.className = 'wy_book_stock' + (Number(wy_book.wy_stock) === 0 ? ' wy_book_stock--empty' : '');
    wy_stock.textContent = Number(wy_book.wy_stock) === 0 ? '已借完' : '在馆 ' + wy_book.wy_stock + ' 本';

    wy_meta.appendChild(wy_rating);
    wy_meta.appendChild(wy_stock);

    wy_body.appendChild(wy_title);
    wy_body.appendChild(wy_author);
    wy_body.appendChild(wy_intro);
    wy_body.appendChild(wy_meta);

    wy_card.appendChild(wy_cover);
    wy_card.appendChild(wy_body);

    return wy_card;
  }

  // 请求并渲染图书列表
  function wy_loadBooks() {
    wy_refreshBtn.disabled = true;
    wy_countText.textContent = '加载中…';
    wy_showState('正在读取图书数据…', '');

    fetch('/api/books')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 图书列表接口返回：', wy_data);

        if (!wy_data || wy_data.code !== 0) {
          throw new Error((wy_data && wy_data.msg) || '接口返回异常');
        }

        var wy_list = wy_data.data.list || [];
        wy_countText.textContent = '共 ' + wy_data.data.total + ' 本图书';

        if (!wy_list.length) {
          wy_showState('暂无图书数据', '请先向 wy_book 表插入数据');
          return;
        }

        wy_grid.textContent = '';
        wy_list.forEach(function (wy_book, wy_index) {
          wy_grid.appendChild(wy_createBookCard(wy_book, wy_index));
        });
      })
      .catch(function (wy_err) {
        console.error('[wy] 图书列表加载失败：', wy_err);
        wy_countText.textContent = '加载失败';
        wy_showState('图书数据加载失败', wy_err.message);
      })
      .finally(function () {
        wy_refreshBtn.disabled = false;
      });
  }

  wy_refreshBtn.addEventListener('click', wy_loadBooks);
  wy_loadBooks();
})();
