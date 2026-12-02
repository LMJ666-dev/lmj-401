/*
 * 姓名：【梁铭巨】 | 学号：【24002120401】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 说明：音频工具 - 把浏览器录音统一转成 16kHz 单声道 WAV DataURL
 */

(function (wy_global) {
  'use strict';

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

    var wy_out = new ArrayBuffer(44 + wy_samples.length * 2);
    var wy_view = new DataView(wy_out);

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

    return new Blob([wy_out], { type: 'audio/wav' });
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

  // 暴露给页面：把音频 Blob 转成 WAV DataURL
  wy_global.wyAudioToWavDataUrl = function (wy_blob) {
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
  };
})(window);
