/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页脚本 - 读取默认账号并提交连接请求
 */

(function () {
  'use strict';

  var wy_form = document.getElementById('wy_db_form');
  var wy_userInput = document.getElementById('wy_db_user');
  var wy_passwordInput = document.getElementById('wy_db_password');
  var wy_hostText = document.getElementById('wy_db_host');
  var wy_submitBtn = document.getElementById('wy_db_submit');
  var wy_result = document.getElementById('wy_db_result');
  var wy_resultIcon = document.getElementById('wy_db_result_icon');
  var wy_resultTitle = document.getElementById('wy_db_result_title');
  var wy_resultDetail = document.getElementById('wy_db_result_detail');

  // 显示结果提示：state 取值 loading / ok / error
  function wy_showResult(wy_state, wy_title, wy_detail) {
    var wy_stateClass = {
      loading: 'wy_db_result--loading',
      ok: 'wy_db_result--ok',
      error: 'wy_db_result--error'
    };

    wy_result.hidden = false;
    wy_result.className = 'wy_db_result ' + wy_stateClass[wy_state];
    wy_resultIcon.textContent = wy_state === 'ok' ? '✓' : (wy_state === 'error' ? '!' : '…');
    wy_resultTitle.textContent = wy_title;
    wy_resultDetail.textContent = wy_detail || '';
  }

  // 读取后端 .env 中的默认连接信息
  function wy_loadDefaults() {
    fetch('/api/db/defaults')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 默认连接配置：', wy_data);

        if (wy_data && wy_data.code === 0 && wy_data.data) {
          wy_userInput.value = wy_data.data.user || '';
          wy_passwordInput.value = wy_data.data.password || '';
          wy_hostText.textContent = wy_data.data.host || '未知';
        }
      })
      .catch(function (wy_err) {
        console.error('[wy] 读取默认连接配置失败：', wy_err);
        wy_hostText.textContent = '读取失败';
      });
  }

  // 提交连接请求
  function wy_submitConnect(wy_event) {
    wy_event.preventDefault();

    var wy_user = wy_userInput.value.trim();
    var wy_password = wy_passwordInput.value;

    if (!wy_user || !wy_password) {
      wy_showResult('error', '请填写完整信息', '用户名与密码均不能为空');
      return;
    }

    wy_submitBtn.disabled = true;
    wy_submitBtn.textContent = '正在连接…';
    wy_showResult('loading', '正在连接数据库…', '正在校验账号与 MySQL 服务状态');

    fetch('/api/db/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: wy_user, password: wy_password })
    })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 数据库连接结果：', wy_data);

        if (wy_data && wy_data.code === 0) {
          wy_showResult(
            'ok',
            wy_data.msg,
            '主机 ' + wy_data.data.host + ' · MySQL ' + wy_data.data.version +
            ' · 共 ' + wy_data.data.databaseCount + ' 个数据库'
          );
        } else {
          console.error('[wy] 数据库连接失败：', wy_data && wy_data.msg);
          wy_showResult('error', '连接失败', (wy_data && wy_data.msg) || '未知错误');
        }
      })
      .catch(function (wy_err) {
        console.error('[wy] 请求数据库接口失败：', wy_err);
        wy_showResult('error', '请求失败', '无法访问后端服务，请确认服务已启动');
      })
      .finally(function () {
        wy_submitBtn.disabled = false;
        wy_submitBtn.textContent = '连接数据库';
      });
  }

  wy_form.addEventListener('submit', wy_submitConnect);
  wy_loadDefaults();
})();
