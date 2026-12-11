/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：我的页（能力）逻辑 — 模式切换 / 位置切换 / 七维雷达图 / 常用英雄胜率环
*/

const lmj_radarLabels = ['击杀', '生存', '助攻', '物理', '魔法', '防御', '金钱'];

// 函数功能：渲染模式 chips 与位置导航
function lmj_renderAbilityNav() {
  document.getElementById('lmj_mode_chips').innerHTML = ['匹配', '单双排', '灵活组排', '大乱斗', '海克斯乱斗']
    .map((lmj_m, lmj_i) => `<a class="lmj_chip ${lmj_i === 0 ? 'is_active' : ''}" href="javascript:;">${lmj_m}</a>`).join('');
  document.getElementById('lmj_mode_chips').addEventListener('click', (lmj_e) => {
    const lmj_chip = lmj_e.target.closest('.lmj_chip');
    if (!lmj_chip) {
      return;
    }
    document.querySelectorAll('#lmj_mode_chips .lmj_chip').forEach((lmj_c) => lmj_c.classList.remove('is_active'));
    lmj_chip.classList.add('is_active');
    lmj_loadAbility(lmj_chip.textContent);
  });
  document.getElementById('lmj_pos_nav').innerHTML = ['上路', '打野', '中单', '射手', '辅助']
    .map((lmj_p, lmj_i) => `<button data-pos="${lmj_p}" class="${lmj_i === 0 ? 'is_active' : ''}">${lmj_p}</button>`).join('');
  document.getElementById('lmj_pos_nav').addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('button[data-pos]');
    if (!lmj_btn) {
      return;
    }
    document.querySelectorAll('#lmj_pos_nav button').forEach((lmj_b) => lmj_b.classList.remove('is_active'));
    lmj_btn.classList.add('is_active');
    lmj_loadAbilityByPos(lmj_btn.dataset.pos);
  });
}

// 函数功能：按位置加载能力数据
async function lmj_loadAbilityByPos(lmj_pos) {
  const lmj_keyMap = { '上路': 'ability_top', '打野': 'ability_jungle', '中单': 'ability_mid', '射手': 'ability_adc', '辅助': 'ability_support' };
  try {
    const lmj_payload = await lmj_api('/api/profile/data?key=' + lmj_keyMap[lmj_pos]);
    lmj_drawRadar(lmj_payload.data.radar, lmj_payload.data.server);
    lmj_renderHeroRings(lmj_payload.data.heroes);
  } catch (lmj_error) {
    lmj_toast('能力数据加载失败：' + lmj_error.message);
  }
}

// 函数功能：模式切换时重新按当前位置加载
function lmj_loadAbility(lmj_mode) {
  const lmj_active = document.querySelector('#lmj_pos_nav button.is_active');
  if (lmj_active) {
    lmj_loadAbilityByPos(lmj_active.dataset.pos);
  }
}

