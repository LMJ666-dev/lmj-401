/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：好友页逻辑 — 排行横幅 / 订阅行 / 好友列表与订阅交互
*/

// 函数功能：渲染好友页顶部 chips 与角色切换
function lmj_renderFriendChips() {
  document.getElementById('lmj_friend_chips').innerHTML = `
    <a class="lmj_chip is_active" href="javascript:;">游戏好友</a>
    <a class="lmj_chip" href="javascript:;">社区好友</a>
    <span style="margin-left:auto;font-size:.68rem;color:var(--lmj-text-3);flex-shrink:0;">德玛西亚 网通 | HANBOGEBOKI#74716 <i class="lmj_icon" style="font-size:.7rem;">&#xe601;</i></span>
  `;
}

// 函数功能：渲染好友排行榜横幅（青色渐变 + 头像组）
function lmj_renderFriendBanner() {
  document.getElementById('lmj_friend_banner').innerHTML = `
    <section class="lmj_friend_banner">
      <img class="lmj_fb_logo" src="images/logo.png" alt="LOL">
      <div>
        <strong>好友排行榜</strong>
        <p>看看谁是你们好友中的峡谷之王</p>
      </div>
      <div class="lmj_fb_avatars">
        <img src="images/commenter-1.jpg" alt="好友">
        <img src="images/commenter-2.jpg" alt="好友">
        <img src="images/commenter-3.jpg" alt="好友">
      </div>
      <i class="lmj_icon" style="color:rgba(255,255,255,.6);font-size:.8rem;">&#xe608;</i>
    </section>
  `;
}

// 函数功能：渲染订阅好友行
function lmj_renderSubRow() {
  document.getElementById('lmj_sub_row').innerHTML = `
    <div class="lmj_sub_row">
      <i class="lmj_icon">&#xe604;</i>
      <div>
        <strong>订阅好友 0/0</strong>
        <p>订阅好友上线提醒，组队开黑不再错过。</p>
      </div>
    </div>
  `;
}

// 函数功能：加载并渲染好友列表（支持订阅按钮交互）
async function lmj_renderFriends() {
  document.getElementById('lmj_friend_group').innerHTML = `
    <div class="lmj_friend_group">
      <i class="lmj_icon" style="font-size:.8rem;">&#xe601;</i>
      <strong>我的好友</strong>
      <span id="lmj_friend_count">…</span>
    </div>
  `;
  const lmj_box = document.getElementById('lmj_friend_list');
  lmj_box.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_list = await lmj_api('/api/friends/list');
    document.getElementById('lmj_friend_count').textContent = lmj_list.length + '/' + lmj_list.length;
    lmj_box.innerHTML = lmj_list.map((lmj_f) => `
      <div class="lmj_friend_row" data-id="${lmj_f.id}">
        <img src="${lmj_f.avatar}" alt="${lmj_f.name}">
        <div class="lmj_friend_main">
          <p class="lmj_friend_name">${lmj_f.name}</p>
          <p class="lmj_friend_sub">
            <span class="lmj_f_tier">${lmj_f.tier}</span>
            <span>Lv${lmj_f.level}</span>
            <span class="${lmj_f.statusColor === 'online' ? 'lmj_f_online' : ''}">${lmj_f.statusText} · ${lmj_f.subText}</span>
            ${lmj_f.teamTag ? `<span class="lmj_f_team">${lmj_f.teamTag}</span>` : ''}
          </p>
        </div>
        <button class="lmj_sub_btn">订阅</button>
      </div>
    `).join('');
    lmj_box.addEventListener('click', (lmj_e) => {
      const lmj_btn = lmj_e.target.closest('.lmj_sub_btn');
      if (lmj_btn) {
        const lmj_done = lmj_btn.classList.toggle('is_done');
        lmj_btn.textContent = lmj_done ? '已订阅' : '订阅';
        lmj_toast(lmj_done ? '订阅成功，好友上线将提醒你' : '已取消订阅');
        return;
      }
      const lmj_row = lmj_e.target.closest('.lmj_friend_row');
      if (lmj_row) {
        lmj_toast('查看好友「' + lmj_row.querySelector('.lmj_friend_name').textContent + '」资料');
      }
    });
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">好友加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：好友页入口初始化
function lmj_initFriendsPage() {
  lmj_renderFriendTopbar('friends');
  lmj_renderTabbar('friends');
  lmj_renderFriendChips();
  lmj_renderFriendBanner();
  lmj_renderSubRow();
  lmj_renderFriends();
}

document.addEventListener('DOMContentLoaded', lmj_initFriendsPage);
