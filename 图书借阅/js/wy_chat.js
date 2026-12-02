/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 聊天页面脚本 - 调用后端 /api/chat 接口与硅基流动大模型对话
 */

(function () {
  'use strict';

  var wy_messagesEl = document.getElementById('wy_chat_messages');
  var wy_form = document.getElementById('wy_chat_form');
  var wy_input = document.getElementById('wy_chat_input');
  var wy_sendBtn = document.getElementById('wy_chat_send');
  var wy_clearBtn = document.getElementById('wy_chat_clear');
  var wy_modelBadge = document.getElementById('wy_chat_model_badge');
  var wy_providerSelect = document.getElementById('wy_chat_provider');
  var wy_provider = 'siliconflow';
  var wy_providerList = [];
  var wy_keyState = document.getElementById('wy_chat_key_state');

  var wy_history = [];
  var wy_pending = false;
  var wy_typingEl = null;

  // ---------- 渲染工具 ----------

  function wy_scrollToBottom() {
    wy_messagesEl.scrollTop = wy_messagesEl.scrollHeight;
  }

  function wy_removeWelcome() {
    var wy_welcome = wy_messagesEl.querySelector('.wy_chat_welcome');
    if (wy_welcome) {
      wy_welcome.remove();
    }
  }

  // 欢迎区 + 快捷提问
  function wy_renderWelcome() {
    wy_messagesEl.textContent = '';

    var wy_wrap = document.createElement('div');
    wy_wrap.className = 'wy_chat_welcome';

    var wy_title = document.createElement('p');
    wy_title.className = 'wy_chat_welcome__title';
    wy_title.textContent = '您好，我是中华美食街在线客服';

    var wy_desc = document.createElement('p');
    wy_desc.className = 'wy_chat_welcome__desc';
    wy_desc.textContent = '可以咨询营业时间、招牌菜和配送范围；其他问题请留言，我们会尽快联系您。';

    var wy_suggests = document.createElement('div');
    wy_suggests.className = 'wy_chat_suggests';

    ['你们几点营业？', '有哪些招牌菜？', '能配送到哪些地方？', '会员日有什么优惠？'].forEach(function (wy_text) {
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

  // 追加一条消息气泡（支持图片与知识库引用）
  function wy_appendMessage(wy_role, wy_text, wy_isError, wy_extras) {
    wy_removeWelcome();

    var wy_msg = document.createElement('div');
    wy_msg.className = 'wy_chat_msg ' + (wy_role === 'user' ? 'wy_chat_msg--user' : 'wy_chat_msg--ai');
    if (wy_isError) {
      wy_msg.classList.add('wy_chat_msg--error');
    }

    var wy_avatar = document.createElement('span');
    wy_avatar.className = 'wy_chat_msg__avatar';
    wy_avatar.textContent = wy_role === 'user' ? '我' : 'AI';

    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_chat_msg__bubble';

    if (wy_extras && wy_extras.imageUrl) {
      var wy_img = document.createElement('img');
      wy_img.className = 'wy_chat_msg__image';
      wy_img.src = wy_extras.imageUrl;
      wy_img.alt = '用户发送的图片';
      wy_bubble.appendChild(wy_img);
    }

    if (wy_text) {
      var wy_textNode = document.createElement('span');
      wy_textNode.textContent = wy_text;
      wy_bubble.appendChild(wy_textNode);
    }

    if (wy_extras && wy_extras.citations && wy_extras.citations.length) {
      var wy_cites = document.createElement('div');
      wy_cites.className = 'wy_chat_msg__cites';

      wy_extras.citations.forEach(function (wy_cite) {
        var wy_tag = document.createElement('span');
        wy_tag.className = 'wy_chat_msg__cite';
        wy_tag.textContent = '资料' + wy_cite.index + ' · ' + wy_cite.fileName;
        wy_tag.title = '相似度 ' + wy_cite.score;
        wy_cites.appendChild(wy_tag);
      });

      wy_bubble.appendChild(wy_cites);
    }

    wy_msg.appendChild(wy_avatar);
    wy_msg.appendChild(wy_bubble);
    wy_messagesEl.appendChild(wy_msg);
    wy_scrollToBottom();

    return wy_msg;
  }

  // 正在输入提示
  function wy_showTyping() {
    wy_removeTyping();

    wy_typingEl = document.createElement('div');
    wy_typingEl.className = 'wy_chat_msg wy_chat_msg--ai';

    var wy_avatar = document.createElement('span');
    wy_avatar.className = 'wy_chat_msg__avatar';
    wy_avatar.textContent = 'AI';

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

  // 输入框高度自适应
  function wy_resizeInput() {
    wy_input.style.height = 'auto';
    wy_input.style.height = Math.min(wy_input.scrollHeight, 140) + 'px';
  }

  function wy_setPending(wy_flag) {
    wy_pending = wy_flag;
    wy_sendBtn.disabled = wy_flag;
    wy_sendBtn.textContent = wy_flag ? '思考中' : '发送';
  }

  // ---------- 图片输入 ----------
  var wy_pendingImage = '';
  var wy_previewEl = document.getElementById('wy_chat_preview');
  var wy_previewImg = document.getElementById('wy_chat_preview_img');
  var wy_imageFile = document.getElementById('wy_chat_image_file');
  var wy_toolTip = document.getElementById('wy_chat_tool_tip');

  function wy_clearPreview() {
    wy_pendingImage = '';
    wy_previewImg.removeAttribute('src');
    wy_previewEl.hidden = true;
  }

  wy_imageFile.addEventListener('change', function () {
    var wy_file = wy_imageFile.files && wy_imageFile.files[0];
    wy_imageFile.value = '';

    if (!wy_file) {
      return;
    }

    if (wy_file.size > 8 * 1024 * 1024) {
      wy_appendMessage('ai', '图片不能超过 8MB，请压缩后再发送', true);
      return;
    }

    var wy_reader = new FileReader();
    wy_reader.onload = function () {
      wy_pendingImage = wy_reader.result;
      wy_previewImg.src = wy_pendingImage;
      wy_previewEl.hidden = false;
      wy_toolTip.textContent = '图片已就绪，输入问题后发送即可';
    };
    wy_reader.readAsDataURL(wy_file);
  });

  document.getElementById('wy_chat_image_btn').addEventListener('click', function () {
    wy_imageFile.click();
  });

  // 示例图片：一键加载演示菜品图，便于快速体验图片识别
  document.getElementById('wy_chat_demo_btn').addEventListener('click', function () {
    wy_toolTip.textContent = '正在加载示例图片…';

    fetch('images/wy_demo_dish.jpg')
      .then(function (wy_res) {
        return wy_res.blob();
      })
      .then(function (wy_blob) {
        var wy_reader = new FileReader();
        wy_reader.onload = function () {
          wy_pendingImage = wy_reader.result;
          wy_previewImg.src = wy_pendingImage;
          wy_previewEl.hidden = false;
          wy_toolTip.textContent = '示例图片已就绪，直接发送即可识别';
        };
        wy_reader.readAsDataURL(wy_blob);
      })
      .catch(function (wy_err) {
        console.error('[wy] 加载示例图片失败：', wy_err);
        wy_toolTip.textContent = '示例图片加载失败，请改用「图片」上传';
      });
  });

  document.getElementById('wy_chat_preview_remove').addEventListener('click', function () {
    wy_clearPreview();
    wy_toolTip.textContent = '可发送图片，或点击语音后说话';
  });

  // ---------- 语音输入 ----------
  var wy_voiceBtn = document.getElementById('wy_chat_voice_btn');
  var wy_voiceRecorder = null;
  var wy_voiceChunks = [];
  var wy_voiceStream = null;
  var wy_voiceBusy = false;

  function wy_fillByVoice() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      wy_toolTip.textContent = '当前浏览器不支持录音';
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (wy_streamIn) {
        wy_voiceStream = wy_streamIn;
        wy_voiceChunks = [];
        wy_voiceRecorder = new MediaRecorder(wy_streamIn);

        wy_voiceRecorder.ondataavailable = function (wy_event) {
          if (wy_event.data && wy_event.data.size > 0) {
            wy_voiceChunks.push(wy_event.data);
          }
        };

        wy_voiceRecorder.onstop = function () {
          var wy_blob = new Blob(wy_voiceChunks, { type: wy_voiceRecorder.mimeType || 'audio/webm' });

          wy_voiceStream.getTracks().forEach(function (wy_track) {
            wy_track.stop();
          });

          if (!wy_blob.size) {
            wy_toolTip.textContent = '没有录到声音，请重试';
            return;
          }

          wy_toolTip.textContent = '正在转写语音…';

          window
            .wyAudioToWavDataUrl(wy_blob)
            .then(function (wy_dataUrl) {
              return fetch('/api/asr', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audio: wy_dataUrl })
              });
            })
            .then(function (wy_res) {
              return wy_res.json();
            })
            .then(function (wy_data) {
              console.log('[wy] 语音转写结果：', wy_data);

              if (!wy_data || wy_data.code !== 0) {
                wy_toolTip.textContent = (wy_data && wy_data.msg) || '语音识别失败';
                return;
              }

              wy_input.value = wy_input.value ? wy_input.value + wy_data.data.text : wy_data.data.text;
              wy_resizeInput();
              wy_input.focus();
              wy_toolTip.textContent = '语音已转成文字，可编辑后发送';
            })
            .catch(function (wy_err) {
              console.error('[wy] 语音转写失败：', wy_err);
              wy_toolTip.textContent = '语音识别失败，请检查服务后重试';
            })
            .finally(function () {
              wy_voiceBusy = false;
            });
        };

        wy_voiceRecorder.start();
        wy_voiceBusy = true;
        wy_voiceBtn.classList.add('wy_chat_tool--active');
        wy_voiceBtn.textContent = '停止';
        wy_toolTip.textContent = '正在录音，请说话，再次点击停止';
      })
      .catch(function (wy_err) {
        console.error('[wy] 获取麦克风失败：', wy_err);
        wy_toolTip.textContent = '无法访问麦克风，请检查浏览器权限';
      });
  }

  wy_voiceBtn.addEventListener('click', function () {
    if (wy_voiceBusy && wy_voiceRecorder && wy_voiceRecorder.state === 'recording') {
      wy_voiceRecorder.stop();
      wy_voiceBtn.classList.remove('wy_chat_tool--active');
      wy_voiceBtn.textContent = '语音';
      return;
    }

    if (!wy_voiceBusy) {
      wy_fillByVoice();
    }
  });

  // ---------- 知识库 ----------
  var wy_kbEnabled = true;
  var wy_kbSwitch = document.getElementById('wy_chat_kb_switch');
  var wy_kbDrawer = document.getElementById('wy_kb_drawer');
  var wy_kbMask = document.getElementById('wy_kb_mask');
  var wy_kbStatusEl = document.getElementById('wy_kb_status');
  var wy_kbStatsEl = document.getElementById('wy_kb_stats');
  var wy_kbListEl = document.getElementById('wy_kb_list');

  function wy_kbSetStatus(wy_text, wy_type) {
    wy_kbStatusEl.textContent = wy_text;
    wy_kbStatusEl.classList.remove('wy_kb_status--ok', 'wy_kb_status--error');

    if (wy_type === 'ok') {
      wy_kbStatusEl.classList.add('wy_kb_status--ok');
    } else if (wy_type === 'error') {
      wy_kbStatusEl.classList.add('wy_kb_status--error');
    }
  }

  function wy_kbOpen() {
    wy_kbDrawer.hidden = false;
    wy_kbMask.hidden = false;
    requestAnimationFrame(function () {
      wy_kbDrawer.classList.add('wy_kb_drawer--open');
    });
    wy_kbLoad();
  }

  function wy_kbClose() {
    wy_kbDrawer.classList.remove('wy_kb_drawer--open');
    wy_kbMask.hidden = true;
    setTimeout(function () {
      wy_kbDrawer.hidden = true;
    }, 320);
  }

  function wy_kbLoad() {
    fetch('/api/kb/files')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 知识库列表：', wy_data);

        if (!wy_data || wy_data.code !== 0) {
          wy_kbSetStatus((wy_data && wy_data.msg) || '读取知识库失败', 'error');
          return;
        }

        var wy_list = wy_data.data.list || [];
        wy_kbStatsEl.textContent = wy_list.length + ' 个文件 · ' + wy_data.data.chunks + ' 个片段';
        wy_kbListEl.textContent = '';

        if (!wy_list.length) {
          var wy_empty = document.createElement('p');
          wy_empty.className = 'wy_kb_drawer__desc';
          wy_empty.textContent = '还没有资料，上传一份规则文档试试。';
          wy_kbListEl.appendChild(wy_empty);
          return;
        }

        wy_list.forEach(function (wy_item) {
          var wy_box = document.createElement('div');
          wy_box.className = 'wy_kb_item';

          var wy_name = document.createElement('p');
          wy_name.className = 'wy_kb_item__name';
          wy_name.textContent = wy_item.name;

          var wy_meta = document.createElement('p');
          wy_meta.className = 'wy_kb_item__meta';
          wy_meta.textContent =
            wy_item.ext + ' · ' + wy_item.chunkCount + ' 个片段 · 已向量化 ' + wy_item.embedded + ' · ' + wy_item.category;

          var wy_actions = document.createElement('div');
          wy_actions.className = 'wy_kb_item__actions';

          var wy_rebuild = document.createElement('button');
          wy_rebuild.type = 'button';
          wy_rebuild.textContent = '重建索引';
          wy_rebuild.setAttribute('data-wy-action', 'rebuild');
          wy_rebuild.setAttribute('data-wy-id', wy_item.id);

          var wy_del = document.createElement('button');
          wy_del.type = 'button';
          wy_del.textContent = '删除';
          wy_del.setAttribute('data-wy-action', 'delete');
          wy_del.setAttribute('data-wy-id', wy_item.id);

          wy_actions.appendChild(wy_rebuild);
          wy_actions.appendChild(wy_del);
          wy_box.appendChild(wy_name);
          wy_box.appendChild(wy_meta);
          wy_box.appendChild(wy_actions);
          wy_kbListEl.appendChild(wy_box);
        });
      })
      .catch(function (wy_err) {
        console.error('[wy] 读取知识库失败：', wy_err);
        wy_kbSetStatus('网络异常，无法读取知识库', 'error');
      });
  }

  wy_kbSwitch.addEventListener('change', function () {
    wy_kbEnabled = wy_kbSwitch.checked;
    console.log('[wy] 知识库问答：', wy_kbEnabled);
  });

  document.getElementById('wy_chat_kb_open').addEventListener('click', wy_kbOpen);
  document.getElementById('wy_kb_close').addEventListener('click', wy_kbClose);
  wy_kbMask.addEventListener('click', wy_kbClose);
  document.getElementById('wy_kb_refresh').addEventListener('click', wy_kbLoad);

  // 上传资料
  document.getElementById('wy_kb_upload').addEventListener('click', function () {
    var wy_fileInput = document.getElementById('wy_kb_file');
    var wy_file = wy_fileInput.files && wy_fileInput.files[0];

    if (!wy_file) {
      wy_kbSetStatus('请先选择一个文档', 'error');
      return;
    }

    var wy_formData = new FormData();
    wy_formData.append('file', wy_file);
    wy_formData.append('category', document.getElementById('wy_kb_category').value || '美食街');

    wy_kbSetStatus('正在解析并建立索引，请稍候…');

    fetch('/api/kb/upload', { method: 'POST', body: wy_formData })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 知识库上传结果：', wy_data);

        if (!wy_data || wy_data.code !== 0) {
          wy_kbSetStatus((wy_data && wy_data.msg) || '上传失败', 'error');
          return;
        }

        wy_kbSetStatus('上传成功：' + wy_data.data.chunkCount + ' 个片段', 'ok');
        wy_fileInput.value = '';
        wy_kbLoad();
      })
      .catch(function (wy_err) {
        console.error('[wy] 上传资料失败：', wy_err);
        wy_kbSetStatus('上传失败，请检查后端服务', 'error');
      });
  });

  // 重建 / 删除
  wy_kbListEl.addEventListener('click', function (wy_event) {
    var wy_btn = wy_event.target.closest('button[data-wy-action]');

    if (!wy_btn) {
      return;
    }

    var wy_id = wy_btn.getAttribute('data-wy-id');
    var wy_action = wy_btn.getAttribute('data-wy-action');

    if (wy_action === 'rebuild') {
      wy_kbSetStatus('正在重建索引…');
      fetch('/api/kb/files/' + wy_id + '/rebuild', { method: 'POST' })
        .then(function (wy_res) {
          return wy_res.json();
        })
        .then(function (wy_data) {
          console.log('[wy] 重建索引结果：', wy_data);
          wy_kbSetStatus((wy_data && wy_data.msg) || '索引已更新', 'ok');
          wy_kbLoad();
        })
        .catch(function (wy_err) {
          console.error('[wy] 重建索引失败：', wy_err);
          wy_kbSetStatus('重建索引失败', 'error');
        });
      return;
    }

    if (wy_action === 'delete') {
      if (!window.confirm('确定删除这份资料及其全部片段？')) {
        return;
      }

      fetch('/api/kb/files/' + wy_id, { method: 'DELETE' })
        .then(function (wy_res) {
          return wy_res.json();
        })
        .then(function (wy_data) {
          console.log('[wy] 删除资料结果：', wy_data);
          wy_kbSetStatus('已删除', 'ok');
          wy_kbLoad();
        })
        .catch(function (wy_err) {
          console.error('[wy] 删除资料失败：', wy_err);
          wy_kbSetStatus('删除失败', 'error');
        });
    }
  });

  // 创建流式输出气泡（内容逐段追加）
  function wy_appendStreamBubble() {
    wy_removeWelcome();

    var wy_msg = document.createElement('div');
    wy_msg.className = 'wy_chat_msg wy_chat_msg--ai';

    var wy_avatar = document.createElement('span');
    wy_avatar.className = 'wy_chat_msg__avatar';
    wy_avatar.textContent = 'AI';

    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_chat_msg__bubble';

    var wy_textEl = document.createElement('span');
    wy_bubble.appendChild(wy_textEl);

    wy_msg.appendChild(wy_avatar);
    wy_msg.appendChild(wy_bubble);
    wy_messagesEl.appendChild(wy_msg);
    wy_scrollToBottom();

    return { msg: wy_msg, bubble: wy_bubble, textEl: wy_textEl };
  }

  // 在气泡内追加知识库引用标签
  function wy_appendCitations(wy_bubbleEl, wy_citations) {
    if (!wy_citations || !wy_citations.length) {
      return;
    }

    var wy_cites = document.createElement('div');
    wy_cites.className = 'wy_chat_msg__cites';

    wy_citations.forEach(function (wy_cite) {
      var wy_tag = document.createElement('span');
      wy_tag.className = 'wy_chat_msg__cite';
      wy_tag.textContent = '资料' + wy_cite.index + ' · ' + wy_cite.fileName;
      wy_tag.title = '相似度 ' + wy_cite.score;
      wy_cites.appendChild(wy_tag);
    });

    wy_bubbleEl.appendChild(wy_cites);
    wy_scrollToBottom();
  }

  // ---------- 发送消息 ----------
  function wy_send(wy_text) {
    var wy_content = (wy_text || wy_input.value || '').trim();
    var wy_image = wy_pendingImage;

    if ((!wy_content && !wy_image) || wy_pending) {
      return;
    }

    if (!wy_content && wy_image) {
      wy_content = '请识别这张图片，并结合客服职责给出建议。';
    }

    wy_appendMessage('user', wy_content, false, wy_image ? { imageUrl: wy_image } : null);
    wy_history.push({ role: 'user', content: wy_content });

    wy_input.value = '';
    wy_resizeInput();
    wy_setPending(true);
    wy_showTyping();

    wy_streamChat({
      provider: wy_provider,
      messages: wy_history,
      useKb: wy_kbEnabled,
      image: wy_image || ''
    }).finally(function () {
      wy_setPending(false);
      wy_clearPreview();
      wy_input.focus();
    });
  }

  // 流式请求：逐段渲染模型输出，结束后补引用标签
  function wy_streamChat(wy_payload) {
    var wy_reader = null;
    var wy_abort = false;

    return fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(wy_payload)
    })
      .then(function (wy_res) {
        if (!wy_res.ok || !wy_res.body) {
          throw new Error('HTTP ' + wy_res.status);
        }

        wy_removeTyping();

        var wy_streamBubble = wy_appendStreamBubble();
        var wy_decoder = new TextDecoder('utf-8');
        var wy_buffer = '';
        var wy_text = '';
        var wy_citations = [];

        wy_reader = wy_res.body.getReader();

        function wy_pump() {
          if (wy_abort) {
            return Promise.resolve();
          }

          return wy_reader.read().then(function (wy_chunk) {
            if (wy_chunk.done) {
              console.log('[wy] 流式输出完成，字数：', wy_text.length);
              return;
            }

            wy_buffer += wy_decoder.decode(wy_chunk.value, { stream: true });

            var wy_blocks = wy_buffer.split('\n\n');
            wy_buffer = wy_blocks.pop() || '';

            wy_blocks.forEach(function (wy_block) {
              wy_block.split('\n').forEach(function (wy_line) {
                if (!wy_line.startsWith('data:')) {
                  return;
                }

                var wy_raw = wy_line.slice(5).trim();

                if (!wy_raw) {
                  return;
                }

                var wy_evt = null;

                try {
                  wy_evt = JSON.parse(wy_raw);
                } catch (wy_parseErr) {
                  return;
                }

                if (wy_evt.delta) {
                  wy_text += wy_evt.delta;
                  wy_streamBubble.textEl.textContent = wy_text;
                  wy_scrollToBottom();
                }

                if (wy_evt.error) {
                  wy_abort = true;
                  wy_streamBubble.msg.classList.add('wy_chat_msg--error');
                  wy_streamBubble.textEl.textContent = wy_evt.error;
                }

                if (wy_evt.done) {
                  wy_citations = wy_evt.citations || [];
                }
              });
            });

            return wy_pump();
          });
        }

        return wy_pump().then(function () {
          if (wy_text) {
            wy_appendCitations(wy_streamBubble.bubble, wy_citations);
            wy_history.push({ role: 'assistant', content: wy_text });
          }
        });
      })
      .catch(function (wy_err) {
        console.error('[wy] 流式对话失败：', wy_err);
        wy_removeTyping();
        wy_appendMessage('ai', '网络异常，无法连接后端服务，请确认服务已启动', true);
      });
  }

  // ---------- 事件绑定 ----------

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

  // ---------- 初始化：读取 AI 配置状态 ----------

  wy_renderWelcome();
  wy_input.focus();

  // 直接双击本地 HTML 打开时（file://）无法调用后端接口，给出明确提示
  if (window.location.protocol === 'file:') {
    wy_modelBadge.textContent = '本地文件模式';
    wy_keyState.textContent = '请通过 http://localhost:8401/chat.html 访问';
    wy_keyState.classList.add('wy_chat_key--warn');
    wy_appendMessage(
      'ai',
      '当前是用本地文件（file://）打开的，页面无法连接本机后端服务。请双击根目录的 start_backend.bat 启动服务后，访问 http://localhost:8401/chat.html。',
      true
    );
    return;
  }

  // 根据当前平台刷新徽标与 Key 状态
  function wy_applyProvider(wy_cfg) {
    wy_modelBadge.textContent = wy_cfg.model || '未知模型';
    wy_modelBadge.title = wy_cfg.model || '';

    wy_keyState.classList.remove('wy_chat_key--ok', 'wy_chat_key--warn');

    if (wy_cfg.configured) {
      wy_keyState.textContent = wy_cfg.label + ' Key 已配置';
      wy_keyState.classList.add('wy_chat_key--ok');
    } else {
      wy_keyState.textContent = wy_cfg.label + ' Key 未配置 · 请在 backend/.env 中填写';
      wy_keyState.classList.add('wy_chat_key--warn');
    }
  }

  fetch('/api/chat/config')
    .then(function (wy_res) {
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('[wy] AI 配置状态：', wy_data);

      var wy_cfg = (wy_data && wy_data.data) || {};
      var wy_list = wy_cfg.providers || [];
      wy_providerList = wy_list;

      wy_providerSelect.textContent = '';

      wy_list.forEach(function (wy_item) {
        var wy_option = document.createElement('option');
        wy_option.value = wy_item.id;
        wy_option.textContent = wy_item.label + (wy_item.configured ? '' : '（未配置）');
        wy_option.disabled = !wy_item.configured;
        wy_providerSelect.appendChild(wy_option);
      });

      wy_provider = wy_cfg.provider || 'siliconflow';
      wy_providerSelect.value = wy_provider;

      wy_applyProvider(
        wy_list.find(function (wy_item) {
          return wy_item.id === wy_provider;
        }) || { label: wy_provider, model: wy_cfg.model, configured: wy_cfg.configured }
      );
    })
    .catch(function (wy_err) {
      console.error('[wy] 读取 AI 配置失败：', wy_err);
      wy_modelBadge.textContent = '模型状态未知';
      wy_providerSelect.textContent = '';
    });

  // 切换平台：只改请求里的 provider，后端按平台读取对应配置
  wy_providerSelect.addEventListener('change', function () {
    wy_provider = wy_providerSelect.value;
    console.log('[wy] 切换平台为：', wy_provider);

    var wy_hit = wy_providerList.find(function (wy_item) {
      return wy_item.id === wy_provider;
    });

    if (wy_hit) {
      wy_applyProvider(wy_hit);
    }
  });
})();
