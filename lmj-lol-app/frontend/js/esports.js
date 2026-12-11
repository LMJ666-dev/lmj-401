/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：电竞页逻辑 — 赛程 / 功能导航 / 联盟小测 / 赛事热议 / 选手视频
*/

// 函数功能：渲染电竞页五个功能入口（图标使用自定义 iconfont）
function lmj_renderEsNav() {
  const lmj_items = [
    { icon: '&#xe601;', label: '全部赛程' },
    { icon: '&#xe60e;', label: '晋级图' },
    { icon: '&#xe602;', label: '赛事回放' },
    { icon: '&#xe605;', label: '赛场数据' },
    { icon: '&#xe604;', label: '购买门票' }
  ];
  document.getElementById('lmj_es_nav').innerHTML = lmj_items.map((lmj_i) => `
    <a href="javascript:;" data-label="${lmj_i.label}">
      <span class="lmj_es_icon lmj_icon">${lmj_i.icon}</span>
      <span>${lmj_i.label}</span>
    </a>
  `).join('');
  document.getElementById('lmj_es_nav').addEventListener('click', (lmj_e) => {
    const lmj_a = lmj_e.target.closest('a');
    if (lmj_a) {
      lmj_toast(lmj_a.dataset.label + ' 功能演示入口');
    }
  });
}

