/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：搭子页逻辑 — 选项单选 / 授权勾选 / 按钮激活与提交申请
*/

let lmj_mateSelected = '';
let lmj_mateAgreed = false;

// 函数功能：渲染搭子页顶部横幅与当前角色条
function lmj_renderMateHead() {
  document.getElementById('lmj_mate_banner').innerHTML = `
    <section class="lmj_mate_banner">
      <span class="lmj_mate_close lmj_icon">&#xe60b;</span>
      <h2>一键组队 精准匹配</h2>
      <p>找到与你最合拍的游戏搭子</p>
      <span class="lmj_watermark">League of Legends</span>
    </section>
  `;
  document.getElementById('lmj_mate_role').innerHTML = `
    <div class="lmj_mate_role">
      <img src="images/lmj_avatar_me.jpg" alt="头像">
      <span>德玛西亚 网通 <strong>HANBOGEBOKI#74716</strong></span>
      <i class="lmj_icon">&#xe601;</i>
    </div>
  `;
}

// 函数功能：渲染三个搭子选项按钮并绑定单选交互
function lmj_renderMateOptions() {
  const lmj_options = ['大神，带我上分！', '实力匹配，共同进退！', '声音好听，高颜值！'];
  const lmj_box = document.getElementById('lmj_mate_options');
  lmj_box.innerHTML = lmj_options.map((lmj_o, lmj_i) => `
    <button class="lmj_mate_option" data-option="${lmj_o}" style="animation-delay:${lmj_i * 0.08}s;">${lmj_o}</button>
  `).join('');
  lmj_box.addEventListener('click', (lmj_e) => {
    const lmj_btn = lmj_e.target.closest('.lmj_mate_option');
    if (!lmj_btn) {
      return;
    }
    document.querySelectorAll('.lmj_mate_option').forEach((lmj_b) => lmj_b.classList.remove('is_active'));
    lmj_btn.classList.add('is_active');
    lmj_mateSelected = lmj_btn.dataset.option;
    lmj_refreshSubmitState();
  });
}

// 函数功能：根据选项与授权状态刷新提交按钮可用性
function lmj_refreshSubmitState() {
  const lmj_btn = document.getElementById('lmj_mate_submit');
  lmj_btn.disabled = !(lmj_mateSelected && lmj_mateAgreed);
  lmj_btn.textContent = lmj_mateSelected && lmj_mateAgreed
    ? '请查收你的专属游戏搭子'
    : (lmj_mateSelected ? '请先勾选授权' : '请查收你的专属游戏搭子');
}

// 函数功能：绑定授权勾选与提交申请逻辑（调用后端接口）
function lmj_bindMateActions() {
  const lmj_agree = document.getElementById('lmj_mate_agree');
  lmj_agree.addEventListener('click', () => {
    lmj_mateAgreed = !lmj_mateAgreed;
    lmj_agree.classList.toggle('is_agreed', lmj_mateAgreed);
    lmj_refreshSubmitState();
  });

  document.getElementById('lmj_mate_submit').addEventListener('click', async () => {
    if (!lmj_mateSelected || !lmj_mateAgreed) {
      return;
    }
    const lmj_user = lmj_getUser();
    const lmj_username = lmj_user ? lmj_user.username : 'HANBOGEBOKI';
    const lmj_btn = document.getElementById('lmj_mate_submit');
    lmj_btn.disabled = true;
    lmj_btn.textContent = '正在匹配中…';
    try {
      const lmj_result = await lmj_api('/api/mates/apply', {
        method: 'POST',
        body: JSON.stringify({ username: lmj_username, option: lmj_mateSelected, agreed: true })
      });
      const lmj_box = document.getElementById('lmj_mate_result');
      lmj_box.classList.add('is_show');
      lmj_box.textContent = `已收到「${lmj_mateSelected}」申请（第 ${lmj_result.total} 位排队），为你推荐搭子：峡谷之巅追梦人#51888 · 钻石IV · 声音好听`;
      lmj_btn.disabled = false;
      lmj_refreshSubmitState();
    } catch (lmj_error) {
      lmj_toast('提交失败：' + lmj_error.message);
      lmj_btn.disabled = false;
      lmj_refreshSubmitState();
    }
  });
}

// 函数功能：搭子页入口初始化
function lmj_initMatePage() {
  lmj_renderFriendTopbar('mate');
  lmj_renderTabbar('friends');
  lmj_renderMateHead();
  lmj_renderMateOptions();
  lmj_bindMateActions();
}

document.addEventListener('DOMContentLoaded', lmj_initMatePage);
