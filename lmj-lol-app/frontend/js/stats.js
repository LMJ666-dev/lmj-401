/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：我的页（战绩）逻辑 — 战绩总览与对局列表
*/

// 函数功能：加载战绩数据并渲染总览与对局列表
async function lmj_loadStats() {
  const lmj_summary = document.getElementById('lmj_stats_summary');
  const lmj_list = document.getElementById('lmj_stats_list');
  lmj_summary.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_payload = await lmj_api('/api/profile/data?key=stats_recent');
    const lmj_d = lmj_payload.data;
    lmj_summary.innerHTML = `
      <div class="lmj_assets_sec_head">
        <strong>最近战绩</strong>
        <span class="lmj_count">${lmj_d.summary}</span>
        <span class="lmj_all_btn">场均 KDA ${lmj_d.kda}</span>
      </div>
    `;
    lmj_list.innerHTML = `<div class="lmj_assets_sec"><ul class="lmj_assets_rows">
      ${lmj_d.matches.map((lmj_m) => `
        <li>
          <b style="color:${lmj_m.result === '胜' ? 'var(--lmj-accent)' : (lmj_m.result === '负' ? '#ff8a84' : 'var(--lmj-gold)')};">${lmj_m.result}</b>
          <span style="margin-left:10px;">${lmj_m.mode}</span>
          <span style="margin-left:auto;">${lmj_m.kda === '-' ? '' : 'KDA ' + lmj_m.kda}&nbsp;&nbsp;${lmj_m.time}</span>
        </li>
      `).join('')}
    </ul></div>`;
  } catch (lmj_error) {
    lmj_list.innerHTML = '<div class="lmj_error_tip">战绩加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：战绩页入口初始化
function lmj_initStatsPage() {
  lmj_renderRolebar();
  lmj_renderProfileTabs('stats');
  lmj_renderTabbar('profile');
  lmj_loadStats();
}

document.addEventListener('DOMContentLoaded', lmj_initStatsPage);