// 函数功能：绘制七维雷达图（我的红色多边形 + 全服灰白多边形，带动画过渡）
function lmj_drawRadar(lmj_mine, lmj_server) {
  const lmj_canvas = document.getElementById('lmj_radar');
  const lmj_ctx = lmj_canvas.getContext('2d');
  const lmj_cx = 180;
  const lmj_cy = 172;
  const lmj_radius = 118;
  const lmj_count = lmj_radarLabels.length;

  // 函数功能：计算第 i 维坐标点
  function lmj_point(lmj_i, lmj_r) {
    const lmj_angle = -Math.PI / 2 + (lmj_i * 2 * Math.PI / lmj_count);
    return [lmj_cx + Math.cos(lmj_angle) * lmj_r, lmj_cy + Math.sin(lmj_angle) * lmj_r];
  }

  let lmj_progress = 0;
  lmj_ctx.clearRect(0, 0, 360, 340);

  // 函数功能：逐帧动画绘制雷达网格与两个多边形
  function lmj_render() {
    lmj_progress = Math.min(1, lmj_progress + 0.08);
    lmj_ctx.clearRect(0, 0, 360, 340);

    for (let lmj_ring = 1; lmj_ring <= 4; lmj_ring++) {
      lmj_ctx.beginPath();
      for (let lmj_i = 0; lmj_i <= lmj_count; lmj_i++) {
        const lmj_p = lmj_point(lmj_i % lmj_count, lmj_radius * lmj_ring / 4);
        if (lmj_i === 0) {
          lmj_ctx.moveTo(lmj_p[0], lmj_p[1]);
        } else {
          lmj_ctx.lineTo(lmj_p[0], lmj_p[1]);
        }
      }
      lmj_ctx.strokeStyle = 'rgba(120,140,155,.25)';
      lmj_ctx.lineWidth = 1;
      lmj_ctx.stroke();
    }

    for (let lmj_i = 0; lmj_i < lmj_count; lmj_i++) {
      const lmj_p = lmj_point(lmj_i, lmj_radius);
      lmj_ctx.beginPath();
      lmj_ctx.moveTo(lmj_cx, lmj_cy);
      lmj_ctx.lineTo(lmj_p[0], lmj_p[1]);
      lmj_ctx.strokeStyle = 'rgba(120,140,155,.22)';
      lmj_ctx.stroke();
      const lmj_label = lmj_point(lmj_i, lmj_radius + 20);
      lmj_ctx.fillStyle = '#8b939b';
      lmj_ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      lmj_ctx.textAlign = 'center';
      lmj_ctx.textBaseline = 'middle';
      lmj_ctx.fillText(lmj_radarLabels[lmj_i], lmj_label[0], lmj_label[1]);
    }

    // 函数功能：绘制单个能力多边形
    function lmj_poly(lmj_values, lmj_color, lmj_fill) {
      lmj_ctx.beginPath();
      lmj_values.forEach((lmj_v, lmj_i) => {
        const lmj_p = lmj_point(lmj_i, lmj_radius * (lmj_v / 100) * lmj_progress);
        if (lmj_i === 0) {
          lmj_ctx.moveTo(lmj_p[0], lmj_p[1]);
        } else {
          lmj_ctx.lineTo(lmj_p[0], lmj_p[1]);
        }
      });
      lmj_ctx.closePath();
      lmj_ctx.fillStyle = lmj_fill;
      lmj_ctx.fill();
      lmj_ctx.strokeStyle = lmj_color;
      lmj_ctx.lineWidth = 1.6;
      lmj_ctx.stroke();
    }

    lmj_poly(Object.values(lmj_server), 'rgba(201,212,221,.85)', 'rgba(201,212,221,.10)');
    lmj_poly(Object.values(lmj_mine), 'rgba(255,81,72,.95)', 'rgba(255,81,72,.18)');
    if (lmj_progress < 1) {
      requestAnimationFrame(lmj_render);
    }
  }

  lmj_render();
}

// 函数功能：渲染常用英雄圆形头像与青色胜率进度环（Canvas）
function lmj_renderHeroRings(lmj_heroes) {
  const lmj_box = document.getElementById('lmj_hero_rings');
  lmj_box.innerHTML = lmj_heroes.map((lmj_h) => `
    <div class="lmj_hero_ring">
      <div class="lmj_ring_wrap">
        <canvas width="104" height="104"></canvas>
        <img src="${lmj_h.image}" alt="${lmj_h.name}">
      </div>
      <p>${lmj_h.win}%胜 ${lmj_h.games}场</p>
      <p style="color:var(--lmj-text-3);">${lmj_h.name}</p>
    </div>
  `).join('');
  lmj_box.querySelectorAll('.lmj_hero_ring').forEach((lmj_node, lmj_i) => {
    const lmj_canvas = lmj_node.querySelector('canvas');
    const lmj_ctx = lmj_canvas.getContext('2d');
    const lmj_c = 52;
    const lmj_r = 46;
    const lmj_rate = lmj_heroes[lmj_i].win / 100;

    // 函数功能：绘制单个英雄的胜率圆环并做增长动画
    function lmj_draw(lmj_ratio) {
      lmj_ctx.clearRect(0, 0, 104, 104);
      lmj_ctx.beginPath();
      lmj_ctx.arc(lmj_c, lmj_c, lmj_r, 0, Math.PI * 2);
      lmj_ctx.strokeStyle = '#2a323a';
      lmj_ctx.lineWidth = 6;
      lmj_ctx.stroke();
      lmj_ctx.beginPath();
      lmj_ctx.arc(lmj_c, lmj_c, lmj_r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lmj_ratio);
      lmj_ctx.strokeStyle = '#2ee6c8';
      lmj_ctx.lineCap = 'round';
      lmj_ctx.stroke();
    }
    let lmj_t = 0;
    // 函数功能：胜率环动画帧循环
    (function lmj_animate() {
      lmj_t += 0.06;
      if (lmj_t >= 1) {
        lmj_draw(lmj_rate);
        return;
      }
      lmj_draw(lmj_rate * (1 - Math.pow(1 - lmj_t, 2)));
      requestAnimationFrame(lmj_animate);
    })();
  });
  lmj_bindImageFallback(lmj_box);
}

// 函数功能：能力页入口初始化
function lmj_initAbilityPage() {
  lmj_renderRolebar();
  lmj_renderProfileTabs('ability');
  lmj_renderTabbar('profile');
  lmj_renderAbilityNav();
  lmj_loadAbilityByPos('上路');
}

document.addEventListener('DOMContentLoaded', lmj_initAbilityPage);
