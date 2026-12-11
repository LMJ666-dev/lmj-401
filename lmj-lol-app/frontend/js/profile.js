/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：我的页（动态）逻辑 — 个人头部 / 页签 / 筛选 / 动态流
*/

// 函数功能：渲染动态筛选 chips 并绑定切换过滤
function lmj_renderDynFilters() {
  const lmj_filters = [
    { label: '游戏动态', key: 'game', active: true },
    { label: '社区动态', key: 'community' },
    { label: '发表', key: 'community' },
    { label: '收藏', key: 'community' }
  ];
  document.getElementById('lmj_dyn_filters').innerHTML = lmj_filters.map((lmj_f) => `
    <a class="lmj_chip ${lmj_f.active ? 'is_active' : ''}" data-type="${lmj_f.key}" href="javascript:;">${lmj_f.label}</a>
  `).join('') + `
    <span class="lmj_dyn_all">全部 <i class="lmj_icon" style="font-size:.7rem;">&#xe601;</i></span>
  `;
  document.getElementById('lmj_dyn_filters').addEventListener('click', (lmj_e) => {
    const lmj_chip = lmj_e.target.closest('.lmj_chip');
    if (!lmj_chip) {
      return;
    }
    document.querySelectorAll('#lmj_dyn_filters .lmj_chip').forEach((lmj_c) => lmj_c.classList.remove('is_active'));
    lmj_chip.classList.add('is_active');
    lmj_loadDynamics(lmj_chip.dataset.type);
  });
}

// 函数功能：按类型加载动态流并渲染
async function lmj_loadDynamics(lmj_type = 'game') {
  const lmj_box = document.getElementById('lmj_dyn_list');
  lmj_box.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_list = await lmj_api('/api/profile/dynamics?type=' + lmj_type);
    if (lmj_list.length === 0) {
      lmj_box.innerHTML = '<div class="lmj_empty"><img src="images/mascot-2.png" alt="空"><p>暂无动态</p></div>';
      return;
    }
    lmj_box.innerHTML = lmj_list.map((lmj_d) => `
      <div class="lmj_dyn_row">
        <img class="lmj_dyn_game" src="images/logo.png" alt="${lmj_d.game}">
        <div class="lmj_dyn_main">
          <div class="lmj_dyn_head"><strong>${lmj_d.game}</strong><span>${lmj_d.timeText}</span></div>
          <p class="lmj_dyn_title">${lmj_d.title}</p>
          <p class="lmj_dyn_detail">${lmj_d.detail}</p>
          <div class="lmj_dyn_kda"><img src="${lmj_d.image}" alt="战绩"><b>${lmj_d.type === 'game' ? '战绩' : '内容'}</b>查看详情 ›</div>
        </div>
      </div>
    `).join('');
    lmj_bindImageFallback(lmj_box);
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">动态加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：我的页（动态）入口初始化
function lmj_initProfilePage() {
  lmj_renderProfileHead();
  lmj_renderProfileTabs('dynamics');
  lmj_renderTabbar('profile');
  lmj_renderDynFilters();
  lmj_loadDynamics('game');
}

document.addEventListener('DOMContentLoaded', lmj_initProfilePage);
