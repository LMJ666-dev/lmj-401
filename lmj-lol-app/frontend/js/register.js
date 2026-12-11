/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：注册页逻辑 — 本地正则校验 / 验证码 / 注册并自动登录
*/

let lmj_regCaptchaId = '';

// 函数功能：加载注册页图形验证码
async function lmj_refreshRegCaptcha() {
  const lmj_slot = document.getElementById('lmj_captcha_slot');
  try {
    const lmj_data = await lmj_api('/api/user/captcha');
    lmj_regCaptchaId = lmj_data.id;
    lmj_slot.innerHTML = lmj_data.svg;
    const lmj_svg = lmj_slot.querySelector('svg');
    if (lmj_svg) {
      lmj_svg.style.height = '34px';
      lmj_svg.style.borderRadius = '6px';
      lmj_svg.style.cursor = 'pointer';
      lmj_svg.addEventListener('click', lmj_refreshRegCaptcha);
    }
  } catch (lmj_error) {
    lmj_slot.textContent = '验证码加载失败';
  }
}

// 函数功能：本地校验注册表单各字段
function lmj_validateRegForm(lmj_username, lmj_email, lmj_password, lmj_password2, lmj_captcha) {
  if (!/^[A-Za-z0-9_\u4e00-\u9fa5]{2,30}$/.test(lmj_username)) {
    return '用户名需为 2-30 位字母、数字、下划线或中文';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lmj_email)) {
    return '邮箱格式不正确';
  }
  if (lmj_password.length < 6 || !/[A-Za-z]/.test(lmj_password) || !/\d/.test(lmj_password)) {
    return '密码至少 6 位且需同时包含字母和数字';
  }
  if (lmj_password !== lmj_password2) {
    return '两次输入的密码不一致';
  }
  if (!/^[A-Za-z0-9]{4}$/.test(lmj_captcha)) {
    return '图形验证码为 4 位字母或数字';
  }
  return '';
}

// 函数功能：提交注册请求，成功后自动登录并跳转
async function lmj_submitRegister(lmj_e) {
  lmj_e.preventDefault();
  const lmj_username = document.getElementById('lmj_reg_username').value.trim();
  const lmj_email = document.getElementById('lmj_reg_email').value.trim();
  const lmj_password = document.getElementById('lmj_reg_password').value;
  const lmj_password2 = document.getElementById('lmj_reg_password2').value;
  const lmj_captcha = document.getElementById('lmj_reg_captcha').value.trim();
  const lmj_errorNode = document.getElementById('lmj_reg_error');
  lmj_errorNode.textContent = '';

  const lmj_localError = lmj_validateRegForm(lmj_username, lmj_email, lmj_password, lmj_password2, lmj_captcha);
  if (lmj_localError) {
    lmj_errorNode.textContent = lmj_localError;
    return;
  }

  const lmj_btn = document.getElementById('lmj_reg_submit');
  lmj_btn.disabled = true;
  lmj_btn.textContent = '注册中…';
  try {
    const lmj_result = await lmj_api('/api/user/register', {
      method: 'POST',
      body: JSON.stringify({ username: lmj_username, email: lmj_email, password: lmj_password, captchaId: lmj_regCaptchaId, captchaCode: lmj_captcha })
    });
    localStorage.setItem('lmj_token', lmj_result.token);
    localStorage.setItem('lmj_user', JSON.stringify(lmj_result.user));
    lmj_toast('注册成功，欢迎加入峡谷');
    setTimeout(() => {
      location.href = 'profile.html';
    }, 1000);
  } catch (lmj_error) {
    lmj_errorNode.textContent = lmj_error.message;
    document.getElementById('lmj_reg_captcha').value = '';
    lmj_refreshRegCaptcha();
  } finally {
    lmj_btn.disabled = false;
    lmj_btn.textContent = '注 册';
  }
}

// 函数功能：注册页入口初始化
function lmj_initRegisterPage() {
  document.getElementById('lmj_reg_form').addEventListener('submit', lmj_submitRegister);
  lmj_refreshRegCaptcha();
}

document.addEventListener('DOMContentLoaded', lmj_initRegisterPage);
