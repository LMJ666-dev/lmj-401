/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：英雄图文数据读取、分类过滤与卡片渲染
*/
'use strict';

var lmj_galleryState = { items: [], category: '全部' };

// 函数功能：根据当前分类渲染上图下文的英雄原画卡片
function lmj_renderGallery() {
  var lmj_items = lmj_galleryState.category === '全部' ? lmj_galleryState.items : lmj_galleryState.items.filter(function (lmj_item) { return lmj_item.category === lmj_galleryState.category; });
  var lmj_grid = lmj_byId('lmj_galleryGrid');
  if (!lmj_items.length) {
    lmj_grid.innerHTML = lmj_stateBlock('这个分类还没有图像', '切换分类查看其他英雄原画。');
    return;
  }
  lmj_grid.innerHTML = lmj_items.map(function (lmj_item) {
    return '<article class="lmj_gallery_card"><div class="lmj_gallery_media"><img src="' + lmj_escape(lmj_item.imgUrl) + '" alt="' + lmj_escape(lmj_item.title) + '" loading="lazy"><span>' + lmj_escape(lmj_item.category) + '</span></div><div class="lmj_gallery_copy"><h3>' + lmj_escape(lmj_item.title) + '</h3><p>' + lmj_escape(lmj_item.description) + '</p><time>' + lmj_formatDate(lmj_item.createTime) + ' · 收录于峡谷美术档案</time></div></article>';
  }).join('');
}

// 函数功能：从接口数据提取分类并生成筛选按钮
function lmj_renderGalleryFilters() {
  var lmj_categories = ['全部'].concat(Array.from(new Set(lmj_galleryState.items.map(function (lmj_item) { return lmj_item.category; }))));
  lmj_byId('lmj_galleryFilters').innerHTML = lmj_categories.map(function (lmj_category) {
    return '<button class="lmj_chip' + (lmj_category === lmj_galleryState.category ? ' lmj_is_active' : '') + '" data-gallery="' + lmj_escape(lmj_category) + '" type="button">' + lmj_escape(lmj_category) + '</button>';
  }).join('');
}

// 函数功能：处理图文分类切换
function lmj_handleGalleryFilter(lmj_event) {
  var lmj_button = lmj_event.target.closest('[data-gallery]');
  if (!lmj_button) return;
  lmj_galleryState.category = lmj_button.dataset.gallery;
  lmj_renderGalleryFilters();
  lmj_renderGallery();
}

// 函数功能：加载真实图文接口并处理空数据与错误
async function lmj_loadGallery() {
  lmj_byId('lmj_galleryApi').textContent = new URL('/api/gallery', location.href).href;
  lmj_byId('lmj_galleryGrid').innerHTML = lmj_skeletons(3);
  var lmj_response = await lmj_request('/api/gallery');
  if (lmj_response.code !== 0) {
    console.error('[图文页] 数据加载失败', lmj_response.msg);
    lmj_byId('lmj_galleryGrid').innerHTML = lmj_stateBlock('图鉴暂时无法读取', lmj_response.msg, '<button class="lmj_button lmj_button_ghost" id="lmj_retryGallery" type="button">重新加载</button>');
    lmj_byId('lmj_retryGallery').addEventListener('click', lmj_loadGallery);
    return;
  }
  lmj_galleryState.items = lmj_response.data;
  lmj_renderGalleryFilters();
  lmj_renderGallery();
}

// 函数功能：初始化图文页分类事件和数据请求
function lmj_initGalleryPage() {
  lmj_byId('lmj_galleryFilters').addEventListener('click', lmj_handleGalleryFilter);
  lmj_loadGallery();
}

document.addEventListener('DOMContentLoaded', lmj_initGalleryPage);
