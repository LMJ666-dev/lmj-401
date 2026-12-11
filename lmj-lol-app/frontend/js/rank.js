/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：国服榜页逻辑 — 段位切换 / 符文排行渲染 / 关键字过滤 / 行展开
*/

let lmj_runeCache = [];

// 函数功能：渲染国服榜二级分类 chips（含红点角标）
function lmj_renderRankChips() {
  const lmj_chips = [
    { label: '版本', dot: true, active: true },
    { label: '海斗' },
    { label: '峡谷' },
    { label: '乱斗' },
    { label: '资料', dot: true },
    { label: '经典模式' }
  ];
  document.getElementById('lmj_rank_chips').innerHTML = lmj_chips.map((lmj_c) => `
    <a class="lmj_chip ${lmj_c.active ? 'is_active' : ''}" href="javascript:;">
      ${lmj_c.label}${lmj_c.dot ? '<i class="lmj_dot"></i>' : ''}
    </a>
  `).join('');
}

// 函数功能：渲染版本更新横条与装备符文图标行
function lmj_renderVersionStrip() {
  const lmj_icons = [
    'images/champ-1.jpg', 'images/champ-2.jpg', 'images/champ-3.jpg',
    'images/diamond-1.png', 'images/diamond-2.png', 'images/diamond-3.png',
    'images/yasuo.jpg', 'images/ahri.jpg', 'images/jinx.jpg', 'images/leesin.jpg'
  ];
  document.getElementById('lmj_version_strip').innerHTML = `
    <div class="lmj_version_row">
      <span class="lmj_icon" style="color:var(--lmj-accent);">&#xe60e;</span>
      <strong>16.24版本更新（海克斯大乱斗部分）</strong>
      <a class="lmj_version_more" href="detail.html?id=1">查看更多 <i class="lmj_icon" style="font-size:.7rem;">&#xe608;</i></a>
    </div>
    <p style="margin-top:8px;font-size:.68rem;color:var(--lmj-text-3);">装备符文</p>
    <div class="lmj_version_icons">
      ${lmj_icons.map((lmj_src) => `
        <figure><img src="${lmj_src}" alt="符文"></figure>
      `).join('')}
    </div>
  `;
}

// 函数功能：渲染榜单页签与左侧段位导航
function lmj_renderRankNav() {
  document.getElementById('lmj_rank_tabs').innerHTML = [
    { label: '符文排行', active: true },
    { label: '符文组合' },
    { label: '英雄榜' },
    { label: '最佳拍档' }
  ].map((lmj_t) => `<a href="javascript:;" class="${lmj_t.active ? 'is_active' : ''}">${lmj_t.label}</a>`).join('');

  document.getElementById('lmj_tier_nav').innerHTML = ['综合', '白银', '黄金', '棱彩'].map((lmj_tier, lmj_i) => `
    <button data-tier="${lmj_tier}" class="${lmj_i === 0 ? 'is_active' : ''}">${lmj_tier}</button>
  `).join('');

  document.getElementById('lmj_tier_nav').addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('button[data-tier]');
    if (!lmj_btn) {
      return;
    }
    document.querySelectorAll('#lmj_tier_nav button').forEach((lmj_b) => lmj_b.classList.remove('is_active'));
    lmj_btn.classList.add('is_active');
    lmj_loadRunes(lmj_btn.dataset.tier);
  });
}

// 函数功能：按段位加载符文排行数据
async function lmj_loadRunes(lmj_tier) {
  const lmj_list = document.getElementById('lmj_rank_list');
  lmj_list.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    lmj_runeCache = await lmj_api('/api/runes/rank?tier=' + encodeURIComponent(lmj_tier));
    lmj_renderRuneRows(lmj_runeCache);
  } catch (lmj_error) {
    lmj_list.innerHTML = '<div class="lmj_error_tip">排行加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：渲染符文排行行（支持关键字过滤与展开详情）
function lmj_renderRuneRows(lmj_list, lmj_keyword = '') {
  const lmj_list_node = document.getElementById('lmj_rank_list');
  const lmj_filtered = lmj_list.filter((lmj_r) => !lmj_keyword || lmj_r.name.toLowerCase().includes(lmj_keyword.toLowerCase()));
  if (lmj_filtered.length === 0) {
    lmj_list_node.innerHTML = '<div class="lmj_empty" style="padding:26px 0;">没有匹配的符文</div>';
    return;
  }
  lmj_list_node.innerHTML = `
    <p class="lmj_rank_update">最近更新: ${lmj_filtered[0].updateText}</p>
    ${lmj_filtered.map((lmj_r) => `
      <div class="lmj_rank_row" data-id="${lmj_r.id}">
        <span class="lmj_rank_no ${lmj_r.rankNo <= 3 ? 'is_' + lmj_r.rankNo : ''}">${lmj_r.rankNo}</span>
        <img class="lmj_rank_icon" src="${lmj_r.icon}" alt="${lmj_r.name}">
        <span class="lmj_rank_name">${lmj_r.name}</span>
        <span class="lmj_rank_score">${lmj_r.score.toFixed(1)}</span>
        <span class="lmj_rank_rate">${lmj_r.winRate.toFixed(2)}%</span>
        <span class="lmj_rank_heroes">${lmj_r.heroes.slice(0, 4).map((lmj_h) => `<img src="${lmj_h}" alt="英雄">`).join('')}</span>
        <i class="lmj_rank_caret lmj_icon">&#xe601;</i>
      </div>
      <div class="lmj_rank_detail">
        <p style="font-size:.72rem;color:var(--lmj-text-2);line-height:1.7;">
          综合评分 <b style="color:var(--lmj-accent);">${lmj_r.score.toFixed(1)}</b>
          &nbsp;·&nbsp; 胜率 <b>${lmj_r.winRate.toFixed(2)}%</b>
          &nbsp;·&nbsp; 适用英雄：${lmj_r.heroes.length} 位
          <br>该符文在当前段位 ${lmj_r.tier} 环境下表现强势，推荐搭配高爆发或持续输出型英雄使用。
        </p>
      </div>
    `).join('')}
  `;
  lmj_bindImageFallback(lmj_list_node);
}

// 函数功能：绑定搜索过滤与 AI 推荐按钮、行展开交互
function lmj_bindRankEvents() {
  document.getElementById('lmj_rune_search').addEventListener('input', (lmj_e) => {
    lmj_renderRuneRows(lmj_runeCache, lmj_e.target.value.trim());
  });
  document.getElementById('lmj_rune_ai').addEventListener('click', () => {
    location.href = 'ai.html';
  });
  document.getElementById('lmj_rank_list').addEventListener('click', (lmj_e) => {
    const lmj_row = lmj_e.target.closest('.lmj_rank_row');
    if (lmj_row) {
      lmj_row.classList.toggle('is_open');
    }
  });
}

// 函数功能：国服榜页入口初始化
function lmj_initRankPage() {
  lmj_renderTopbar('rank');
  lmj_renderTabbar('home');
  lmj_renderRankChips();
  lmj_renderVersionStrip();
  lmj_renderRankNav();
  lmj_bindRankEvents();
  lmj_loadRunes('综合');
}

document.addEventListener('DOMContentLoaded', lmj_initRankPage);
