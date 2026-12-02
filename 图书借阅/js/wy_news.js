/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：科技新闻列表页脚本 - 请求后端接口并渲染新闻
 */

(function () {
  'use strict';

  var wy_listBox = document.getElementById('wy_news_list');
  var wy_countText = document.getElementById('wy_news_count');
  var wy_refreshBtn = document.getElementById('wy_news_refresh');
  var wy_apiLink = document.getElementById('wy_api_link');

  // 接口链接显示为完整地址
  wy_apiLink.textContent = window.location.origin + '/api/news';
  wy_apiLink.href = '/api/news';

  // 渲染状态提示（加载中 / 空数据 / 错误）
  function wy_showState(wy_message, wy_detail, wy_isError) {
    wy_listBox.textContent = '';

    var wy_box = document.createElement('div');
    wy_box.className = 'wy_news_state' + (wy_isError ? ' wy_news_state--error' : '');
    wy_box.textContent = wy_message;

    if (wy_detail) {
      var wy_detailEl = document.createElement('p');
      wy_detailEl.className = 'wy_news_state__detail';
      wy_detailEl.textContent = wy_detail;
      wy_box.appendChild(wy_detailEl);
    }

    wy_listBox.appendChild(wy_box);
  }

  // 渲染单条新闻
  function wy_createNewsItem(wy_news, wy_index) {
    var wy_item = document.createElement('article');
    wy_item.className = 'wy_news_item';
    wy_item.style.animationDelay = Math.min(wy_index * 0.05, 0.6) + 's';

    var wy_meta = document.createElement('div');
    wy_meta.className = 'wy_news_item__meta';

    var wy_tag = document.createElement('span');
    wy_tag.className = 'wy_news_tag';
    wy_tag.textContent = wy_news.wy_category;

    var wy_source = document.createElement('span');
    wy_source.textContent = wy_news.wy_source;

    var wy_time = document.createElement('span');
    wy_time.textContent = wy_news.wy_publish_time;

    var wy_views = document.createElement('span');
    wy_views.textContent = wy_news.wy_views + ' 阅读';

    wy_meta.appendChild(wy_tag);
    wy_meta.appendChild(wy_source);
    wy_meta.appendChild(wy_time);
    wy_meta.appendChild(wy_views);

    var wy_title = document.createElement('h2');
    wy_title.className = 'wy_news_item__title';
    wy_title.textContent = wy_news.wy_title;

    var wy_summary = document.createElement('p');
    wy_summary.className = 'wy_news_item__summary';
    wy_summary.textContent = wy_news.wy_summary;

    var wy_id = document.createElement('span');
    wy_id.className = 'wy_news_item__id';
    wy_id.textContent = '#' + wy_news.wy_id;

    wy_item.appendChild(wy_meta);
    wy_item.appendChild(wy_title);
    wy_item.appendChild(wy_summary);
    wy_item.appendChild(wy_id);

    return wy_item;
  }

  // 请求并渲染新闻列表
  function wy_loadNews() {
    wy_refreshBtn.disabled = true;
    wy_countText.textContent = '加载中…';
    wy_showState('正在读取新闻数据…', '');

    fetch('/api/news')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 科技新闻接口返回：', wy_data);

        if (!wy_data || wy_data.code !== 0) {
          throw new Error((wy_data && wy_data.msg) || '接口返回异常');
        }

        var wy_list = wy_data.data.list || [];
        wy_countText.textContent = '共 ' + wy_data.data.total + ' 条新闻';

        if (!wy_list.length) {
          wy_showState('暂无新闻数据', '请先向 wy_tech_news 表插入数据');
          return;
        }

        wy_listBox.textContent = '';
        wy_list.forEach(function (wy_news, wy_index) {
          wy_listBox.appendChild(wy_createNewsItem(wy_news, wy_index));
        });
      })
      .catch(function (wy_err) {
        console.error('[wy] 科技新闻加载失败：', wy_err);
        wy_countText.textContent = '加载失败';
        wy_showState('新闻数据加载失败', wy_err.message);
      })
      .finally(function () {
        wy_refreshBtn.disabled = false;
      });
  }

  wy_refreshBtn.addEventListener('click', wy_loadNews);
  wy_loadNews();
})();
