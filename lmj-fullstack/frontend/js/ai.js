/*
  作者：梁铭巨｜学号：24002120401
  建立时间：2026-12-09｜使用大模型：Kimi-K3.1-Pro
  功能名称：AI 对话、模型模式标识与站内推荐链接
*/
'use strict';

// 函数功能：向对话区域追加一条安全的用户或助手消息
function lmj_appendMessage(lmj_text, lmj_role, lmj_mode) {
  var lmj_box = lmj_byId('lmj_chatMessages');
  var lmj_message = document.createElement('div');
  lmj_message.className = 'lmj_message' + (lmj_role === 'user' ? ' lmj_is_user' : '');
  var lmj_label = document.createElement('small');
  lmj_label.textContent = lmj_role === 'user' ? '你' : (lmj_mode === 'llm' ? 'RIFT AI · 大模型' : 'RIFT AI · 站内检索');
  var lmj_textNode = document.createTextNode(lmj_text);
  lmj_message.appendChild(lmj_label);
  lmj_message.appendChild(lmj_textNode);
  lmj_box.appendChild(lmj_message);
  lmj_box.scrollTop = lmj_box.scrollHeight;
  return lmj_message;
}

// 函数功能：把回答关联的站内文章渲染为可点击链接
function lmj_renderAiSuggestions(lmj_items) {
  lmj_byId('lmj_chatSuggestions').innerHTML = (lmj_items || []).map(function (lmj_item) {
    return '<a href="detail.html?id=' + Number(lmj_item.id) + '">相关阅读：' + lmj_escape(lmj_item.title) + ' ↗</a>';
  }).join('');
}

// 函数功能：向服务端 AI 接口提交问题并处理本地降级模式
async function lmj_sendAiMessage(lmj_event) {
  lmj_event.preventDefault();
  var lmj_input = lmj_byId('lmj_chatInput');
  var lmj_text = lmj_input.value.trim();
  if (!lmj_text) { lmj_toast('请先输入一个具体的问题', 'error'); return; }
  var lmj_button = lmj_byId('lmj_chatSubmit');
  lmj_appendMessage(lmj_text, 'user');
  lmj_input.value = '';
  lmj_button.disabled = true;
  lmj_button.textContent = '正在检索与思考…';
  lmj_byId('lmj_chatSuggestions').innerHTML = '';
  var lmj_pending = lmj_appendMessage('正在结合站内情报生成回答…', 'assistant', 'local');
  var lmj_response = await lmj_request('/api/ai/chat', { method: 'POST', body: { message: lmj_text } });
  lmj_pending.remove();
  if (lmj_response.code === 0) {
    lmj_appendMessage(lmj_response.data.reply, 'assistant', lmj_response.data.mode);
    lmj_renderAiSuggestions(lmj_response.data.suggestions);
    lmj_byId('lmj_aiMode').textContent = lmj_response.data.mode === 'llm' ? '本次由服务端大模型生成' : '本次由站内检索兜底生成';
  } else {
    console.error('[AI 助手] 请求失败', lmj_response.msg);
    lmj_appendMessage('暂时无法生成回答：' + lmj_response.msg + '。你可以稍后再试，或直接搜索站内文章。', 'assistant', 'local');
  }
  lmj_button.disabled = false;
  lmj_button.textContent = '发送问题';
  lmj_input.focus();
}

// 函数功能：初始化提问表单和推荐问题快捷按钮
function lmj_initAiPage() {
  lmj_byId('lmj_chatForm').addEventListener('submit', lmj_sendAiMessage);
  document.querySelectorAll('.lmj_ai_prompt').forEach(function (lmj_button) {
    lmj_button.addEventListener('click', function () {
      lmj_byId('lmj_chatInput').value = lmj_button.textContent;
      lmj_byId('lmj_chatInput').focus();
    });
  });
}

document.addEventListener('DOMContentLoaded', lmj_initAiPage);
