/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：DeepSeek-V4.1-Flash
  功能名称：登录页逻辑 — 用户/管理员双入口、验证码刷新、表单校验与会话保持
*/

let lmj_captchaId = '';
let lmj_login_role = 'user';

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

// 函数功能：切换用户登录与管理员登录两种身份入口
function lmj_switchRole(lmj_role) {
  lmj_login_role = lmj_role === 'admin' ? 'admin' : 'user';
  document.querySelectorAll('#lmj_login_roles .lmj_auth_role').forEach((lmj_btn) => {
    lmj_btn.classList.toggle('is_active', lmj_btn.dataset.role === lmj_login_role);
  });
  document.getElementById('lmj_login_title').textContent = lmj_login_role === 'admin' ? '数据后台' : '欢迎回来';
  document.getElementById('lmj_login_sub').textContent = lmj_login_role === 'admin'
    ? '管理员登录，进入数据后台管理中心'
    : '登录掌上英雄联盟，开启峡谷之旅';
  document.getElementById('lmj_login_switch').style.display = lmj_login_role === 'admin' ? 'none' : 'block';
  document.getElementById('lmj_login_submit').textContent = lmj_login_role === 'admin' ? '进入后台' : '登 录';
  document.getElementById('lmj_login_error').textContent = '';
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

// 函数功能：按登录身份校验角色并在成功后跳转到对应系统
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
    const lmj_isAdmin = lmj_result.user.role === 'admin';
    if (lmj_login_role === 'admin' && !lmj_isAdmin) {
      lmj_errorNode.textContent = '该账号不是管理员，请切换到「用户登录」入口';
      document.getElementById('lmj_login_captcha').value = '';
      lmj_refreshCaptcha();
      return;
    }
    if (lmj_login_role === 'user' && lmj_isAdmin) {
      lmj_errorNode.textContent = '管理员账号请使用「管理员登录」入口';
      document.getElementById('lmj_login_captcha').value = '';
      lmj_refreshCaptcha();
      return;
    }
    localStorage.setItem('lmj_token', lmj_result.token);
    localStorage.setItem('lmj_user', JSON.stringify(lmj_result.user));
    lmj_toast(lmj_isAdmin ? '管理员登录成功，正在进入后台' : '欢迎回来，' + lmj_result.user.username);
    setTimeout(() => {
      location.href = lmj_isAdmin ? 'admin.html' : 'index.html';
    }, 900);
  } catch (lmj_error) {
    const lmj_offline = lmj_error instanceof TypeError || /fetch|network|load failed/i.test(lmj_error.message || '');
    lmj_errorNode.textContent = lmj_offline
      ? '登录接口不可用：线上为静态预览，请在本地启动 backend（npm start）后访问 http://127.0.0.1:8401/login.html'
      : lmj_error.message;
    document.getElementById('lmj_login_captcha').value = '';
    lmj_refreshCaptcha();
  } finally {
    lmj_btn.disabled = false;
    lmj_btn.textContent = lmj_login_role === 'admin' ? '进入后台' : '登 录';
  }
}

// 函数功能：登录页入口初始化，按地址参数决定默认身份
function lmj_initLoginPage() {
  const lmj_roleParam = lmj_query('role');
  lmj_switchRole(lmj_roleParam === 'admin' ? 'admin' : 'user');
  document.querySelectorAll('#lmj_login_roles .lmj_auth_role').forEach((lmj_btn) => {
    lmj_btn.addEventListener('click', () => lmj_switchRole(lmj_btn.dataset.role));
  });
  document.getElementById('lmj_login_form').addEventListener('submit', lmj_submitLogin);
  lmj_refreshCaptcha();
}

document.addEventListener('DOMContentLoaded', lmj_initLoginPage);
