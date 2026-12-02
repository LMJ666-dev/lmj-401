/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服脚本 - 调用七牛云 AI 客服接口
 */

(function () {
  'use strict';

  var wy_messagesEl = document.getElementById('wy_service_messages');
  var wy_form = document.getElementById('wy_service_form');
  var wy_input = document.getElementById('wy_service_input');
  var wy_sendBtn = document.getElementById('wy_service_send');
  var wy_clearBtn = document.getElementById('wy_service_clear');
  var wy_modelBadge = document.getElementById('wy_service_model_badge');
  var wy_keyState = document.getElementById('wy_service_key_state');

  var wy_history = [];
  var wy_pending = false;
  var wy_typingEl = null;

  function wy_scrollToBottom() {
    wy_messagesEl.scrollTop = wy_messagesEl.scrollHeight;
  }

  function wy_removeWelcome() {
    var wy_welcome = wy_messagesEl.querySelector('.wy_chat_welcome');
    if (wy_welcome) {
      wy_welcome.remove();
    }
  }

  // 客服欢迎语
  function wy_renderWelcome() {
    wy_messagesEl.textContent = '';

    var wy_wrap = document.createElement('div');
    wy_wrap.className = 'wy_chat_welcome';

    var wy_title = document.createElement('p');
    wy_title.className = 'wy_chat_welcome__title';
    wy_title.textContent = '您好，我是图书借阅管理系统在线客服';

    var wy_desc = document.createElement('p');
    wy_desc.className = 'wy_chat_welcome__desc';
    wy_desc.textContent = '可以咨询借阅规则、续借与逾期处理、账号使用等问题，也可以直接点击左侧常见问题。';

    var wy_suggests = document.createElement('div');
    wy_suggests.className = 'wy_chat_suggests';

    ['借书需要什么证件？', '怎么续借已经借出的书？', '逾期了还能继续借书吗？'].forEach(function (wy_text) {
      var wy_btn = document.createElement('button');
      wy_btn.type = 'button';
      wy_btn.className = 'wy_chat_suggest';
      wy_btn.textContent = wy_text;
      wy_btn.addEventListener('click', function () {
        wy_send(wy_text);
      });
      wy_suggests.appendChild(wy_btn);
    });

    wy_wrap.appendChild(wy_title);
    wy_wrap.appendChild(wy_desc);
    wy_wrap.appendChild(wy_suggests);
    wy_messagesEl.appendChild(wy_wrap);
  }

  function wy_appendMessage(wy_role, wy_text, wy_isError) {
    wy_removeWelcome();

    var wy_msg = document.createElement('div');
    wy_msg.className = 'wy_chat_msg ' + (wy_role === 'user' ? 'wy_chat_msg--user' : 'wy_chat_msg--ai');
    if (wy_isError) {
      wy_msg.classList.add('wy_chat_msg--error');
    }

    var wy_avatar = document.createElement('span');
    wy_avatar.className = 'wy_chat_msg__avatar';
    wy_avatar.textContent = wy_role === 'user' ? '我' : '客';

    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_chat_msg__bubble';
    wy_bubble.textContent = wy_text;

    wy_msg.appendChild(wy_avatar);
    wy_msg.appendChild(wy_bubble);
    wy_messagesEl.appendChild(wy_msg);
    wy_scrollToBottom();
  }

  function wy_showTyping() {
    wy_removeTyping();

    wy_typingEl = document.createElement('div');
    wy_typingEl.className = 'wy_chat_msg wy_chat_msg--ai';

    var wy_avatar = document.createElement('span');
    wy_avatar.className = 'wy_chat_msg__avatar';
    wy_avatar.textContent = '客';

    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_chat_msg__bubble';

    var wy_dots = document.createElement('span');
    wy_dots.className = 'wy_chat_typing';
    wy_dots.innerHTML = '<span></span><span></span><span></span>';

    wy_bubble.appendChild(wy_dots);
    wy_typingEl.appendChild(wy_avatar);
    wy_typingEl.appendChild(wy_bubble);
    wy_messagesEl.appendChild(wy_typingEl);
    wy_scrollToBottom();
  }

  function wy_removeTyping() {
    if (wy_typingEl && wy_typingEl.parentNode) {
      wy_typingEl.remove();
    }
    wy_typingEl = null;
  }

  function wy_resizeInput() {
    wy_input.style.height = 'auto';
    wy_input.style.height = Math.min(wy_input.scrollHeight, 140) + 'px';
  }

  function wy_setPending(wy_flag) {
    wy_pending = wy_flag;
    wy_sendBtn.disabled = wy_flag;
    wy_sendBtn.textContent = wy_flag ? '回复中' : '发送';
  }

  // 发送咨询
  function wy_send(wy_text) {
    var wy_content = (wy_text || wy_input.value || '').trim();

    if (!wy_content || wy_pending) {
      return;
    }

    wy_appendMessage('user', wy_content);
    wy_history.push({ role: 'user', content: wy_content });

    wy_input.value = '';
    wy_resizeInput();
    wy_setPending(true);
    wy_showTyping();

    fetch('/api/service/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: wy_history })
    })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 在线客服接口返回：', wy_data);
        wy_removeTyping();

        if (!wy_data || wy_data.code !== 0) {
          wy_appendMessage('ai', (wy_data && wy_data.msg) || '客服暂时无法回复，请稍后再试', true);
          return;
        }

        var wy_reply = wy_data.data.reply;
        wy_appendMessage('ai', wy_reply);
        wy_history.push({ role: 'assistant', content: wy_reply });
      })
      .catch(function (wy_err) {
        console.error('[wy] 在线客服请求失败：', wy_err);
        wy_removeTyping();
        wy_appendMessage('ai', '网络异常，无法连接客服服务，请确认后端服务已启动', true);
      })
      .finally(function () {
        wy_setPending(false);
        wy_input.focus();
      });
  }

  // 事件绑定
  wy_form.addEventListener('submit', function (wy_event) {
    wy_event.preventDefault();
    wy_send('');
  });

  wy_input.addEventListener('input', wy_resizeInput);

  wy_input.addEventListener('keydown', function (wy_event) {
    if (wy_event.key === 'Enter' && !wy_event.shiftKey) {
      wy_event.preventDefault();
      wy_send('');
    }
  });

  wy_clearBtn.addEventListener('click', function () {
    wy_history = [];
    wy_removeTyping();
    wy_renderWelcome();
  });

  // 左侧常见问题
  document.getElementById('wy_service_faq').addEventListener('click', function (wy_event) {
    var wy_target = wy_event.target.closest('[data-wy-question]');
    if (wy_target) {
      wy_send(wy_target.getAttribute('data-wy-question'));
    }
  });

  // 初始化
  wy_renderWelcome();
  wy_input.focus();

  if (window.location.protocol === 'file:') {
    wy_modelBadge.textContent = '本地文件模式';
    wy_keyState.textContent = '请通过 http://localhost:8401/service.html 访问';
    wy_keyState.classList.add('wy_chat_key--warn');
    wy_appendMessage(
      'ai',
      '当前是用本地文件（file://）打开的，页面无法连接本机后端服务。请双击根目录的 start_backend.bat 启动服务后，访问 http://localhost:8401/service.html。',
      true
    );
    return;
  }

  fetch('/api/service/config')
    .then(function (wy_res) {
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('[wy] 客服 AI 配置状态：', wy_data);

      var wy_cfg = (wy_data && wy_data.data) || {};
      wy_modelBadge.textContent = wy_cfg.model || '未知模型';
      wy_modelBadge.title = wy_cfg.model || '';

      if (wy_cfg.configured) {
        wy_keyState.textContent = '客服服务已就绪';
        wy_keyState.classList.add('wy_chat_key--ok');
      } else {
        wy_keyState.textContent = '客服服务未配置 · 请在 backend/.env 填写 QINIU_API_KEY';
        wy_keyState.classList.add('wy_chat_key--warn');
      }
    })
    .catch(function (wy_err) {
      console.error('[wy] 读取客服配置失败：', wy_err);
      wy_modelBadge.textContent = '服务状态未知';
    });
})();
