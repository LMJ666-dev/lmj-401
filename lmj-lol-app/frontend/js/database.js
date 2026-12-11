/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：数据库检测页逻辑 — 健康检查与真实连接测试
*/

// 函数功能：调用健康检查接口渲染数据库连接状态
async function lmj_checkDb() {
  const lmj_state = document.getElementById('lmj_db_state');
  const lmj_fields = document.getElementById('lmj_db_fields');
  lmj_state.className = 'lmj_db_state';
  lmj_state.textContent = '正在检测数据库连接…';
  try {
    const lmj_d = await lmj_api('/api/health');
    if (lmj_d.connected) {
      lmj_state.classList.add('is_ok');
      lmj_state.innerHTML = `✅ 数据库连接正常<br>MySQL 版本：${lmj_d.databaseVersion || '未知'}`;
    } else {
      lmj_state.classList.add('is_err');
      lmj_state.textContent = '⚠️ 后端服务在线，但数据库尚未连接';
    }
    lmj_fields.innerHTML = [
      ['服务状态', lmj_d.status || '-'],
      ['数据库类型', lmj_d.database || '-'],
      ['服务端口', lmj_d.port || '-'],
      ['数据库版本', lmj_d.databaseVersion || '-'],
      ['检测时间', new Date(lmj_d.time || Date.now()).toLocaleString()]
    ].map((lmj_row) => `<li>${lmj_row[0]}<span>${lmj_row[1]}</span></li>`).join('');
  } catch (lmj_error) {
    lmj_state.classList.add('is_err');
    lmj_state.textContent = '❌ 后端服务不可达：' + lmj_error.message;
    lmj_fields.innerHTML = '';
  }
}

// 函数功能：使用用户输入的账号执行真实连接测试
async function lmj_runDbTest() {
  const lmj_user = document.getElementById('lmj_db_user').value.trim();
  const lmj_pass = document.getElementById('lmj_db_pass').value;
  try {
    const lmj_d = await lmj_api('/api/db-test', {
      method: 'POST',
      body: JSON.stringify({ username: lmj_user, password: lmj_pass })
    });
    lmj_toast(`连接成功：${lmj_d.database}（${lmj_d.tableCount} 张表，MySQL ${lmj_d.version}）`);
  } catch (lmj_error) {
    lmj_toast('连接失败：' + lmj_error.message);
  }
}

// 函数功能：数据库页入口初始化
function lmj_initDatabasePage() {
  lmj_renderRolebar();
  lmj_renderTabbar('home');
  lmj_checkDb();
  document.getElementById('lmj_db_ping').addEventListener('click', lmj_runDbTest);
  document.getElementById('lmj_db_re').addEventListener('click', () => {
    location.href = 'index.html';
  });
}

document.addEventListener('DOMContentLoaded', lmj_initDatabasePage);