// 函数功能：加载赛程数据并渲染比分卡
async function lmj_renderEsMatches() {
  const lmj_box = document.getElementById('lmj_es_matches');
  try {
    const lmj_list = await lmj_api('/api/matches');
    lmj_box.innerHTML = lmj_list.slice(4, 6).map((lmj_m) => `
      <article class="lmj_match_card">
        <div class="lmj_match_head">${lmj_m.event}</div>
        <div class="lmj_match_body">
          <div class="lmj_match_team">
            <img src="${lmj_m.logoA}" alt="${lmj_m.teamA}"><span>${lmj_m.teamA}</span>
          </div>
          <div class="lmj_match_score"><span class="${lmj_m.scoreA >= lmj_m.scoreB ? 'lmj_win' : ''}">${lmj_m.scoreA}</span> : <span class="${lmj_m.scoreB > lmj_m.scoreA ? 'lmj_win' : ''}">${lmj_m.scoreB}</span></div>
          <div class="lmj_match_team">
            <img src="${lmj_m.logoB}" alt="${lmj_m.teamB}"><span>${lmj_m.teamB}</span>
          </div>
        </div>
        <div class="lmj_match_foot">
          <span class="lmj_match_status ${lmj_m.status !== '未开始' ? 'is_live' : ''}">${lmj_m.status === '未开始' ? lmj_m.timeText : lmj_m.status}</span>
        </div>
      </article>
    `).join('');
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">赛程加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：渲染联盟小测横幅与选择题卡片
async function lmj_renderQuiz() {
  const lmj_strip = document.getElementById('lmj_es_quiz_strip');
  const lmj_card = document.getElementById('lmj_es_quiz_card');
  try {
    const [lmj_banners, lmj_quizzes] = await Promise.all([
      lmj_api('/api/esports/list?type=quiz_banner'),
      lmj_api('/api/esports/list?type=quiz')
    ]);
    const lmj_banner = lmj_banners[0];
    const lmj_quiz = lmj_quizzes[0];
    if (lmj_banner) {
      lmj_strip.innerHTML = `
        <section class="lmj_quiz_strip">
          <span class="lmj_quiz_badge">电竞<br>百科</span>
          <p><strong>联盟小测：${lmj_banner.content.slice(0, 16)}</strong>${lmj_banner.content.slice(16, 64)}…</p>
        </section>
      `;
    }
    if (lmj_quiz) {
      const lmj_options = ['A. Uzi', 'B. Peanut', 'C. Clearlove', 'D. Chovy', 'E. Caps', 'F. Xiaohu', 'G. Semb', 'H. Madlife'];
      lmj_card.innerHTML = `
        <section class="lmj_quiz_card">
          <div class="lmj_hot_user">
            <img src="images/commenter-3.jpg" alt="${lmj_quiz.author}">
            <span>${lmj_quiz.author}&nbsp;&nbsp;${lmj_quiz.dateText}</span>
            <span class="lmj_feed_like" style="margin-left:auto;"><i class="lmj_icon" style="font-size:.8rem;">&#xe606;</i>${lmj_quiz.likes}</span>
          </div>
          <p class="lmj_quiz_q">${lmj_quiz.content}</p>
          <div class="lmj_quiz_foot">
            ${lmj_options.map((lmj_o) => `<button class="lmj_quiz_btn_a">${lmj_o}</button>`).join('')}
          </div>
        </section>
      `;
      lmj_card.querySelector('.lmj_quiz_foot').style.cssText = 'margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px;';
      lmj_card.querySelectorAll('.lmj_quiz_btn_a').forEach((lmj_btn) => {
        lmj_btn.style.cssText = 'padding:6px 12px;border-radius:14px;border:1px solid #2b333b;color:var(--lmj-text-2);font-size:.72rem;';
        lmj_btn.addEventListener('click', () => {
          lmj_card.querySelectorAll('.lmj_quiz_btn_a').forEach((lmj_b) => {
            lmj_b.style.borderColor = '#2b333b';
            lmj_b.style.color = 'var(--lmj-text-2)';
          });
          lmj_btn.style.borderColor = 'var(--lmj-accent)';
          lmj_btn.style.color = 'var(--lmj-accent)';
          lmj_toast('你选择了 ' + lmj_btn.textContent);
        });
      });
    }
  } catch (lmj_error) {
    lmj_strip.innerHTML = '<div class="lmj_error_tip">小测加载失败</div>';
  }
}

// 函数功能：渲染赛事热议块（含前往讨论按钮）
async function lmj_renderEsHot() {
  const lmj_box = document.getElementById('lmj_es_hot');
  try {
    const lmj_posts = await lmj_api('/api/esports/list?type=discuss');
    const lmj_p = lmj_posts[1] || lmj_posts[0];
    if (!lmj_p) {
      return;
    }
    lmj_box.innerHTML = `
      <div style="padding:12px 12px 0;">
        <section class="lmj_hot_block">
          <div class="lmj_hot_head"><i class="lmj_icon">&#xe606;</i>赛事热议</div>
          <div class="lmj_hot_post">
            <div class="lmj_hot_user">
              <img src="${lmj_p.image}" alt="${lmj_p.author}">
              <span>${lmj_p.author}&nbsp;&nbsp;${lmj_p.dateText}</span>
            </div>
            <p class="lmj_hot_text">${lmj_p.content}</p>
            <p class="lmj_hot_src">${lmj_p.title}</p>
            <div class="lmj_hot_foot">
              <span class="lmj_feed_like"><i class="lmj_icon" style="font-size:.8rem;">&#xe606;</i>${lmj_p.likes}</span>
              <button style="margin-left:auto;background:var(--lmj-accent);color:#0d1f1b;font-size:.7rem;font-weight:700;padding:4px 12px;border-radius:13px;">前往讨论</button>
            </div>
          </div>
        </section>
      </div>
    `;
    lmj_bindImageFallback(lmj_box);
  } catch (lmj_error) {
    lmj_box.innerHTML = '';
  }
}

// 函数功能：渲染选手视频双列卡片
async function lmj_renderEsVideos() {
  const lmj_box = document.getElementById('lmj_es_videos');
  try {
    const lmj_items = await lmj_api('/api/esports/list?type=video');
    lmj_box.innerHTML = lmj_items.slice(0, 2).map((lmj_v) => `
      <a class="lmj_es_video" href="detail.html?id=${lmj_v.id + 20}">
        <div class="lmj_feed_cover"><img src="${lmj_v.image}" alt="${lmj_v.title}"></div>
        <p class="lmj_es_video_title">${lmj_v.title}</p>
      </a>
    `).join('');
  } catch (lmj_error) {
    lmj_box.innerHTML = '';
  }
}

// 函数功能：电竞页入口初始化
function lmj_initEsportsPage() {
  lmj_renderTopbar('esports');
  lmj_renderTabbar('home');
  lmj_renderEsNav();
  lmj_renderEsMatches();
  lmj_renderQuiz();
  lmj_renderEsHot();
  lmj_renderEsVideos();
}

document.addEventListener('DOMContentLoaded', lmj_initEsportsPage);
