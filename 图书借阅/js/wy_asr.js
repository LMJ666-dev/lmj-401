/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别脚本 - 浏览器录音/上传音频，转 WAV 后调用 /api/asr
 */

(function () {
  'use strict';

  var wy_micBtn = document.getElementById('wy_asr_mic');
  var wy_timerEl = document.getElementById('wy_asr_timer');
  var wy_stateEl = document.getElementById('wy_asr_state');
  var wy_waveEl = document.getElementById('wy_asr_wave');
  var wy_fileInput = document.getElementById('wy_asr_file');
  var wy_textEl = document.getElementById('wy_asr_text');
  var wy_countEl = document.getElementById('wy_asr_count');
  var wy_copyBtn = document.getElementById('wy_asr_copy');
  var wy_clearBtn = document.getElementById('wy_asr_clear');
  var wy_modelBadge = document.getElementById('wy_asr_model_badge');
  var wy_keyState = document.getElementById('wy_asr_key_state');

  var wy_recorder = null;
  var wy_chunks = [];
  var wy_stream = null;
  var wy_timer = null;
  var wy_seconds = 0;
  var wy_busy = false;
  var WY_MAX_SECONDS = 60;

  function wy_setState(wy_text, wy_isError) {
    wy_stateEl.textContent = wy_text;
    wy_stateEl.classList.toggle('wy_asr_state--error', !!wy_isError);
  }

  function wy_formatTime(wy_total) {
    var wy_m = Math.floor(wy_total / 60);
    var wy_s = wy_total % 60;
    return (wy_m < 10 ? '0' : '') + wy_m + ':' + (wy_s < 10 ? '0' : '') + wy_s;
  }

  function wy_updateCount() {
    wy_countEl.textContent = wy_textEl.value.replace(/\s/g, '').length + ' 字';
    wy_copyBtn.disabled = !wy_textEl.value.trim();
  }

  // 音频降采样为 16kHz 单声道 PCM16 WAV，兼容各平台的音频格式要求
  function wy_encodeWav(wy_buffer) {
    var wy_channels = wy_buffer.numberOfChannels;
    var wy_sourceRate = wy_buffer.sampleRate;
    var wy_targetRate = 16000;
    var wy_length = Math.round(wy_buffer.duration * wy_targetRate);
    var wy_channelData = [];

    for (var wy_c = 0; wy_c < wy_channels; wy_c++) {
      wy_channelData.push(wy_buffer.getChannelData(wy_c));
    }

    var wy_samples = new Int16Array(wy_length);

    for (var wy_i = 0; wy_i < wy_length; wy_i++) {
      var wy_pos = (wy_i * wy_sourceRate) / wy_targetRate;
      var wy_idx = Math.floor(wy_pos);
      var wy_next = Math.min(wy_idx + 1, wy_channelData[0].length - 1);
      var wy_frac = wy_pos - wy_idx;
      var wy_sum = 0;

      for (var wy_ch = 0; wy_ch < wy_channels; wy_ch++) {
        var wy_data = wy_channelData[wy_ch];
        wy_sum += wy_data[wy_idx] * (1 - wy_frac) + wy_data[wy_next] * wy_frac;
      }

      var wy_value = Math.max(-1, Math.min(1, wy_sum / wy_channels));
      wy_samples[wy_i] = wy_value < 0 ? wy_value * 0x8000 : wy_value * 0x7fff;
    }

    var wy_bufferOut = new ArrayBuffer(44 + wy_samples.length * 2);
    var wy_view = new DataView(wy_bufferOut);

    function wy_writeString(wy_offset, wy_str) {
      for (var wy_k = 0; wy_k < wy_str.length; wy_k++) {
        wy_view.setUint8(wy_offset + wy_k, wy_str.charCodeAt(wy_k));
      }
    }

    wy_writeString(0, 'RIFF');
    wy_view.setUint32(4, 36 + wy_samples.length * 2, true);
    wy_writeString(8, 'WAVE');
    wy_writeString(12, 'fmt ');
    wy_view.setUint32(16, 16, true);
    wy_view.setUint16(20, 1, true);
    wy_view.setUint16(22, 1, true);
    wy_view.setUint32(24, wy_targetRate, true);
    wy_view.setUint32(28, wy_targetRate * 2, true);
    wy_view.setUint16(32, 2, true);
    wy_view.setUint16(34, 16, true);
    wy_writeString(36, 'data');
    wy_view.setUint32(40, wy_samples.length * 2, true);

    for (var wy_j = 0; wy_j < wy_samples.length; wy_j++) {
      wy_view.setInt16(44 + wy_j * 2, wy_samples[wy_j], true);
    }

    return new Blob([wy_bufferOut], { type: 'audio/wav' });
  }

  function wy_blobToDataUrl(wy_blob) {
    return new Promise(function (wy_resolve, wy_reject) {
      var wy_reader = new FileReader();
      wy_reader.onload = function () {
        wy_resolve(wy_reader.result);
      };
      wy_reader.onerror = function () {
        wy_reject(new Error('音频读取失败'));
      };
      wy_reader.readAsDataURL(wy_blob);
    });
  }

  // 统一转成 16kHz WAV，避免 webm/opus 等格式不被识别接口支持
  function wy_blobToWavDataUrl(wy_blob) {
    return wy_blob
      .arrayBuffer()
      .then(function (wy_arrayBuffer) {
        var wy_ctx = new (window.AudioContext || window.webkitAudioContext)();
        return wy_ctx.decodeAudioData(wy_arrayBuffer).then(function (wy_audioBuffer) {
          wy_ctx.close();
          return wy_encodeWav(wy_audioBuffer);
        });
      })
      .then(wy_blobToDataUrl);
  }

  function wy_recognize(wy_dataUrl, wy_filename) {
    wy_busy = true;
    wy_micBtn.disabled = true;
    wy_setState('正在识别' + (wy_filename ? '：' + wy_filename : '') + '…');

    fetch('/api/asr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio: wy_dataUrl })
    })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[wy] 语音识别接口返回：', wy_data);

        if (!wy_data || wy_data.code !== 0) {
          wy_setState((wy_data && wy_data.msg) || '识别失败，请重试', true);
          return;
        }

        wy_textEl.value = wy_data.data.text;
        wy_updateCount();
        wy_setState('识别完成 · 可编辑或复制结果');
      })
      .catch(function (wy_err) {
        console.error('[wy] 语音识别请求失败：', wy_err);
        wy_setState('网络异常，无法连接语音识别服务，请确认后端已启动', true);
      })
      .finally(function () {
        wy_busy = false;
        wy_micBtn.disabled = false;
      });
  }

  function wy_stopTimer() {
    if (wy_timer) {
      clearInterval(wy_timer);
      wy_timer = null;
    }
  }

  function wy_startRecording() {
    if (wy_busy) {
      return;
    }

    if (window.location.protocol === 'file:') {
      wy_setState('请通过 http://localhost:8401/asr.html 访问后使用录音功能', true);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      wy_setState('当前浏览器不支持录音，请改用上传音频文件', true);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (wy_mediaStream) {
        wy_stream = wy_mediaStream;
        wy_chunks = [];
        wy_recorder = new MediaRecorder(wy_mediaStream);

        wy_recorder.ondataavailable = function (wy_event) {
          if (wy_event.data && wy_event.data.size > 0) {
            wy_chunks.push(wy_event.data);
          }
        };

        wy_recorder.onstop = function () {
          var wy_blob = new Blob(wy_chunks, { type: wy_recorder.mimeType || 'audio/webm' });

          wy_stream.getTracks().forEach(function (wy_track) {
            wy_track.stop();
          });

          if (!wy_blob.size) {
            wy_setState('没有录到声音，请重试', true);
            return;
          }

          wy_setState('正在转换音频格式…');
          wy_blobToWavDataUrl(wy_blob)
            .then(function (wy_dataUrl) {
              wy_recognize(wy_dataUrl, '');
            })
            .catch(function (wy_err) {
              console.error('[wy] 音频转换失败：', wy_err);
              wy_setState('音频转换失败，请改用上传音频文件', true);
            });
        };

        wy_recorder.start();
        wy_seconds = 0;
        wy_timerEl.textContent = '00:00';
        wy_micBtn.classList.add('wy_asr_mic--recording');
        wy_waveEl.classList.add('wy_asr_wave--active');
        wy_setState('正在录音，再次点击结束');

        wy_timer = setInterval(function () {
          wy_seconds += 1;
          wy_timerEl.textContent = wy_formatTime(wy_seconds);

          if (wy_seconds >= WY_MAX_SECONDS) {
            wy_stopRecording();
            wy_setState('已达 60 秒上限，正在识别…');
          }
        }, 1000);
      })
      .catch(function (wy_err) {
        console.error('[wy] 获取麦克风失败：', wy_err);
        wy_setState('无法访问麦克风，请检查浏览器权限', true);
      });
  }

  function wy_stopRecording() {
    wy_stopTimer();
    wy_micBtn.classList.remove('wy_asr_mic--recording');
    wy_waveEl.classList.remove('wy_asr_wave--active');

    if (wy_recorder && wy_recorder.state !== 'inactive') {
      wy_recorder.stop();
    }
  }

  wy_micBtn.addEventListener('click', function () {
    if (wy_recorder && wy_recorder.state === 'recording') {
      wy_stopRecording();
    } else {
      wy_startRecording();
    }
  });

  // 上传音频文件
  wy_fileInput.addEventListener('change', function () {
    var wy_file = wy_fileInput.files && wy_fileInput.files[0];
    wy_fileInput.value = '';

    if (!wy_file || wy_busy) {
      return;
    }

    if (wy_file.size > 20 * 1024 * 1024) {
      wy_setState('音频文件不能超过 20MB', true);
      return;
    }

    if (wy_file.type === 'audio/wav' || wy_file.type === 'audio/x-wav' || wy_file.type === 'audio/mpeg') {
      wy_setState('正在读取音频…');
      wy_blobToDataUrl(wy_file)
        .then(function (wy_dataUrl) {
          wy_recognize(wy_dataUrl, wy_file.name);
        })
        .catch(function (wy_err) {
          console.error('[wy] 读取音频失败：', wy_err);
          wy_setState('读取音频失败，请换一个文件', true);
        });
      return;
    }

    wy_setState('正在转换音频格式…');
    wy_blobToWavDataUrl(wy_file)
      .then(function (wy_dataUrl) {
        wy_recognize(wy_dataUrl, wy_file.name);
      })
      .catch(function (wy_err) {
        console.error('[wy] 音频转换失败：', wy_err);
        wy_setState('该音频格式暂不支持，请转换为 wav 或 mp3 后重试', true);
      });
  });

  wy_textEl.addEventListener('input', wy_updateCount);

  wy_copyBtn.addEventListener('click', function () {
    var wy_text = wy_textEl.value.trim();

    if (!wy_text) {
      return;
    }

    navigator.clipboard
      .writeText(wy_text)
      .then(function () {
        wy_setState('已复制到剪贴板');
      })
      .catch(function () {
        wy_textEl.select();
        document.execCommand('copy');
        wy_setState('已复制到剪贴板');
      });
  });

  wy_clearBtn.addEventListener('click', function () {
    wy_textEl.value = '';
    wy_updateCount();
    wy_setState('点击按钮开始录音，最长 60 秒');
  });

  wy_updateCount();

  // 初始化配置
  if (window.location.protocol === 'file:') {
    wy_modelBadge.textContent = '本地文件模式';
    wy_keyState.textContent = '请通过 http://localhost:8401/asr.html 访问';
    wy_keyState.classList.add('wy_chat_key--warn');
    wy_setState('当前是用本地文件打开的，录音与识别都需要后端服务', true);
    return;
  }

  fetch('/api/asr/config')
    .then(function (wy_res) {
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('[wy] 语音识别配置：', wy_data);

      var wy_cfg = (wy_data && wy_data.data) || {};
      wy_modelBadge.textContent = wy_cfg.model || '未知模型';
      wy_modelBadge.title = wy_cfg.model || '';

      if (wy_cfg.configured) {
        wy_keyState.textContent = '识别服务已就绪';
        wy_keyState.classList.add('wy_chat_key--ok');
      } else {
        wy_keyState.textContent = '未配置 · 请在 backend/.env 填写 QINIU_API_KEY';
        wy_keyState.classList.add('wy_chat_key--warn');
      }
    })
    .catch(function (wy_err) {
      console.error('[wy] 读取语音识别配置失败：', wy_err);
      wy_modelBadge.textContent = '服务状态未知';
    });
})();
