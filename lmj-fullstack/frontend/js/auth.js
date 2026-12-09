/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：登录注册共用验证码、前端校验和会话保存逻辑
*/
'use strict';

var lmj_authState = { captchaId: '' };

// 函数功能：获取一次性 SVG 图形验证码并绑定新验证码 id
async function lmj_loadCaptcha() {
  var lmj_target = lmj_byId('lmj_captchaImage');
  if (!lmj_target) return;
  lmj_target.textContent = '加载中';
  var lmj_response = await lmj_request('/api/user/captcha');
  if (lmj_response.code === 0) {
    lmj_authState.captchaId = lmj_response.data.id;
    lmj_target.innerHTML = lmj_response.data.svg;
    lmj_byId('lmj_captcha').value = '';
  } else {
    lmj_target.textContent = '点击重试';
    lmj_toast(lmj_response.msg, 'error');
  }
}

// 函数功能：设置指定字段旁的即时校验错误
function lmj_setAuthError(lmj_field, lmj_message) {
  var lmj_target = lmj_byId(lmj_field + 'Error');
  if (lmj_target) lmj_target.textContent = lmj_message || '';
}

// 函数功能：清除登录注册表单的全部旧错误
function lmj_clearAuthErrors() {
  document.querySelectorAll('.lmj_field_error').forEach(function (lmj_item) { lmj_item.textContent = ''; });
}

// 函数功能：验证登录表单并返回是否允许提交
function lmj_validateLogin() {
  lmj_clearAuthErrors();
  var lmj_valid = true;
  if (!lmj_byId('lmj_username').value.trim()) { lmj_setAuthError('lmj_username', '请输入用户名'); lmj_valid = false; }
  if (!lmj_byId('lmj_password').value) { lmj_setAuthError('lmj_password', '请输入密码'); lmj_valid = false; }
  if (!/^[A-Za-z0-9]{4}$/.test(lmj_byId('lmj_captcha').value.trim())) { lmj_setAuthError('lmj_captcha', '请输入图片中的 4 位验证码'); lmj_valid = false; }
  return lmj_valid;
}

// 函数功能：验证注册用户名、邮箱、密码一致性和验证码
function lmj_validateRegister() {
  lmj_clearAuthErrors();
  var lmj_valid = true;
  var lmj_username = lmj_byId('lmj_username').value.trim();
  var lmj_email = lmj_byId('lmj_email').value.trim();
  var lmj_password = lmj_byId('lmj_password').value;
  if (!/^[A-Za-z][A-Za-z0-9_]{3,15}$/.test(lmj_username)) { lmj_setAuthError('lmj_username', '需字母开头，4–16 位字母、数字或下划线'); lmj_valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lmj_email)) { lmj_setAuthError('lmj_email', '请输入有效邮箱地址'); lmj_valid = false; }
  if (lmj_password.length < 6 || lmj_password.length > 20) { lmj_setAuthError('lmj_password', '密码长度需为 6–20 位'); lmj_valid = false; }
  if (lmj_byId('lmj_confirmPassword').value !== lmj_password) { lmj_setAuthError('lmj_confirmPassword', '两次输入的密码不一致'); lmj_valid = false; }
  if (!/^[A-Za-z0-9]{4}$/.test(lmj_byId('lmj_captcha').value.trim())) { lmj_setAuthError('lmj_captcha', '请输入图片中的 4 位验证码'); lmj_valid = false; }
  return lmj_valid;
}

// 函数功能：登录成功后保存会话并执行安全的页面回跳
function lmj_finishAuth(lmj_response) {
  lmj_saveSession(lmj_response.data.token, lmj_response.data.user);
  var lmj_redirect = lmj_query('redirect');
  if (!/^[a-z-]+\.html(?:\?.*)?$/.test(lmj_redirect)) lmj_redirect = lmj_response.data.user.role === 'admin' ? 'admin.html' : 'profile.html';
  location.href = lmj_redirect;
}

// 函数功能：提交登录表单并处理验证码刷新和失败提示
async function lmj_submitLogin(lmj_event) {
  lmj_event.preventDefault();
  if (!lmj_validateLogin()) return;
  var lmj_button = lmj_byId('lmj_loginSubmit');
  lmj_button.disabled = true;
  lmj_button.textContent = '正在验证账号…';
  var lmj_response = await lmj_request('/api/user/login', { method: 'POST', body: { username: lmj_byId('lmj_username').value.trim(), password: lmj_byId('lmj_password').value, captchaId: lmj_authState.captchaId, captchaCode: lmj_byId('lmj_captcha').value.trim() } });
  if (lmj_response.code === 0) {
    lmj_toast('登录成功，正在进入站点');
    setTimeout(function () { lmj_finishAuth(lmj_response); }, 350);
  } else {
    lmj_toast(lmj_response.msg, 'error');
    lmj_loadCaptcha();
  }
  lmj_button.disabled = false;
  lmj_button.textContent = '登录并进入站点';
}

// 函数功能：提交注册表单并在成功后自动建立登录会话
async function lmj_submitRegister(lmj_event) {
  lmj_event.preventDefault();
  if (!lmj_validateRegister()) return;
  var lmj_button = lmj_byId('lmj_registerSubmit');
  lmj_button.disabled = true;
  lmj_button.textContent = '正在创建账号…';
  var lmj_response = await lmj_request('/api/user/register', { method: 'POST', body: { username: lmj_byId('lmj_username').value.trim(), email: lmj_byId('lmj_email').value.trim(), password: lmj_byId('lmj_password').value, captchaId: lmj_authState.captchaId, captchaCode: lmj_byId('lmj_captcha').value.trim() } });
  if (lmj_response.code === 0) {
    lmj_toast('注册成功，已为你登录');
    setTimeout(function () { lmj_finishAuth(lmj_response); }, 350);
  } else {
    lmj_toast(lmj_response.msg, 'error');
    lmj_loadCaptcha();
  }
  lmj_button.disabled = false;
  lmj_button.textContent = '注册并登录';
}

// 函数功能：根据当前页面初始化登录或注册逻辑
function lmj_initAuthPage() {
  lmj_loadCaptcha();
  lmj_byId('lmj_captchaImage').addEventListener('click', lmj_loadCaptcha);
  var lmj_login = lmj_byId('lmj_loginForm');
  var lmj_register = lmj_byId('lmj_registerForm');
  if (lmj_login) lmj_login.addEventListener('submit', lmj_submitLogin);
  if (lmj_register) lmj_register.addEventListener('submit', lmj_submitRegister);
}

document.addEventListener('DOMContentLoaded', lmj_initAuthPage);
