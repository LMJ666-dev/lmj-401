/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：登录页逻辑 — 验证码刷新 / 表单校验 / 登录并保持会话
*/

let lmj_captchaId = '';

// 函数功能：加载图形验证码并渲染（点击可刷新）
async function lmj_refreshCaptcha() {
  const lmj_slot = document.getElementById('lmj_captcha_slot');
  try {
    const lmj_data = await lmj_api('/api/user/captcha');
    lmj_captchaId = lmj_data.id;
    lmj_slot.innerHTML = lmj_data.svg;
    const lmj_svg = lmj_slot.querySelector('svg');
    if (lmj_svg) {
      lmj_svg.style.height = '34px';
      lmj_svg.style.borderRadius = '6px';
      lmj_svg.style.cursor = 'pointer';
      lmj_svg.addEventListener('click', lmj_refreshCaptcha);
    }
  } catch (lmj_error) {
    lmj_slot.textContent = '验证码加载失败';
  }
}

// 函数功能：本地正则校验登录表单
function lmj_validateLoginForm(lmj_username, lmj_password, lmj_captcha) {
  if (!/^[A-Za-z0-9_\u4e00-\u9fa5]{2,30}$/.test(lmj_username)) {
    return '用户名需为 2-30 位字母、数字、下划线或中文';
  }
  if (lmj_password.length < 6) {
    return '密码至少 6 位';
  }
  if (!/^[A-Za-z0-9]{4}$/.test(lmj_captcha)) {
    return '图形验证码为 4 位字母或数字';
  }
  return '';
}

// 函数功能：提交登录请求并保存 token 到 localStorage
async function lmj_submitLogin(lmj_e) {
  lmj_e.preventDefault();
  const lmj_username = document.getElementById('lmj_login_username').value.trim();
  const lmj_password = document.getElementById('lmj_login_password').value;
  const lmj_captcha = document.getElementById('lmj_login_captcha').value.trim();
  const lmj_errorNode = document.getElementById('lmj_login_error');
  lmj_errorNode.textContent = '';

  const lmj_localError = lmj_validateLoginForm(lmj_username, lmj_password, lmj_captcha);
  if (lmj_localError) {
    lmj_errorNode.textContent = lmj_localError;
    return;
  }

  const lmj_btn = document.getElementById('lmj_login_submit');
  lmj_btn.disabled = true;
  lmj_btn.textContent = '登录中…';
  try {
    const lmj_result = await lmj_api('/api/user/login', {
      method: 'POST',
      body: JSON.stringify({ username: lmj_username, password: lmj_password, captchaId: lmj_captchaId, captchaCode: lmj_captcha })
    });
    localStorage.setItem('lmj_token', lmj_result.token);
    localStorage.setItem('lmj_user', JSON.stringify(lmj_result.user));
    lmj_toast('欢迎回来，' + lmj_result.user.username);
    setTimeout(() => {
      location.href = 'profile.html';
    }, 900);
  } catch (lmj_error) {
    lmj_errorNode.textContent = lmj_error.message;
    document.getElementById('lmj_login_captcha').value = '';
    lmj_refreshCaptcha();
  } finally {
    lmj_btn.disabled = false;
    lmj_btn.textContent = '登 录';
  }
}

// 函数功能：登录页入口初始化
function lmj_initLoginPage() {
  document.getElementById('lmj_login_form').addEventListener('submit', lmj_submitLogin);
  lmj_refreshCaptcha();
}

document.addEventListener('DOMContentLoaded', lmj_initLoginPage);
