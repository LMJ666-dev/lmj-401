/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：真实 MySQL 连接检测及成功失败可视化反馈
*/
'use strict';

// 函数功能：以成功或失败样式展示数据库的真实连接结果
function lmj_showDatabaseResult(lmj_success, lmj_message, lmj_data) {
  var lmj_result = lmj_byId('lmj_dbResult');
  var lmj_html = '<strong>' + (lmj_success ? '连接成功' : '连接失败') + '</strong><p>' + lmj_escape(lmj_message) + '</p>';
  if (lmj_success && lmj_data) {
    lmj_html += '<dl><dt>MySQL 版本</dt><dd>' + lmj_escape(lmj_data.version) + '</dd><dt>数据库</dt><dd>' + lmj_escape(lmj_data.database) + '</dd><dt>主机</dt><dd>' + lmj_escape(lmj_data.host) + '</dd><dt>业务表数量</dt><dd>' + lmj_escape(lmj_data.tableCount) + '</dd></dl>';
  }
  lmj_result.innerHTML = lmj_html;
  lmj_result.className = 'lmj_db_result lmj_is_show ' + (lmj_success ? 'lmj_is_success' : 'lmj_is_error');
}

// 函数功能：提交用户名密码到 mysql2 检测接口并处理真实响应
async function lmj_testDatabase(lmj_event) {
  lmj_event.preventDefault();
  var lmj_username = lmj_byId('lmj_dbUser').value.trim();
  var lmj_password = lmj_byId('lmj_dbPassword').value;
  if (!lmj_username) {
    lmj_showDatabaseResult(false, '请输入数据库用户名，课程默认是 root。');
    lmj_byId('lmj_dbUser').focus();
    return;
  }
  var lmj_button = lmj_byId('lmj_dbSubmit');
  lmj_button.disabled = true;
  lmj_button.textContent = '正在创建 MySQL 连接…';
  var lmj_response = await lmj_request('/api/db-test', { method: 'POST', body: { username: lmj_username, password: lmj_password } });
  if (lmj_response.code === 0) {
    lmj_showDatabaseResult(true, lmj_response.msg, lmj_response.data);
  } else {
    console.error('[数据库检测] MySQL 返回失败', lmj_response.msg);
    lmj_showDatabaseResult(false, lmj_response.msg);
  }
  lmj_button.disabled = false;
  lmj_button.textContent = '开始真实连接';
}

// 函数功能：初始化数据库检测表单
function lmj_initDatabasePage() {
  lmj_byId('lmj_dbForm').addEventListener('submit', lmj_testDatabase);
}

document.addEventListener('DOMContentLoaded', lmj_initDatabasePage);
