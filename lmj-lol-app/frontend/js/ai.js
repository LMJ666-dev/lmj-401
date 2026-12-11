/*
  作者：梁铭巨
  学号：24002120401
  时间：2026-12-11
  大模型：GLM-5.3-Flash
  功能名称：AI 助手页逻辑 — 消息气泡渲染与后端 LLM 调用（含兜底状态标注）
*/

// 函数功能：向聊天区追加一条气泡（fallback 为真时标注本地兜底）
function lmj_appendBubble(lmj_text, lmj_isMe, lmj_isFallback = false) {
  const lmj_body = document.getElementById('lmj_chat_body');
  const lmj_node = document.createElement('div');
  lmj_node.className = 'lmj_chat_bubble ' + (lmj_isMe ? 'is_me' : 'is_ai');
  if (lmj_isMe) {
    lmj_node.textContent = lmj_text;
  } else {
    const lmj_tag = document.createElement('span');
    lmj_tag.className = 'lmj_ai_tag';
    lmj_tag.textContent = lmj_isFallback ? '本地兜底' : 'AI 生成';
    const lmj_p = document.createElement('span');
    lmj_p.textContent = lmj_text;
    lmj_node.appendChild(lmj_tag);
    lmj_node.appendChild(lmj_p);
  }
  lmj_body.appendChild(lmj_node);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  return lmj_node;
}

// 函数功能：发送问题到后端 /api/ai/chat 并渲染回复
async function lmj_sendChat(lmj_question) {
  const lmj_input = document.getElementById('lmj_chat_input');
  const lmj_btn = document.getElementById('lmj_chat_send');
  if (!lmj_question) {
    lmj_question = lmj_input.value.trim();
  }
  if (!lmj_question) {
    lmj_toast('请输入你的问题');
    return;
  }
  lmj_input.value = '';
  lmj_appendBubble(lmj_question, true);
  const lmj_pending = lmj_appendBubble('思考中…', false);
  lmj_btn.disabled = true;
  try {
    const lmj_result = await lmj_api('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message: lmj_question })
    });
    lmj_pending.remove();
    const lmj_reply = lmj_result.reply || lmj_result.message || '暂时没有回答，请稍后再试。';
    lmj_appendBubble(String(lmj_reply), false, Boolean(lmj_result.fallback));
  } catch (lmj_error) {
    lmj_pending.remove();
    lmj_appendBubble('请求失败：' + lmj_error.message, false);
  } finally {
    lmj_btn.disabled = false;
  }
}

// 函数功能：AI 助手页入口初始化
function lmj_initAiPage() {
  lmj_renderTopbar('discover');
  lmj_renderTabbar('home');
  document.getElementById('lmj_chat_send').addEventListener('click', () => lmj_sendChat(''));
  document.getElementById('lmj_chat_input').addEventListener('keydown', (lmj_e) => {
    if (lmj_e.key === 'Enter') {
      lmj_sendChat('');
    }
  });
  document.querySelectorAll('.lmj_chat_quick button').forEach((lmj_btn) => {
    lmj_btn.addEventListener('click', () => lmj_sendChat(lmj_btn.dataset.q));
  });
}

document.addEventListener('DOMContentLoaded', lmj_initAiPage);
