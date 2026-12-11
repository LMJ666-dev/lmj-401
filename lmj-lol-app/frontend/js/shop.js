/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：商城页逻辑 — 签到条 / 分类导航 / 主题页签 / 大图与商品列表
*/

// 函数功能：渲染商城角色条顶部图标（自定义 iconfont）
function lmj_renderShopRolebar() {
  lmj_renderRolebar('<i class="lmj_icon" data-tip="笔记">&#xe60c;</i><i class="lmj_icon" data-tip="收藏">&#xe604;</i><i class="lmj_icon" data-tip="购物车">&#xe609;</i>');
  document.querySelectorAll('#lmj_rolebar .lmj_rolebar_icons .lmj_icon').forEach((lmj_i) => {
    lmj_i.addEventListener('click', () => lmj_toast('打开' + (lmj_i.dataset.tip || '工具')));
  });
}

// 函数功能：渲染签到横幅（含吉祥物与展开按钮）
function lmj_renderShopSign() {
  document.getElementById('lmj_shop_sign').innerHTML = `
    <section class="lmj_shop_sign">
      <div class="lmj_shop_sign_info">
        <strong>12月已累计签到 <em>0</em> 天</strong>
        <p>完成签到后展示绑定角色｜领奖记录 <i class="lmj_icon" style="font-size:.66rem;">&#xe601;</i> <i class="lmj_icon" style="font-size:.66rem;">&#xe601;</i></p>
      </div>
      <span class="lmj_shop_sign_more">展开 <i class="lmj_icon" style="font-size:.66rem;">&#xe601;</i></span>
      <img class="lmj_shop_mascot" src="images/mascot.png" alt="吉祥物">
      <i class="lmj_shop_star lmj_icon">&#xe604;</i>
    </section>
  `;
}

// 函数功能：渲染商城六个分类入口（彩色圆角图标）
function lmj_renderShopCats() {
  const lmj_cats = [
    { cls: 'lmj_cat_hero', icon: '&#xe603;', label: '英雄' },
    { cls: 'lmj_cat_skin', icon: '&#xe604;', label: '皮肤' },
    { cls: 'lmj_cat_tft', icon: '&#xe60e;', label: '云顶' },
    { cls: 'lmj_cat_gift', icon: '&#xe609;', label: '礼包' },
    { cls: 'lmj_cat_other', icon: '&#xe605;', label: '其他' },
    { cls: 'lmj_cat_peri', icon: '&#xe601;', label: '周边' }
  ];
  document.getElementById('lmj_shop_cats').innerHTML = lmj_cats.map((lmj_c) => `
    <a href="javascript:;" data-label="${lmj_c.label}">
      <span class="lmj_cat_icon ${lmj_c.cls} lmj_icon">${lmj_c.icon}</span>
      <span>${lmj_c.label}</span>
    </a>
  `).join('');
  document.getElementById('lmj_shop_cats').addEventListener('click', (lmj_e) => {
    const lmj_a = lmj_e.target.closest('a');
    if (lmj_a) {
      lmj_toast(lmj_a.dataset.label + '分类敬请期待');
    }
  });
}

// 函数功能：渲染商城主题页签与分类 chips 并绑定切换
function lmj_renderShopTabs() {
  document.getElementById('lmj_shop_tabs').innerHTML = ['商城', '活动', '通行证'].map((lmj_t, lmj_i) => `
    <a href="javascript:;" class="${lmj_i === 0 ? 'is_active' : ''}" data-tab="${lmj_t}">${lmj_t}</a>
  `).join('');
  const lmj_tags = ['冰雪节', '咖啡甜心', 'KDA', '真实伤害', '心之钢'];
  document.getElementById('lmj_shop_tags').innerHTML = lmj_tags.map((lmj_t, lmj_i) => `
    <a class="lmj_chip ${lmj_i === 0 ? 'is_active' : ''}" data-tag="${lmj_t}" href="javascript:;">${lmj_t}</a>
  `).join('');
  document.getElementById('lmj_shop_tabs').addEventListener('click', (lmj_e) => {
    const lmj_a = lmj_e.target.closest('a');
    if (!lmj_a) {
      return;
    }
    document.querySelectorAll('#lmj_shop_tabs a').forEach((lmj_n) => lmj_n.classList.remove('is_active'));
    lmj_a.classList.add('is_active');
    lmj_toast(lmj_a.dataset.tab + ' 内容敬请期待');
  });
  document.getElementById('lmj_shop_tags').addEventListener('click', (lmj_e) => {
    const lmj_a = lmj_e.target.closest('.lmj_chip');
    if (!lmj_a) {
      return;
    }
    document.querySelectorAll('#lmj_shop_tags .lmj_chip').forEach((lmj_n) => lmj_n.classList.remove('is_active'));
    lmj_a.classList.add('is_active');
    lmj_loadGoods(lmj_a.dataset.tag);
  });
}

// 函数功能：渲染冰雪节主题大图与三张轮播小图
function lmj_renderShopHero() {
  document.getElementById('lmj_shop_hero').innerHTML = `
    <section class="lmj_shop_hero">
      <img src="images/lmj_shop_frost.jpg" alt="冰雪节2026">
      <span class="lmj_play"></span>
      <div class="lmj_shop_hero_text"><strong>* 冰雪节 *</strong></div>
    </section>
  `;
  document.getElementById('lmj_shop_thumbs').innerHTML = `
    <img src="images/lmj_card_mythic.jpg" alt="推荐">
    <img src="images/banner-2.jpg" alt="推荐">
    <img src="images/lmj_card_patch.jpg" alt="推荐">
  `;
}

// 函数功能：按分类加载并渲染商品网格
async function lmj_loadGoods(lmj_category) {
  const lmj_box = document.getElementById('lmj_shop_goods');
  lmj_box.innerHTML = '<p class="lmj_loading" style="grid-column:1/-1;">加载中</p>';
  try {
    const lmj_list = await lmj_api('/api/shop/list?category=' + encodeURIComponent(lmj_category));
    if (lmj_list.length === 0) {
      lmj_box.innerHTML = '<div class="lmj_empty" style="grid-column:1/-1;">该分类暂无商品</div>';
      return;
    }
    lmj_box.innerHTML = lmj_list.map((lmj_g) => `
      <a class="lmj_goods_card" href="javascript:;">
        <img src="${lmj_g.image}" alt="${lmj_g.name}">
        <div class="lmj_goods_body">
          <p class="lmj_goods_name">${lmj_g.name}</p>
          <p class="lmj_goods_price">${lmj_g.price} ${lmj_g.priceUnit}${lmj_g.tag ? `<small>${lmj_g.tag}</small>` : ''}</p>
        </div>
      </a>
    `).join('');
    lmj_bindImageFallback(lmj_box);
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">商品加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：商城页入口初始化
function lmj_initShopPage() {
  lmj_renderShopRolebar();
  lmj_renderTabbar('shop');
  lmj_renderShopSign();
  lmj_renderShopCats();
  lmj_renderShopTabs();
  lmj_renderShopHero();
  lmj_loadGoods('冰雪节');
}

document.addEventListener('DOMContentLoaded', lmj_initShopPage);
