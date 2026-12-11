/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：消息页逻辑 — 功能入口与消息列表渲染
*/

// 函数功能：渲染消息页四个功能入口（自定义 iconfont 图标）
function lmj_renderMsgNav() {
  const lmj_items = [
    { icon: '&#xe609;', label: '赞和收藏' },
    { icon: '&#xe607;', label: '评论和@' },
    { icon: '&#xe606;', label: '大厅广场' },
    { icon: '&#xe603;', label: '好友申请' }
  ];
  document.getElementById('lmj_msg_nav').innerHTML = lmj_items.map((lmj_i) => `
    <a href="javascript:;" data-label="${lmj_i.label}">
      <span class="lmj_es_icon lmj_icon">${lmj_i.icon}</span>
      <span>${lmj_i.label}</span>
    </a>
  `).join('');
  document.getElementById('lmj_msg_nav').addEventListener('click', (lmj_e) => {
    const lmj_a = lmj_e.target.closest('a');
    if (lmj_a) {
      lmj_toast(lmj_a.dataset.label + ' 功能演示入口');
    }
  });
}

// 函数功能：加载并渲染消息列表（含角标、AI 标记）
async function lmj_renderMessages() {
  const lmj_box = document.getElementById('lmj_msg_list');
  lmj_box.innerHTML = '<p class="lmj_loading">加载中</p>';
  try {
    const lmj_list = await lmj_api('/api/messages/list');
    lmj_box.innerHTML = lmj_list.map((lmj_m) => `
      <div class="lmj_msg_row" data-id="${lmj_m.id}">
        ${lmj_m.name === '系统消息'
          ? '<span class="lmj_msg_avatar is_gold lmj_icon">&#xe604;</span>'
          : `<img class="lmj_msg_avatar ${lmj_m.isAi ? 'is_ai' : ''}" src="${lmj_m.avatar}" alt="${lmj_m.name}">`}
        <div class="lmj_msg_main">
          <div class="lmj_msg_name">${lmj_m.name}</div>
          <p class="lmj_msg_preview">${lmj_m.preview}</p>
        </div>
        <div class="lmj_msg_side">
          <p class="lmj_msg_time">${lmj_m.timeText}</p>
          ${lmj_m.badge > 0 ? `<b class="lmj_msg_badge">${lmj_m.badge}</b>` : ''}
        </div>
      </div>
    `).join('');
    lmj_box.addEventListener('click', (lmj_e) => {
      const lmj_row = lmj_e.target.closest('.lmj_msg_row');
      if (lmj_row) {
        lmj_toast('打开与「' + lmj_row.querySelector('.lmj_msg_name').textContent + '」的对话');
      }
    });
  } catch (lmj_error) {
    lmj_box.innerHTML = '<div class="lmj_error_tip">消息加载失败：' + lmj_error.message + '</div>';
  }
}

// 函数功能：消息页入口初始化
function lmj_initMessagePage() {
  lmj_renderFriendTopbar('message');
  lmj_renderTabbar('friends');
  lmj_renderMsgNav();
  lmj_renderMessages();
}

document.addEventListener('DOMContentLoaded', lmj_initMessagePage);
