/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本 - canvas 粒子连线背景动画、鼠标视差与后端服务状态检测
 */

(function () {
  'use strict';

  var wy_canvas = document.getElementById('wy_bg_canvas');
  var wy_ctx = wy_canvas.getContext('2d');
  var wy_particles = [];
  var wy_width = 0;
  var wy_height = 0;
  var wy_dpr = 1;
  var wy_raf_id = 0;
  var wy_mouse = { x: -9999, y: -9999 };
  var wy_reduced_motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 初始化画布尺寸（适配高分屏）
  function wy_resizeCanvas() {
    wy_dpr = Math.min(window.devicePixelRatio || 1, 2);
    wy_width = window.innerWidth;
    wy_height = window.innerHeight;
    wy_canvas.width = wy_width * wy_dpr;
    wy_canvas.height = wy_height * wy_dpr;
    wy_ctx.setTransform(wy_dpr, 0, 0, wy_dpr, 0, 0);
    wy_createParticles();
  }

  // 根据屏幕面积生成粒子
  function wy_createParticles() {
    var wy_count = Math.min(110, Math.round((wy_width * wy_height) / 16000));
    wy_particles = [];

    for (var wy_i = 0; wy_i < wy_count; wy_i++) {
      wy_particles.push({
        x: Math.random() * wy_width,
        y: Math.random() * wy_height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.7,
        alpha: Math.random() * 0.45 + 0.25,
        gold: Math.random() > 0.55
      });
    }
  }

  // 绘制一帧
  function wy_draw() {
    wy_ctx.clearRect(0, 0, wy_width, wy_height);

    // 粒子之间的连线
    for (var wy_i = 0; wy_i < wy_particles.length; wy_i++) {
      var wy_p = wy_particles[wy_i];

      for (var wy_j = wy_i + 1; wy_j < wy_particles.length; wy_j++) {
        var wy_q = wy_particles[wy_j];
        var wy_dx = wy_p.x - wy_q.x;
        var wy_dy = wy_p.y - wy_q.y;
        var wy_dist = Math.sqrt(wy_dx * wy_dx + wy_dy * wy_dy);

        if (wy_dist < 132) {
          wy_ctx.beginPath();
          wy_ctx.strokeStyle = 'rgba(216, 176, 106, ' + (0.14 * (1 - wy_dist / 132)) + ')';
          wy_ctx.lineWidth = 0.8;
          wy_ctx.moveTo(wy_p.x, wy_p.y);
          wy_ctx.lineTo(wy_q.x, wy_q.y);
          wy_ctx.stroke();
        }
      }
    }

    // 粒子本体
    for (var wy_k = 0; wy_k < wy_particles.length; wy_k++) {
      var wy_pt = wy_particles[wy_k];

      // 鼠标轻微排斥，增强互动感
      var wy_mdx = wy_pt.x - wy_mouse.x;
      var wy_mdy = wy_pt.y - wy_mouse.y;
      var wy_mdist = Math.sqrt(wy_mdx * wy_mdx + wy_mdy * wy_mdy);

      if (wy_mdist < 110 && wy_mdist > 0.01) {
        var wy_force = (110 - wy_mdist) / 110 * 0.55;
        wy_pt.x += (wy_mdx / wy_mdist) * wy_force;
        wy_pt.y += (wy_mdy / wy_mdist) * wy_force;
      }

      // 常态漂移
      wy_pt.x += wy_pt.vx;
      wy_pt.y += wy_pt.vy;

      // 边界回绕
      if (wy_pt.x < -20) wy_pt.x = wy_width + 20;
      if (wy_pt.x > wy_width + 20) wy_pt.x = -20;
      if (wy_pt.y < -20) wy_pt.y = wy_height + 20;
      if (wy_pt.y > wy_height + 20) wy_pt.y = -20;

      wy_ctx.beginPath();
      wy_ctx.arc(wy_pt.x, wy_pt.y, wy_pt.r, 0, Math.PI * 2);
      wy_ctx.fillStyle = wy_pt.gold
        ? 'rgba(216, 176, 106, ' + wy_pt.alpha + ')'
        : 'rgba(190, 205, 235, ' + (wy_pt.alpha * 0.9) + ')';
      wy_ctx.fill();
    }

    wy_raf_id = window.requestAnimationFrame(wy_draw);
  }

  // 启动动画
  function wy_initBackground() {
    wy_resizeCanvas();

    window.addEventListener('resize', function () {
      window.cancelAnimationFrame(wy_raf_id);
      wy_resizeCanvas();
      if (!wy_reduced_motion) wy_raf_id = window.requestAnimationFrame(wy_draw);
    });

    window.addEventListener('mousemove', function (wy_event) {
      wy_mouse.x = wy_event.clientX;
      wy_mouse.y = wy_event.clientY;
    });

    window.addEventListener('mouseleave', function () {
      wy_mouse.x = -9999;
      wy_mouse.y = -9999;
    });

    if (!wy_reduced_motion) {
      wy_raf_id = window.requestAnimationFrame(wy_draw);
    } else {
      wy_draw();
      window.cancelAnimationFrame(wy_raf_id);
    }
  }

  // 检测后端服务状态，并将结果输出到控制台
  function wy_checkServer() {
    var wy_dot = document.getElementById('wy_status_dot');
    var wy_text = document.getElementById('wy_status_text');

    fetch('/api/health')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 后端服务状态：', wy_data);

        if (wy_data && wy_data.code === 0) {
          wy_dot.classList.add('wy_status__dot--ok');
          wy_text.textContent = '后端服务运行中 · 数据库 ' + (wy_data.data.db === 'ok' ? '已连接' : '未连接');
        } else {
          throw new Error(wy_data && wy_data.msg ? wy_data.msg : '返回数据异常');
        }
      })
      .catch(function (wy_err) {
        console.error('[wy] 后端服务检测失败：', wy_err);
        wy_dot.classList.add('wy_status__dot--error');
        wy_text.textContent = '后端服务未启动（请运行 backend 服务）';
      });
  }

  wy_initBackground();
  wy_checkServer();
})();
