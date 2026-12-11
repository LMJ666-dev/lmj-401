/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：我的页（时刻）逻辑 — 空状态渲染
*/

// 函数功能：加载时刻数据并渲染空状态或时刻列表
async function lmj_loadMoments() {
  const lmj_box = document.getElementById('lmj_moments_body');
  try {
    const lmj_payload = await lmj_api('/api/profile/data?key=moments');
    const lmj_items = lmj_payload.data.items || [];
    if (lmj_items.length === 0) {
      lmj_box.innerHTML = `
        <div class="lmj_empty">
          <img src="images/mascot-2.png" alt="暂无内容">
          <p>暂无内容</p>
        </div>
      `;
      return;
    }
    lmj_box.innerHTML = `<div class="lmj_assets_sec"><ul class="lmj_assets_rows">
      ${lmj_items.map((lmj_i) => `<li><span>${lmj_i}</span></li>`).join('')}
    </ul></div>`;
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">时刻加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：时刻页入口初始化
function lmj_initMomentsPage() {
  lmj_renderRolebar();
  lmj_renderProfileTabs('moments');
  lmj_renderTabbar('profile');
  document.getElementById('lmj_moments_batch').addEventListener('click', () => {
    lmj_toast('批量操作需要至少一条时刻记录');
  });
  lmj_loadMoments();
}

document.addEventListener('DOMContentLoaded', lmj_initMomentsPage);
