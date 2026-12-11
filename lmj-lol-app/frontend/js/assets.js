/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：我的页（资产）逻辑 — 余额 / 英雄收集 / 皮肤统计
*/

// 函数功能：加载资产数据并渲染余额、英雄与皮肤三块
async function lmj_loadAssets() {
  try {
    const lmj_payload = await lmj_api('/api/profile/data?key=assets');
    const lmj_d = lmj_payload.data;

    document.getElementById('lmj_assets_balance').innerHTML = `
      <div class="lmj_assets_coin is_rp">
        <i class="lmj_icon">&#xe604;</i>
        <p>点券: <strong>${lmj_d.rp}</strong></p>
      </div>
      <div class="lmj_assets_coin is_he">
        <i class="lmj_icon">&#xe60e;</i>
        <p>精萃: <strong>${lmj_d.essence}</strong></p>
      </div>
    `;

    const lmj_heroPercent = Math.round(lmj_d.heroesOwned / lmj_d.heroesTotal * 100);
    document.getElementById('lmj_assets_hero').innerHTML = `
      <div class="lmj_assets_sec_head">
        <strong>英雄</strong>
        <span class="lmj_count">${lmj_d.heroesOwned}/${lmj_d.heroesTotal}</span>
        <span class="lmj_all_btn">全英雄</span>
      </div>
      <div class="lmj_assets_bar"><i style="width:0%;" data-width="${lmj_heroPercent}%"></i></div>
      <div class="lmj_assets_heroes">
        ${lmj_d.heroIcons.map((lmj_src) => `<img src="${lmj_src}" alt="英雄">`).join('')}
      </div>
    `;

    document.getElementById('lmj_assets_skin').innerHTML = `
      <div class="lmj_assets_sec_head">
        <strong>皮肤</strong>
        <span class="lmj_count">皮肤总数 ${lmj_d.skinsOwned}/${lmj_d.skinsAll}</span>
      </div>
      <div class="lmj_assets_stats">
        <figure><b>${lmj_d.skinsOwned}</b>皮肤</figure>
        <figure><b>${lmj_d.chromasOwned}</b>炫彩</figure>
        <figure><b>${lmj_d.prismaOwned}</b>臻彩</figure>
      </div>
      <ul class="lmj_assets_rows">
        <li>炫彩皮肤 <span>${lmj_d.chromasOwned}/${lmj_d.chromasAll}</span></li>
        <li>臻彩皮肤 <span>${lmj_d.prismaOwned}/${lmj_d.prismaAll}</span></li>
        <li>卓越皮肤 <span>0</span></li>
        <li>圣堂皮肤 <span>0</span></li>
        <li>终极皮肤 <span>${lmj_d.ultimateOwned}</span></li>
        <li>神话皮肤 <span>${lmj_d.mythicOwned}</span></li>
        <li>限定皮肤 <span>${lmj_d.limitOwned}</span></li>
      </ul>
    `;
    lmj_bindImageFallback(document.getElementById('lmj_assets_hero'));

    requestAnimationFrame(() => {
      const lmj_bar = document.querySelector('#lmj_assets_hero .lmj_assets_bar i');
      if (lmj_bar) {
        lmj_bar.style.width = lmj_bar.dataset.width;
      }
    });
  } catch (lmj_error) {
    document.getElementById('lmj_assets_balance').innerHTML = '<div class="lmj_error_tip">资产加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：资产页入口初始化
function lmj_initAssetsPage() {
  lmj_renderRolebar();
  lmj_renderProfileTabs('assets');
  lmj_renderTabbar('profile');
  lmj_loadAssets();
}

document.addEventListener('DOMContentLoaded', lmj_initAssetsPage);
