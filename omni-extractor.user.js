// ==UserScript==
// @name               Omni Extractor
// @name:en            Omni Extractor
// @name:zh-CN         Omni Extractor
// @name:zh-TW         Omni Extractor
// @name:ja            Omni Extractor
// @name:ko            Omni Extractor
// @namespace          shanye
// @version            2026.12.1
// @updateURL          https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/omni-extractor.user.js
// @downloadURL        https://raw.githubusercontent.com/miniios-lang/ScriptCat/main/omni-extractor.user.js
// @description        六合一元数据提取器 — 支持 Steam / Google Play / App Store / TestFlight / Epic Games / GitHub。自动识别页面并提取完整元数据（名称、开发者、价格、评分、截图、语言、成就、DLC 等），生成 Apple 风格浮动面板、Canvas 分享卡片（含 QR 码），支持一键复制、中英翻译、深浅主题切换。各平台独立 IIFE 作用域，按域名自动路由，互不干扰。
// @description:en     All-in-one metadata extractor for Steam, Google Play, App Store, TestFlight, Epic Games & GitHub. Auto-detects pages and extracts full metadata (name, developer, price, ratings, screenshots, languages, achievements, DLC, etc.), generates Apple-style floating panel, Canvas share card with QR code, one-click copy, CN/EN translation, and dark/light theme toggle. Each platform runs in its own isolated IIFE scope with hostname-based routing.
// @description:zh-TW  六合一元數據提取器 — 支援 Steam / Google Play / App Store / TestFlight / Epic Games / GitHub。自動識別頁面並提取完整元數據（名稱、開發者、價格、評分、截圖、語言、成就、DLC 等），生成 Apple 風格浮動面板、Canvas 分享卡片（含 QR 碼），支援一鍵複製、中英翻譯、深淺主題切換。各平台獨立 IIFE 作用域，按域名自動路由，互不干擾。
// @description:ja     Steam / Google Play / App Store / TestFlight / Epic Games / GitHub の6-in-1メタデータ抽出ツール。ページを自動検出し、名前・開発者・価格・評価・スクリーンショット・言語・実績・DLCなどの完全なメタデータを抽出。Appleスタイルのフローティングパネル、QRコード付きCanvas共有カード、ワンクリックコピー、中英語翻訳、ダーク/ライトテーマ切替をサポート。各プラットフォームはホスト名ベースのルーティングで独立したIIFEスコープで動作。
// @description:ko     Steam / Google Play / App Store / TestFlight / Epic Games / GitHub용 6-in-1 메타데이터 추출기. 페이지를 자동 감지하여 이름, 개발자, 가격, 평점, 스크린샷, 언어, 업적, DLC 등 전체 메타데이터를 추출합니다. Apple 스타일 플로팅 패널, QR 코드가 포함된 Canvas 공유 카드, 원클릭 복사, 중영 번역, 다크/라이트 테마 전환을 지원합니다. 각 플랫폼은 호스트명 기반 라우팅으로 독립 IIFE 스코프에서 실행됩니다.
// @author             shanye
// @supportURL         https://forum.qoder.com/
// @homepageURL        https://qr61.cn/oafvc7/qto0XCO?hasredirect=1&lid=3npcq99f3e6tibsl1&rlid=gcfdespis4btibskv
// @match        https://store.steampowered.com/app/*
// @match        https://play.google.com/store/apps/details*
// @match        https://play.google.com/store/games/details*
// @match        https://apps.apple.com/*/app/*/id*
// @match        https://apps.apple.com/*/app/id*
// @match        https://testflight.apple.com/join/*
// @match        https://store.epicgames.com/*/p/*
// @match        https://store.epicgames.com/p/*
// @match        https://github.com/*/*
// @icon         https://www.tampermonkey.net/favicon.ico
// @require      https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/blueimp-md5/2.19.0/js/md5.min.js
// @grant        GM_setClipboard
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @connect      store.steampowered.com
// @connect      cdn.cloudflare.steamstatic.com
// @connect      translate.googleapis.com
// @connect      play.google.com
// @connect      play-lh.googleusercontent.com
// @connect      appstoreprice.org
// @connect      itunes.apple.com
// @connect      testflight.apple.com
// @connect      store-site-backend-static.ak.epicgames.com
// @connect      store.epicgames.com
// @connect      cdn1.epicgames.com
// @connect      cdn2.epicgames.com
// @connect      api.github.com
// @connect      github.com
// @connect      avatars.githubusercontent.com
// @connect      fanyi-api.baidu.com
// @connect      tmt.tencentcloudapi.com
// @run-at       document-idle
// @license      MIT
// ==/UserScript==


// ============================================================
// 翻译配置 — 多引擎可选（主: 百度 | 替补A: 腾讯云TMT | 兜底B: Google）
// ============================================================
// 【密钥申请】
//   百度   → https://fanyi-api.baidu.com 通用文本翻译，标准版免费不限字符
//   腾讯云 → https://console.cloud.tencent.com/tmt 开通机器翻译；
//            密钥在 https://console.cloud.tencent.com/cam/capi（SecretId/SecretKey）
//   Google → 无需密钥（海外环境可达，国内大概率被墙，仅作兜底）
// 【引擎启用顺序】engines 数组从上到下依次尝试，失败自动降级到下一个
//   'baidu'   → 百度（需 appid + secret）
//   'tencent' → 腾讯云 TMT（需 secretId + secretKey）
//   'google'  → Google 免费接口（无需密钥，恒可用）
//   未配置密钥的引擎会自动跳过（google 除外）
// 【切换策略】strategy: 'sequential' = 按顺序自动降级（当前唯一支持）
// 【超时/重试】timeouts 各引擎超时(ms)；retries 各引擎失败后在本引擎内的重试次数（之后才降级）
const TRANSLATE_CONFIG = {
  engines: ['baidu', 'tencent', 'google'],
  strategy: 'sequential',
  baidu: { appid: '', secret: '' },
  tencent: { secretId: '', secretKey: '' },
  timeouts: { baidu: 8000, tencent: 8000, google: 8000 },
  retries: { baidu: 1, tencent: 1, google: 1 }
};

// ============================================================
// GitHub API 配置（可选，推荐填入 Personal Access Token）
// ============================================================
// 申请：GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
// 勾选 public_repo 权限即可（仅读取公开仓库数据，不写任何内容）
// 填入后 API 限额从 60 次/小时 → 5000 次/小时，根治限流；留空则匿名调用（60 次/小时）
const GITHUB_CONFIG = {
  token: '' // ← 填入 GitHub Personal Access Token
};

// ── 全局字体栈 ──
// Apple 优先，同时补齐 Windows / Android / Linux 的 CJK 回退：
// 旧栈到 "Helvetica Neue" 为止，Windows 上中文会被替换成宋体，面板与分享卡都受影响。
const OMNI_FONT = '-apple-system, BlinkMacSystemFont, system-ui, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "Helvetica Neue", Arial, sans-serif';
const OMNI_FONT_MONO = 'SFMono-Regular, "SF Mono", ui-monospace, Menlo, Consolas, "Liberation Mono", monospace';

/**
 * 统一断行：拉丁按"词"、CJK 逐字测量，避免把英文单词/URL 从中间劈开；
 * 附带中文避头尾（标点不落行首、开引号不落行尾）。6 个平台的 ShareCard 共用一份。
 */
const OMNI_TOKEN_RE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]|[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]+|\s+/g;
const OMNI_NO_HEAD = /^[，。、；：？！）】》」』”’%,.;:?!)\]}>]/;
const OMNI_NO_TAIL = /[（【《「『“‘(\[{<]$/;

// 导出文件名清洗 / 首字符（代理对安全）/ 统一下载
const omniSafeFilename = (name, fallback = 'OmniCard') => {
  const base = String(name || '')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .slice(0, 80);
  return base || fallback;
};
const omniFirstChar = (text) => Array.from(String(text || '').replace(/^\s+/, ''))[0] || '?';
// 导出卡片水印（可在配置面板改，留空则水印整行不画）
const OMNI_WATERMARK_KEY = 'omni_watermark';
const OMNI_WATERMARK_DEFAULT = '微信公众号 · MiniiOS';
let _omniWatermark;
const omniWatermark = () => {
  if (_omniWatermark === undefined) {
    let raw = null;
    try { raw = typeof GM_getValue === 'function' ? GM_getValue(OMNI_WATERMARK_KEY, null) : null; } catch (e) { raw = null; }
    _omniWatermark = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, 40) : OMNI_WATERMARK_DEFAULT;
  }
  return _omniWatermark;
};
const omniSetWatermark = (value) => {
  const next = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, 40);
  _omniWatermark = next;
  try { if (typeof GM_setValue === 'function') GM_setValue(OMNI_WATERMARK_KEY, next); } catch (e) {}
  return next;
};
// 备注：面板输入框（各平台统一注入）+ 导出卡片底部追加一条备注带
const omniInjectNoteField = (shadow, state) => {
  if (!shadow || !state) return;
  if (!('customNote' in state)) state.customNote = '';
  if (shadow.querySelector('.custom-note-input')) return;
  const rows = Array.from(shadow.querySelectorAll('.metric'));
  if (!rows.length) return;
  const linkRow = rows.find((r) => {
    const label = r.querySelector('label');
    return label && /链接|Link|URL|地址/i.test(label.textContent || '');
  }) || rows[rows.length - 1];

  const card = document.createElement('div');
  card.className = 'metric full-width custom-note-card';
  const box = document.createElement('div');
  const label = document.createElement('label');
  label.textContent = '备注';
  const ta = document.createElement('textarea');
  ta.className = 'custom-note-input';
  ta.rows = 2;
  ta.spellcheck = false;
  ta.placeholder = '填写备注，导出卡片会同步显示在底部';
  ta.style.cssText = 'width:100%;min-height:52px;max-height:180px;resize:vertical;box-sizing:border-box;border:1px solid rgba(128,128,128,0.35);border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;font-family:inherit;color:inherit;background:transparent;';
  ta.value = state.customNote || '';
  ta.addEventListener('input', () => { state.customNote = ta.value; });
  box.append(label, ta);
  card.append(box);
  if (linkRow && linkRow.parentElement) linkRow.parentElement.insertBefore(card, linkRow.nextSibling);
  else shadow.querySelector('.scroll')?.appendChild(card);
};

const omniAppendNoteCard = (src, noteText) => {
  const note = String(noteText || '').trim();
  if (!src || !note) return src;
  try {
    const W = src.width;
    const pad = 40;
    const lineH = 22;
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = `14px ${OMNI_FONT}`;
    const lines = omniWrapText(meas, note, W - pad * 2);
    const shown = lines.slice(0, 10);
    const more = lines.length > shown.length;
    const blockH = 26 + shown.length * lineH + (more ? lineH : 0) + 30;

    const out = document.createElement('canvas');
    out.width = W;
    out.height = src.height + blockH;
    const ctx = out.getContext('2d');

    let bg = '#ffffff', fg = '#1d1d1f', accent = '#0071e3';
    try {
      const px = src.getContext('2d').getImageData(Math.floor(W / 2), 6, 1, 1).data;
      if (px[3] > 8) {
        bg = `rgb(${px[0]},${px[1]},${px[2]})`;
        const lum = (0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2]) / 255;
        if (lum < 0.5) { fg = 'rgba(255,255,255,0.93)'; accent = '#0a84ff'; }
      }
    } catch (e) {}

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, out.height);
    ctx.drawImage(src, 0, 0);

    const top = src.height;
    ctx.fillStyle = accent;
    ctx.fillRect(pad, top + 18, 4, 16);
    ctx.font = `600 13px ${OMNI_FONT}`;
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('备注', pad + 14, top + 31);

    ctx.font = `14px ${OMNI_FONT}`;
    let y = top + 56;
    shown.forEach((ln) => { ctx.fillText(ln, pad, y); y += lineH; });
    if (more) ctx.fillText('……', pad, y);
    return out;
  } catch (e) {
    console.warn('[Omni] 备注渲染失败', e);
    return src;
  }
};

// 二维码库没加载成功时的降级：显示文字链接，而不是一直"加载中"
const omniRenderQrFallback = (holder, url, color = '#ff3b30') => {
  if (!holder) return;
  holder.textContent = '';
  const tip = document.createElement('span');
  tip.textContent = '二维码未生成';
  tip.style.cssText = `font-size:10px;color:${color};`;
  const link = document.createElement('span');
  link.textContent = String(url || '').replace(/^https?:\/\//, '').slice(0, 64);
  link.title = String(url || '');
  link.style.cssText = 'display:block;margin-top:4px;font-size:9px;line-height:1.35;color:#8e8e93;word-break:break-all;text-align:center;';
  holder.append(tip, link);
};
const omniSaveBlob = (blob, filename) => {
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = omniSafeFilename(filename, 'ShareCard.png');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
};
const omniWrapText = (ctx, text, maxW) => {
  const lines = [];
  const src = text == null ? '' : String(text);
  for (const para of src.split(/\r?\n/)) {
    const tokens = para.match(OMNI_TOKEN_RE) || [];
    let line = '';
    let gap = false;
    const flush = () => { if (line) { lines.push(line); line = ''; } gap = false; };
    for (const tk of tokens) {
      if (/^\s+$/.test(tk)) { if (line) gap = true; continue; }
      const isPunct = OMNI_NO_HEAD.test(tk);
      const piece = line && gap && !isPunct ? ' ' + tk : tk;
      if (!line) {
        if (ctx.measureText(tk).width <= maxW) { line = tk; gap = false; continue; }
        for (const ch of tk) {                     // 单个词比整行还宽：退化为逐字切
          if (line && ctx.measureText(line + ch).width > maxW) flush();
          line += ch;
        }
        gap = false;
        continue;
      }
      if (ctx.measureText(line + piece).width <= maxW) { line += piece; gap = false; continue; }
      if (isPunct) { line += tk; gap = false; continue; }          // 避头：标点悬挂行尾
      const tail = line.match(OMNI_NO_TAIL);
      if (tail) { line = line.slice(0, -1); flush(); line = tail[0] + tk; gap = false; continue; }
      flush();
      line = tk;
      gap = false;
    }
    flush();
  }
  return lines;
};

// 启动即应用：从油猴持久化存储读取用户配置，覆盖默认值（配置面板写入）。
// 这样用户无需改源码即可填 Token / 翻译密钥；运行时实时生效，无需刷新页面。
(function applyStoredConfig() {
  try {
    const g = (typeof GM_getValue === 'function') ? GM_getValue('omni_github_config', null) : null;
    if (g && typeof g === 'object') Object.assign(GITHUB_CONFIG, g);
    const t = (typeof GM_getValue === 'function') ? GM_getValue('omni_translate_config', null) : null;
    if (t && typeof t === 'object') {
      if (Array.isArray(t.engines)) TRANSLATE_CONFIG.engines = t.engines;
      if (t.baidu && typeof t.baidu === 'object') Object.assign(TRANSLATE_CONFIG.baidu, t.baidu);
      if (t.tencent && typeof t.tencent === 'object') Object.assign(TRANSLATE_CONFIG.tencent, t.tencent);
      if (t.timeouts && typeof t.timeouts === 'object') Object.assign(TRANSLATE_CONFIG.timeouts, t.timeouts);
      if (t.retries && typeof t.retries === 'object') Object.assign(TRANSLATE_CONFIG.retries, t.retries);
    }
  } catch (e) {
    console.warn('[OmniConfig] 读取本地配置失败，使用默认值:', e);
  }
})();

// ============================================================
// Shared translator (英译中 · 多引擎)
// 语言检测 + 英译中(含中文标点修正) + 多引擎(百度/腾讯云/Google)
// 按顺序自动降级 + 失败重试 + 切换日志
// ============================================================
const OmniTranslator = (() => {
  'use strict';

  const hasChinese = (t) => (t.match(/[\u4e00-\u9fff]/g) || []).length;

  const isEnglish = (text) => {
    if (!text || text.length < 10) return false;
    if (hasChinese(text) / text.length > 0.15) return false;
    return /[a-zA-Z]{3,}/.test(text);
  };

  const fixChinesePunctuation = (text) => {
    if (!text) return text;
    return text
      .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2')
      .replace(/([\u4e00-\u9fff])\s*,\s*/g, '$1，')
      .replace(/([\u4e00-\u9fff])\s*\.\s*\.\s*\.\s*/g, '$1……')
      .replace(/([\u4e00-\u9fff])\s*!\s*/g, '$1！')
      .replace(/([\u4e00-\u9fff])\s*\?\s*/g, '$1？')
      .replace(/([\u4e00-\u9fff])\s*:\s*/g, '$1：')
      .replace(/([\u4e00-\u9fff])\s*;\s*/g, '$1；')
      .replace(/\s*\(\s*([\u4e00-\u9fff])/g, '（$1')
      .replace(/([\u4e00-\u9fff])\s*\)\s*/g, '$1）')
      .replace(/([\u4e00-\u9fff])\s*\.\s*$/g, '$1。')
      .replace(/\s{2,}/g, ' ');
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // —— 加密工具（腾讯云 TC3-HMAC-SHA256 签名用）——
  const sha256Hex = (data) => crypto.subtle
    .digest('SHA-256', new TextEncoder().encode(data))
    .then((buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''));

  const hmacSha256 = (key, data) => {
    const keyBytes = typeof key === 'string' ? new TextEncoder().encode(key) : key;
    return crypto.subtle
      .importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      .then((cryptoKey) => crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data)));
  };

  const hmacHex = (key, data) => hmacSha256(key, data)
    .then((buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''));

  // —— 引擎 1: 百度翻译开放平台（国内可达，需 APPID + 密钥 + MD5 签名）——
  const translateBaidu = (text, timeout) => new Promise((resolve) => {
    if (typeof GM_xmlhttpRequest !== 'function') return resolve({ ok: false, error: 'GM_xmlhttpRequest 不可用' });
    const { appid, secret } = TRANSLATE_CONFIG.baidu;
    if (!appid || !secret) return resolve({ ok: false, error: '未配置 appid/secret' });
    const salt = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    let sign = '';
    try { if (typeof md5 === 'function') sign = md5(appid + text + salt + secret); } catch (e) { sign = ''; }
    if (!sign) return resolve({ ok: false, error: 'md5 库未加载' });
    const body = new URLSearchParams({
      q: text.slice(0, 2000), from: 'auto', to: 'zh', appid, salt, sign
    }).toString();
    GM_xmlhttpRequest({
      method: 'POST',
      url: 'https://fanyi-api.baidu.com/api/trans/vip/translate',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      data: body,
      timeout: timeout || 8000,
      onload: (resp) => {
        try {
          const j = JSON.parse(resp.responseText);
          if (j.error_code) return resolve({ ok: false, error: `错误 ${j.error_code} ${j.error_msg}` });
          const result = (j.trans_result || []).map((r) => r.dst || '').join('');
          return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
        } catch (e) { resolve({ ok: false, error: '解析失败' }); }
      },
      onerror: () => resolve({ ok: false, error: '网络错误' }),
      ontimeout: () => resolve({ ok: false, error: '超时' })
    });
  });

  // —— 引擎 2: 腾讯云机器翻译 TMT（国内可达，需 SecretId/SecretKey + TC3 签名）——
  const translateTencent = (text, timeout) => new Promise((resolve) => {
    const { secretId, secretKey } = TRANSLATE_CONFIG.tencent;
    if (!secretId || !secretKey) return resolve({ ok: false, error: '未配置 secretId/secretKey' });
    if (!window.crypto || !window.crypto.subtle) return resolve({ ok: false, error: 'crypto.subtle 不可用' });
    (async () => {
      try {
        const service = 'tmt';
        const host = 'tmt.tencentcloudapi.com';
        const region = 'ap-guangzhou';
        const action = 'TxtTranslate';
        const version = '2018-03-21';
        const algorithm = 'TC3-HMAC-SHA256';
        const timestamp = Math.floor(Date.now() / 1000);
        const date = new Date(timestamp * 1000).toISOString().slice(0, 10);
        const contentType = 'application/json; charset=utf-8';
        const payload = JSON.stringify({
          SourceText: text.slice(0, 2000), Source: 'auto', Target: 'zh', ProjectId: 0
        });

        const canonicalRequest = [
          'POST', '/', '',
          `content-type:${contentType}\nhost:${host}\nx-tc-action:${action.toLowerCase()}\n`,
          'content-type;host;x-tc-action',
          await sha256Hex(payload)
        ].join('\n');

        const stringToSign = [
          algorithm, String(timestamp),
          `${date}/${service}/tc3_request`,
          await sha256Hex(canonicalRequest)
        ].join('\n');

        const secretDate = await hmacSha256('TC3' + secretKey, date);
        const secretService = await hmacSha256(secretDate, service);
        const secretSigning = await hmacSha256(secretService, 'tc3_request');
        const signature = await hmacHex(secretSigning, stringToSign);
        const authorization = `${algorithm} Credential=${secretId}/${date}/${service}/tc3_request, SignedHeaders=content-type;host;x-tc-action, Signature=${signature}`;

        GM_xmlhttpRequest({
          method: 'POST',
          url: `https://${host}`,
          headers: {
            'Authorization': authorization,
            'Content-Type': contentType,
            'Host': host,
            'X-TC-Action': action,
            'X-TC-Timestamp': String(timestamp),
            'X-TC-Version': version,
            'X-TC-Region': region
          },
          data: payload,
          timeout: timeout || 8000,
          onload: (resp) => {
            try {
              const j = JSON.parse(resp.responseText);
              const r = j.Response || {};
              if (r.Error) return resolve({ ok: false, error: `${r.Error.Code}: ${r.Error.Message}` });
              const result = r.TargetText || '';
              return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
            } catch (e) { resolve({ ok: false, error: '解析失败' }); }
          },
          onerror: () => resolve({ ok: false, error: '网络错误' }),
          ontimeout: () => resolve({ ok: false, error: '超时' })
        });
      } catch (e) {
        resolve({ ok: false, error: '签名异常: ' + e.message });
      }
    })();
  });

  // —— 引擎 3: Google 免费接口（无需密钥；海外可达，国内大概率被墙，仅兜底）——
  const translateGoogle = (text, timeout) => new Promise((resolve) => {
    if (typeof GM_xmlhttpRequest !== 'function') return resolve({ ok: false, error: 'GM_xmlhttpRequest 不可用' });
    GM_xmlhttpRequest({
      method: 'GET',
      url: `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text.slice(0, 2000))}`,
      timeout: timeout || 8000,
      onload: (resp) => {
        try {
          const j = JSON.parse(resp.responseText);
          const result = j[0].map((s) => s[0]).join('');
          return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
        } catch (e) { resolve({ ok: false, error: '解析失败' }); }
      },
      onerror: () => resolve({ ok: false, error: '网络错误（可能被墙）' }),
      ontimeout: () => resolve({ ok: false, error: '超时' })
    });
  });

  const ENGINE_HANDLERS = { baidu: translateBaidu, tencent: translateTencent, google: translateGoogle };
  const ENGINE_LABELS = { baidu: '百度', tencent: '腾讯云', google: 'Google' };

  // 过滤出已配置密钥的引擎（google 无需密钥恒可用）
  const getEnabledEngines = () => (TRANSLATE_CONFIG.engines || ['baidu', 'tencent', 'google']).filter((name) => {
    if (name === 'baidu') return !!(TRANSLATE_CONFIG.baidu.appid && TRANSLATE_CONFIG.baidu.secret);
    if (name === 'tencent') return !!(TRANSLATE_CONFIG.tencent.secretId && TRANSLATE_CONFIG.tencent.secretKey);
    if (name === 'google') return true;
    return false;
  });

  // ── 翻译引擎熔断记忆 ──
  // 某引擎连续失败达到阈值即短期熔断：后续翻译直接跳过它、转入降级，
  // 避免「百度被墙时每次翻译都卡满重试+8s超时」的雪崩式卡顿。
  // 熔断期内放行一次探测（半开），成功即恢复，失败则重新计时。
  const _engineCircuit = {};
  const ENGINE_CB_FAIL_THRESHOLD = 2;    // 连续失败 2 次触发熔断
  const ENGINE_CB_COOLDOWN = 60000;      // 熔断 60s 后放行一次探测
  const _engineCb = (engine) => (_engineCircuit[engine] || (_engineCircuit[engine] = { open: false, until: 0, fails: 0 }));
  const _engineIsOpen = (engine) => {
    const cb = _engineCb(engine);
    if (!cb.open) return false;
    if (Date.now() >= cb.until) return false; // 冷却结束 → 半开，放行探测
    return true;
  };
  const _engineClose = (engine) => {
    const cb = _engineCb(engine);
    if (cb.open) console.info(`[OmniTranslator] 引擎[${ENGINE_LABELS[engine] || engine}] 熔断恢复：探测成功`);
    cb.open = false; cb.fails = 0;
  };
  const _engineRecordFail = (engine) => {
    const cb = _engineCb(engine);
    cb.fails += 1;
    if (cb.fails >= ENGINE_CB_FAIL_THRESHOLD) {
      cb.open = true;
      cb.until = Date.now() + ENGINE_CB_COOLDOWN;
      console.warn(`[OmniTranslator] 引擎[${ENGINE_LABELS[engine] || engine}] 熔断（连续失败${ENGINE_CB_FAIL_THRESHOLD}次），${ENGINE_CB_COOLDOWN / 1000}s 内跳过并直接降级`);
    }
  };

  // 多引擎翻译：按顺序尝试，失败在本引擎内重试，再降级到下一个
  const translate = async (text) => {
    const engines = getEnabledEngines();
    if (engines.length === 0) {
      console.warn('[OmniTranslator] 没有可用引擎：请配置百度/腾讯密钥，或至少保留 google');
      return { ok: false, text: null, error: 'no engine' };
    }
    const failures = [];
    for (let idx = 0; idx < engines.length; idx++) {
      const engine = engines[idx];
      const label = ENGINE_LABELS[engine] || engine;

      // 熔断检查：熔断期内直接跳过，转入降级
      if (_engineIsOpen(engine)) {
        console.info(`[OmniTranslator] 引擎[${label}] 处于熔断期，跳过 → 降级`);
        failures.push(`[${label}] 熔断跳过`);
        continue;
      }

      const maxRetries = (TRANSLATE_CONFIG.retries && TRANSLATE_CONFIG.retries[engine] != null) ? TRANSLATE_CONFIG.retries[engine] : 1;
      const timeout = (TRANSLATE_CONFIG.timeouts && TRANSLATE_CONFIG.timeouts[engine]) || 8000;
      const handler = ENGINE_HANDLERS[engine];

      let engineOk = false;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const result = await handler(text, timeout);
        if (result.ok && result.text) {
          if (idx > 0 || attempt > 0) {
            console.info(`[OmniTranslator] 引擎[${label}] 翻译成功（第${attempt + 1}次尝试${idx > 0 ? '，已降级' : ''}）`);
          }
          engineOk = true;
          _engineClose(engine);
          return result;
        }
        failures.push(`[${label}] ${result.error || '未知错误'}`);
        console.warn(`[OmniTranslator] 引擎[${label}] 失败（尝试 ${attempt + 1}/${maxRetries + 1}）: ${result.error || '未知错误'}`);
        if (attempt < maxRetries) await sleep(400 * (attempt + 1)); // 重试间隔
      }
      // 本引擎全部尝试失败 → 计入熔断
      _engineRecordFail(engine);
      if (idx < engines.length - 1) {
        console.info(`[OmniTranslator] 降级: ${label} 不可用 → 切换到 ${ENGINE_LABELS[engines[idx + 1]] || engines[idx + 1]}`);
      }
    }
    console.warn('[OmniTranslator] 所有引擎均失败: ' + failures.join(' | '));
    return { ok: false, text: null, error: 'all engines failed' };
  };

  // 英译中：英文 → 中文(含中文标点修正)；跳过时打印原因便于诊断
  const auto = async (text) => {
    if (!text || text.length < 3) return text;
    const skip =
      text.length < 10 ? '文本过短(<10字符)'
      : hasChinese(text) / text.length > 0.15 ? '含中文字符较多(视为非英文)'
      : !/[a-zA-Z]{3,}/.test(text) ? '不含英文单词'
      : '';
    if (skip) {
      console.info('[OmniTranslator] 跳过翻译(' + skip + '):', String(text).slice(0, 40));
      return text;
    }
    const result = await translate(text);
    if (!result.ok || !result.text || result.text === text) return text;
    return fixChinesePunctuation(result.text);
  };

  return { isEnglish, fixChinesePunctuation, auto };
})();

// ============================================================
// 全局：OmniExporter — 一键聚合复制（文本 / JSON 全字段）
// 所有平台共用；定义在顶层（不依赖各平台 IIFE 内的 Utils）
// ============================================================
const OmniExporter = (function () {
  'use strict';

  // 自带复制：GM_setClipboard 优先，navigator.clipboard 兜底
  const copy = async (text) => {
    if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; }
    await navigator.clipboard.writeText(text);
  };

  // 全字段 JSON：保留 data 对象全部可枚举字段（含空值，保证完整性）
  const toJSON = (data) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch (e) {
      console.error('[OmniExporter] JSON 序列化失败:', e);
      return JSON.stringify({ error: '序列化失败', message: String(e) }, null, 2);
    }
  };

  const STYLE_ID = 'omni-exporter-style';
  const CSS = `
    .footer { flex-wrap: wrap; }
    .copy-group { display: inline-flex; align-items: center; gap: 6px; }
    .fmt-toggle { display: inline-flex; border: 1px solid var(--border-inline); border-radius: 8px; overflow: hidden; background: var(--bg-btn-icon); flex-shrink: 0; }
    .fmt-btn { border: 0; background: transparent; color: var(--text-sub); font-size: 11px; font-weight: 600; padding: 6px 9px; cursor: pointer; line-height: 1; font-family: inherit; transition: background .15s ease, color .15s ease; }
    .fmt-btn.active { background: #0a84ff; color: #fff; }
    .fmt-btn:not(.active):hover { background: var(--bg-btn-icon-hover); color: var(--text-main); }
  `;

  const getFmt = () => (typeof GM_getValue === 'function') ? GM_getValue('omni_export_format', 'text') : 'text';
  const setFmt = (v) => { if (typeof GM_setValue === 'function') GM_setValue('omni_export_format', v); };

  // 在面板 footer 内注入「文本 | JSON」切换器，并接管复制按钮
  // toText: 该平台已有的 toOutputText(data) 函数
  const install = (shadow, data, toText) => {
    const copyBtn = shadow.querySelector('.copy-button');
    if (!copyBtn) return;
    // 防重复绑定（同一 shadow 二次 bind 时跳过）
    if (copyBtn.dataset.omniBound === '1') return;
    copyBtn.dataset.omniBound = '1';

    const footer = copyBtn.closest('.footer') || copyBtn.parentNode;

    const group = document.createElement('div');
    group.className = 'copy-group';

    const toggle = document.createElement('div');
    toggle.className = 'fmt-toggle';
    const btnText = document.createElement('button');
    btnText.type = 'button'; btnText.className = 'fmt-btn'; btnText.textContent = '文本';
    const btnJson = document.createElement('button');
    btnJson.type = 'button'; btnJson.className = 'fmt-btn'; btnJson.textContent = 'JSON';
    toggle.appendChild(btnText);
    toggle.appendChild(btnJson);

    footer.insertBefore(group, copyBtn);
    group.appendChild(toggle);
    group.appendChild(copyBtn);

    let fmt = getFmt();
    const applyFmt = () => {
      btnText.classList.toggle('active', fmt === 'text');
      btnJson.classList.toggle('active', fmt === 'json');
      const span = copyBtn.querySelector('span');
      if (span) span.textContent = fmt === 'json' ? '复制JSON' : '复制信息';
    };
    applyFmt();

    btnText.addEventListener('click', () => { fmt = 'text'; setFmt('text'); applyFmt(); });
    btnJson.addEventListener('click', () => { fmt = 'json'; setFmt('json'); applyFmt(); });

    copyBtn.addEventListener('click', async () => {
      const payload = fmt === 'json' ? toJSON(data) : (toText ? toText(data) : '');
      try {
        await copy(payload);
        copyBtn.classList.add('success');
        const span = copyBtn.querySelector('span');
        const old = span.textContent;
        span.textContent = fmt === 'json' ? '已复制JSON' : '已复制';
        setTimeout(() => { copyBtn.classList.remove('success'); span.textContent = old; }, 1800);
      } catch (e) {
        console.error('[OmniExporter] 复制失败:', e);
      }
    });

    // 注入样式（每个 shadow 仅一次）
    if (shadow.querySelector('style.' + STYLE_ID) === null) {
      const st = document.createElement('style');
      st.className = STYLE_ID;
      st.textContent = CSS;
      shadow.appendChild(st);
    }
  };

  return { copy, toJSON, install };
})();


// ============================================================
// OmniConfig — 全局配置面板（免改源码填 Token / 翻译密钥）
// 独立于 6 平台 IIFE：右下角浮动齿轮按钮 → 弹窗填表 → 存 GM 存储并实时写入运行时 config
// ============================================================
const OmniConfig = (function () {
  'use strict';
  const GH_KEY = 'omni_github_config';
  const TR_KEY = 'omni_translate_config';
  const ENGINES = ['baidu', 'tencent', 'google'];
  const ENGINE_LABEL = { baidu: '百度', tencent: '腾讯云', google: 'Google' };

  const get = (k, d) => (typeof GM_getValue === 'function') ? GM_getValue(k, d) : d;
  const set = (k, v) => { if (typeof GM_setValue === 'function') GM_setValue(k, v); };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const defaultTranslate = () => ({
    engines: ENGINES.slice(),
    baidu: { appid: '', secret: '' },
    tencent: { secretId: '', secretKey: '' },
    timeouts: { baidu: 8000, tencent: 8000, google: 8000 },
    retries: { baidu: 1, tencent: 1, google: 1 }
  });

  function readGithub() { return Object.assign({ token: '' }, get(GH_KEY, { token: '' })); }
  function readTranslate() {
    const d = defaultTranslate();
    const t = get(TR_KEY, null);
    if (t && typeof t === 'object') {
      if (Array.isArray(t.engines)) d.engines = t.engines;
      if (t.baidu) Object.assign(d.baidu, t.baidu);
      if (t.tencent) Object.assign(d.tencent, t.tencent);
      if (t.timeouts) Object.assign(d.timeouts, t.timeouts);
      if (t.retries) Object.assign(d.retries, t.retries);
    }
    return d;
  }

  // 把用户配置实时写入运行中的 config 对象（无需刷新页面）
  function applyToRuntime(g, t) {
    GITHUB_CONFIG.token = (g && g.token) || '';
    if (t && Array.isArray(t.engines)) TRANSLATE_CONFIG.engines = t.engines;
    if (t && t.baidu) Object.assign(TRANSLATE_CONFIG.baidu, t.baidu);
    if (t && t.tencent) Object.assign(TRANSLATE_CONFIG.tencent, t.tencent);
    if (t && t.timeouts) Object.assign(TRANSLATE_CONFIG.timeouts, t.timeouts);
    if (t && t.retries) Object.assign(TRANSLATE_CONFIG.retries, t.retries);
  }

  let _observer = null;

  // Google Play 等页面启用 Trusted Types，禁止 ShadowRoot.innerHTML 直接赋裸字符串。
  // 与 Google Play 提取器（trustedTypes.createPolicy('google-play-extractor')）采用同一已被验证的范式：
  // 创建 TrustedHTML 策略（同名受限时复用 GP 提取器策略），非 TT 页面（Steam/GitHub 等）回退原生 innerHTML。
  let _ttPolicy = null;
  let _ttInit = false;
  function omniTT(html) {
    if (!_ttInit) {
      _ttInit = true;
      if (typeof trustedTypes !== 'undefined') {
        try {
          _ttPolicy = trustedTypes.createPolicy('omni-config', { createHTML: (s) => s });
        } catch (e) {
          try { if (trustedTypes.getPolicyByName) _ttPolicy = trustedTypes.getPolicyByName('google-play-extractor'); } catch (e2) {}
        }
      }
    }
    return _ttPolicy ? _ttPolicy.createHTML(html) : html;
  }

  function build() {
    if (document.getElementById('omni-config-host')) return;
    const host = document.createElement('div');
    host.id = 'omni-config-host';
    document.documentElement.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const gh = readGithub();
    const tr = readTranslate();

    const engineChecks = ENGINES.map((e) =>
      '<label class="chk"><input type="checkbox" data-engine="' + e + '" ' + (tr.engines.indexOf(e) >= 0 ? 'checked' : '') + '> ' + ENGINE_LABEL[e] + '</label>'
    ).join('');

    const html = `
      <style>
        * { box-sizing: border-box; font-family: ${OMNI_FONT}; }
        .fab { position: fixed; right: 30px; bottom: 104px; width: 44px; height: 44px; border-radius: 50%;
               border: none; background: #0a84ff; color: #fff; font-size: 20px; cursor: pointer;
               box-shadow: 0 4px 14px rgba(0,0,0,.3); z-index: 2147483647; }
        .fab:hover { background: #0a6fd6; }
        .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.35); z-index: 2147483646; }
        .panel { position: fixed; right: 24px; bottom: 158px; width: 320px; max-height: 80vh; overflow: auto;
                 background: #fff; color: #1d1d1f; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,.3);
                 z-index: 2147483647; font-size: 13px; }
        .head { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px;
                border-bottom: 1px solid #eee; font-weight: 600; }
        .close { cursor: pointer; font-size: 18px; line-height: 1; color: #888; }
        .body { padding: 12px 14px; }
        section { margin-bottom: 14px; }
        h4 { margin: 0 0 8px; font-size: 13px; }
        label { display: block; margin: 8px 0 4px; color: #555; font-size: 12px; }
        input[type=text], input[type=password] { width: 100%; padding: 7px 9px; border: 1px solid #d0d0d5;
                 border-radius: 7px; font-size: 13px; }
        .engines { display: flex; gap: 14px; flex-wrap: wrap; }
        .chk { display: inline-flex; align-items: center; gap: 4px; margin: 0; color: #333; font-size: 13px; }
        .hint { margin: 6px 0 0; color: #999; font-size: 11px; line-height: 1.5; }
        .foot { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 14px; border-top: 1px solid #eee; }
        .btn-save, .btn-reset { padding: 7px 14px; border-radius: 7px; border: none; cursor: pointer; font-size: 13px; }
        .btn-save { background: #0a84ff; color: #fff; }
        .btn-reset { background: #f0f0f3; color: #555; }
        .hidden { display: none !important; }
      </style>
      <button class="fab" title="Omni Extractor 配置">⚙</button>
      <div class="backdrop hidden"></div>
      <div class="panel hidden">
        <div class="head">Omni Extractor 配置<a class="close" title="关闭">×</a></div>
        <div class="body">
          <section>
            <h4>GitHub API</h4>
            <label>Personal Access Token</label>
            <input id="cfg-gh-token" type="text" placeholder="ghp_xxx 或 github_pat_xxx" value="${esc(gh.token)}">
            <p class="hint">勾选 public_repo 权限；留空则匿名调用（60 次/小时）。</p>
          </section>
          <section>
            <h4>导出卡片</h4>
            <label>水印文字</label>
            <input id="cfg-watermark" type="text" maxlength="40" placeholder="留空则不显示水印" value="${esc(omniWatermark())}">
            <p class="hint">画在分享卡片底部；清空后保存即可去掉水印。</p>
          </section>
          <section>
            <h4>翻译引擎</h4>
            <div class="engines">${engineChecks}</div>
            <label>百度 appid</label>
            <input id="cfg-baidu-appid" type="text" value="${esc(tr.baidu.appid)}">
            <label>百度 secret</label>
            <input id="cfg-baidu-secret" type="password" value="${esc(tr.baidu.secret)}">
            <label>腾讯云 SecretId</label>
            <input id="cfg-tencent-id" type="text" value="${esc(tr.tencent.secretId)}">
            <label>腾讯云 SecretKey</label>
            <input id="cfg-tencent-key" type="password" value="${esc(tr.tencent.secretKey)}">
            <p class="hint">仅勾选且填写密钥的引擎会启用；Google 无需密钥、恒可用。</p>
          </section>
        </div>
        <div class="foot">
          <button class="btn-reset">重置</button>
          <button class="btn-save">保存</button>
        </div>
      </div>
    `;
    try {
      shadow.innerHTML = omniTT(html);
    } catch (e) {
      // 双重兜底：GP 等强制 TT 且策略创建异常时，用 DOMParser（非 TT sink）解析注入
      try {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const frag = document.createDocumentFragment();
        while (doc.head && doc.head.firstChild) frag.appendChild(doc.head.firstChild);
        while (doc.body && doc.body.firstChild) frag.appendChild(doc.body.firstChild);
        shadow.appendChild(frag);
        console.warn('[OmniConfig] 已用 DOMParser 兜底渲染', e && e.message);
      } catch (e2) {
        console.error('[OmniConfig] 面板渲染失败', e2);
      }
    }

    const fab = shadow.querySelector('.fab');
    const panel = shadow.querySelector('.panel');
    const backdrop = shadow.querySelector('.backdrop');
    const open = () => { panel.classList.remove('hidden'); backdrop.classList.remove('hidden'); fab.classList.add('hidden'); };
    const close = () => { panel.classList.add('hidden'); backdrop.classList.add('hidden'); fab.classList.remove('hidden'); };
    fab.addEventListener('click', open);
    backdrop.addEventListener('click', close);
    shadow.querySelector('.close').addEventListener('click', close);

    shadow.querySelector('.btn-save').addEventListener('click', () => {
      const token = shadow.querySelector('#cfg-gh-token').value.trim();
      const enabled = ENGINES.filter((e) => shadow.querySelector('[data-engine="' + e + '"]').checked);
      const g = { token };
      const t = {
        engines: enabled.length ? enabled : ['google'],
        baidu: { appid: shadow.querySelector('#cfg-baidu-appid').value.trim(), secret: shadow.querySelector('#cfg-baidu-secret').value.trim() },
        tencent: { secretId: shadow.querySelector('#cfg-tencent-id').value.trim(), secretKey: shadow.querySelector('#cfg-tencent-key').value.trim() },
        timeouts: { baidu: 8000, tencent: 8000, google: 8000 },
        retries: { baidu: 1, tencent: 1, google: 1 }
      };
      set(GH_KEY, g);
      set(TR_KEY, t);
      omniSetWatermark(shadow.querySelector('#cfg-watermark').value);
      applyToRuntime(g, t);
      const btn = shadow.querySelector('.btn-save');
      btn.textContent = '已保存 ✓';
      setTimeout(() => { btn.textContent = '保存'; }, 1500);
      console.info('[OmniConfig] 配置已保存并即时生效');
    });

    shadow.querySelector('.btn-reset').addEventListener('click', () => {
      set(GH_KEY, { token: '' });
      set(TR_KEY, null);
      omniSetWatermark(OMNI_WATERMARK_DEFAULT);
      shadow.querySelector('#cfg-watermark').value = OMNI_WATERMARK_DEFAULT;
      applyToRuntime({ token: '' }, defaultTranslate());
      shadow.querySelector('#cfg-gh-token').value = '';
      ENGINES.forEach((e) => { shadow.querySelector('[data-engine="' + e + '"]').checked = true; });
      shadow.querySelector('#cfg-baidu-appid').value = '';
      shadow.querySelector('#cfg-baidu-secret').value = '';
      shadow.querySelector('#cfg-tencent-id').value = '';
      shadow.querySelector('#cfg-tencent-key').value = '';
      const btn = shadow.querySelector('.btn-reset');
      btn.textContent = '已重置 ✓';
      setTimeout(() => { btn.textContent = '重置'; }, 1500);
    });
  }

  // 自愈：SPA（如 Google Play Angular）会在启动时替换/重建 body，导致一次性挂载的宿主节点被移除。
  // 用 MutationObserver 监听文档层变动，宿主一旦消失立即重建，保证齿轮在所有页面常驻。
  function ensureHost() {
    if (!document.body) return;
    if (document.getElementById('omni-config-host')) return;
    build();
    // body 可能被整体替换（新 body 是另一节点），重建后需在新 body 上重新挂观察
    if (_observer && document.body) {
      try { _observer.observe(document.body, { childList: true }); } catch (e) {}
    }
  }

  function startObserver() {
    if (_observer) return;
    if (!document.documentElement) return;
    _observer = new MutationObserver(() => { ensureHost(); });
    _observer.observe(document.documentElement, { childList: true });
    if (document.body) _observer.observe(document.body, { childList: true });
  }

  function mount() {
    ensureHost();
    startObserver();
  }

  return { mount, ensureHost };
})();

// 自启动：DOM 就绪后挂载浮动配置按钮（独立于 6 平台 IIFE）
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => OmniConfig.mount());
else OmniConfig.mount();


// ============================================================
// Steam Game Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'store.steampowered.com') return;
  console.log('[OmniExtractor] Running Steam Game Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'steam-game-extractor-host',
    STORAGE_THEME_KEY: 'steam_game_extractor_theme',
    DEBOUNCE_DELAY: 400,
    API_URL: 'https://store.steampowered.com/api/appdetails',
    REVIEW_API_URL: 'https://store.steampowered.com/appreviews',
    API_TIMEOUT: 8000,
    MAX_SCREENSHOTS: 12
  };

  // ══════════════════════════════════════════════
  // Module 1b: I18N_DICT
  // ══════════════════════════════════════════════
  const I18N_DICT = {
    developer: ['developer', 'developers', '\u5f00\u53d1\u8005', '\u958b\u767a\u8005', '\uac1c\ubc1c\uc790'],
    publisher: ['publisher', 'publishers', '\u53d1\u884c\u5546', '\u767c\u884c\u5546', '\ubc30\ud3ec\uc790'],
    systemReq: ['system requirements', '\u7cfb\u7edf\u9700\u6c42', '\u30b7\u30b9\u30c6\u30e0\u8981\u4ef6', '\uc2dc\uc2a4\ud15c \uc694\uad6c'],
    achievements: ['achievements', '\u6210\u5c31', '\u5b9f\u7e3e', '\uc5c5\uc801'],
    dlc: ['dlc', 'downloadable content', '\u53ef\u4e0b\u8f7d\u5185\u5bb9', '\u8ffd\u52a0\u5185\u5bb9'],
    about: ['about this game', '\u5173\u4e8e\u8fd9\u6b3e\u6e38\u620f', '\u6982\u8981'],
    tags: ['popular tags', '\u6807\u7b7e', '\u30bf\u30b0', '\ud0dc\uadf8']
  };

  // ══════════════════════════════════════════════
  // Module 2: STATE
  // ══════════════════════════════════════════════
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null };

  // ══════════════════════════════════════════════
  // Module 3: Utils
  // ══════════════════════════════════════════════
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    decodeEntities: (html) => { const el = document.createElement('textarea'); el.innerHTML = html; return el.value; },
    stripHtml: (html) => {
      if (!html) return '';
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      return Utils.clean(tmp.textContent || tmp.innerText || '');
    },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>',
      steam: '<path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 3b: TRANSLATE_MAP + Translation helpers
  // ══════════════════════════════════════════════
  const GENRE_MAP = {
    'action': '\u52a8\u4f5c', 'adventure': '\u5192\u9669', 'rpg': '\u89d2\u8272\u626e\u6f14',
    'strategy': '\u7b56\u7565', 'simulation': '\u6a21\u62df', 'sports': '\u4f53\u80b2',
    'racing': '\u8d5b\u8f66', 'puzzle': '\u89e3\u8c1c', 'shooter': '\u5c04\u51fb',
    'fighting': '\u683c\u6597', 'horror': '\u6050\u6016', 'survival': '\u751f\u5b58',
    'open world': '\u5f00\u653e\u4e16\u754c', 'sandbox': '\u6c99\u76d2',
    'platformer': '\u5e73\u53f0\u8df3\u8dc3', 'stealth': '\u6f5c\u884c',
    'mmorpg': '\u5927\u578b\u591a\u4eba\u5728\u7ebf', 'mmo': 'MMO',
    'indie': '\u72ec\u7acb\u6e38\u620f', 'casual': '\u4f11\u95f2',
    'arcade': '\u8857\u673a', 'card': '\u5361\u724c', 'board': '\u684c\u6e38',
    'music': '\u97f3\u4e50', 'rhythm': '\u97f3\u5f8b', 'party': '\u6d3e\u5bf9',
    'singleplayer': '\u5355\u4eba', 'multiplayer': '\u591a\u4eba',
    'online multiplayer': '\u5728\u7ebf\u591a\u4eba', 'co-op': '\u5408\u4f5c',
    'fps': 'FPS', 'tps': 'TPS', 'rts': 'RTS', 'moba': 'MOBA',
    'roguelike': 'Roguelike', 'metroidvania': '\u94f6\u6cb3\u6076\u9b54\u57ce',
    'hack and slash': '\u780d\u6740', 'visual novel': '\u89c6\u89c9\u5c0f\u8bf4',
    'dating sim': '\u604b\u7231\u6a21\u62df', 'city builder': '\u57ce\u5e02\u5efa\u9020',
    'tower defense': '\u5854\u9632', 'battle royale': '\u5927\u9003\u6740',
    'souls-like': '\u9b42\u7cfb', 'early access': '\u62a2\u5148\u4f53\u9a8c',
    'free to play': '\u514d\u8d39\u6e38\u620f', 'anime': '\u52a8\u6f2b',
    'fantasy': '\u5947\u5e7b', 'sci-fi': '\u79d1\u5e7b',
    'pixel graphics': '\u50cf\u7d20\u56fe\u5f62', 'story rich': '\u4e30\u5bcc\u6545\u4e8b',
    'difficult': '\u56f0\u96be', 'relaxing': '\u653e\u677e',
    'exploration': '\u63a2\u7d22', 'crafting': '\u5236\u4f5c',
    'building': '\u5efa\u9020', 'first-person': '\u7b2c\u4e00\u4eba\u79f0',
    'third-person': '\u7b2c\u4e09\u4eba\u79f0', '2d': '2D', '3d': '3D',
    'turn-based': '\u56de\u5408\u5236', 'real-time': '\u5373\u65f6',
    'pvp': 'PvP', 'pve': 'PvE', 'looter': '\u62a2\u52ab',
    'narrative': '\u53d9\u4e8b', 'atmospheric': '\u6c1b\u56f4\u611f',
    'dark': '\u6697\u9ed1', 'comedy': '\u559c\u5267',
    'point & click': '\u70b9\u51fb\u89e3\u8c1c', 'hidden object': '\u5bfb\u7269',
    'educational': '\u6559\u80b2', 'family friendly': '\u5bb6\u5ead\u53cb\u597d',
    'massively multiplayer': '\u5927\u578b\u591a\u4eba', 'local multiplayer': '\u672c\u5730\u591a\u4eba',
    'controller': '\u624b\u67c4\u652f\u6301', 'vr': 'VR'
  };

  const LANG_MAP = {
    'english': '\u82f1\u8bed', 'french': '\u6cd5\u8bed', 'german': '\u5fb7\u8bed',
    'spanish - spain': '\u897f\u73ed\u7259\u8bed', 'spanish - latin america': '\u62c9\u7f8e\u897f\u8bed',
    'italian': '\u610f\u5927\u5229\u8bed', 'portuguese - brazil': '\u5df4\u897f\u8461\u8404\u7259\u8bed',
    'portuguese': '\u8461\u8404\u7259\u8bed', 'russian': '\u4fc4\u8bed',
    'japanese': '\u65e5\u8bed', 'korean': '\u97e9\u8bed',
    'simplified chinese': '\u7b80\u4f53\u4e2d\u6587', 'traditional chinese': '\u7e41\u4f53\u4e2d\u6587',
    'arabic': '\u963f\u62c9\u4f2f\u8bed', 'dutch': '\u8377\u5170\u8bed',
    'turkish': '\u571f\u8033\u5176\u8bed', 'polish': '\u6ce2\u5170\u8bed',
    'swedish': '\u745e\u5178\u8bed', 'danish': '\u4e39\u9ea6\u8bed',
    'norwegian': '\u632a\u5a01\u8bed', 'finnish': '\u82ac\u5170\u8bed',
    'thai': '\u6cf0\u8bed', 'vietnamese': '\u8d8a\u5357\u8bed',
    'indonesian': '\u5370\u5c3c\u8bed', 'malay': '\u9a6c\u6765\u8bed',
    'hindi': '\u5370\u5730\u8bed', 'ukrainian': '\u4e4c\u514b\u5170\u8bed',
    'czech': '\u6377\u514b\u8bed', 'hungarian': '\u5308\u7259\u5229\u8bed',
    'romanian': '\u7f57\u9a6c\u5c3c\u4e9a\u8bed', 'greek': '\u5e0c\u814a\u8bed',
    'hebrew': '\u5e0c\u4f2d\u6765\u8bed', 'bulgarian': '\u4fdd\u52a0\u5229\u4e9a\u8bed',
    'serbian': '\u585e\u5c14\u7ef4\u4e9a\u8bed', 'croatian': '\u514b\u7f57\u5730\u4e9a\u8bed',
    'slovak': '\u65af\u6d1b\u4f10\u514b\u8bed', 'lithuanian': '\u7acb\u9676\u5b9b\u8bed',
    'latvian': '\u62c9\u8131\u7ef4\u4e9a\u8bed', 'estonian': '\u7231\u6c99\u5c3c\u4e9a\u8bed',
    'slovenian': '\u65af\u6d1b\u6587\u5c3c\u4e9a\u8bed', 'persian': '\u6ce2\u65af\u8bed',
    'urdu': '\u4e4c\u5c14\u90fd\u8bed', 'bengali': '\u5b5f\u52a0\u62c9\u8bed',
    'tamil': '\u6cf0\u7c73\u5c14\u8bed', 'telugu': '\u6cf0\u5362\u56fa\u8bed',
    'filipino': '\u83f2\u5f8b\u5bbe\u8bed', 'kazakh': '\u54c8\u8428\u514b\u8bed',
    'afrikaans': '\u5357\u975e\u8377\u5170\u8bed', 'belarusian': '\u767d\u4fc4\u7f57\u65af\u8bed',
    'catalan': '\u52a0\u6cf0\u7f57\u5c3c\u4e9a\u8bed', 'irish': '\u7231\u5c14\u5170\u8bed',
    'welsh': '\u5a01\u5c14\u58eb\u8bed', 'icelandic': '\u51b0\u5c9b\u8bed',
    'mongolian': '\u8499\u53e4\u8bed', 'georgian': '\u683c\u9c81\u5409\u4e9a\u8bed',
    'armenian': '\u4e9a\u7f8e\u5c3c\u4e9a\u8bed', 'azerbaijani': '\u963f\u585e\u62dc\u7586\u8bed'
  };

  const translateGenre = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim();
    return GENRE_MAP[lower] || text;
  };

  const translateLang = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim().replace(/\*$/, '').trim();
    return LANG_MAP[lower] || text;
  };



  // ══════════════════════════════════════════════
  // Module 4: SteamExtractor (PlatformExtractor)
  // ══════════════════════════════════════════════
  // Triple-source extraction:
  //   Source 1 — Steam Store API (/api/appdetails?appids=XXX)
  //   Source 2 — Review API (/appreviews/XXX?json=1)
  //   Source 3 — DOM Scraping (community user tags as fallback)
  const SteamExtractor = {
    _apiData: null,
    _reviewData: null,
    _d: null,

    _getAppId() {
      try {
        const match = location.pathname.match(/\/app\/(\d+)/);
        return match ? match[1] : '';
      } catch { return ''; }
    },

    _getLocale() {
      try {
        const params = new URLSearchParams(location.search);
        return params.get('l') || 'schinese';
      } catch { return 'schinese'; }
    },

    async _fetchApiData() {
      const appId = this._getAppId();
      const locale = this._getLocale();
      if (!appId) return null;
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'GET',
          url: `${CONFIG.API_URL}?appids=${appId}&l=${locale}`,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
          },
          timeout: CONFIG.API_TIMEOUT,
          onload: (resp) => {
            try {
              const j = JSON.parse(resp.responseText);
              if (j && j[appId] && j[appId].success) {
                resolve(j[appId].data);
              } else { resolve(null); }
            } catch { resolve(null); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    async _fetchReviewData() {
      const appId = this._getAppId();
      if (!appId) return null;
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'GET',
          url: `${CONFIG.REVIEW_API_URL}/${appId}?json=1&language=all&purchase_type=all`,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
          },
          timeout: CONFIG.API_TIMEOUT,
          onload: (resp) => {
            try {
              const j = JSON.parse(resp.responseText);
              if (j && j.success && j.query_summary) {
                resolve(j.query_summary);
              } else { resolve(null); }
            } catch { resolve(null); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    _extractFromDom() {
      const r = {};
      const tagEls = document.querySelectorAll('.app_tag');
      if (tagEls.length > 0) {
        const tags = [...tagEls]
          .map(el => Utils.clean(el.textContent))
          .filter(t => t && t.length > 0 && t.length < 40);
        if (tags.length > 0) r.userTags = [...new Set(tags)].slice(0, 10);
      }
      const headerImg = document.querySelector('.game_header_image img, #gameHeaderImage');
      if (headerImg) r.headerImageFallback = headerImg.currentSrc || headerImg.src || '';
      return r;
    },

    getName() { return this._d?.name || '\u2014'; },
    getDeveloper() { return this._d?.developer || '\u2014'; },
    getPublisher() { return this._d?.publisher || '\u2014'; },
    getPrice() { return this._d?.priceDisplay || '\u2014'; },
    getOriginalPrice() { return this._d?.originalPrice || ''; },
    getDiscount() { return this._d?.discount || ''; },
    getDescription() { return this._d?.description || ''; },
    getAboutGame() { return this._d?.aboutGame || ''; },
    getReleaseDate() { return this._d?.releaseDate || '\u2014'; },
    getGenres() { return this._d?.genres || []; },
    getUserTags() { return this._d?.userTags || []; },
    getReviewScore() { return this._d?.reviewScoreDisplay || '\u6682\u65e0\u8bc4\u5206'; },
    getReviewCount() { return this._d?.reviewCount || ''; },
    getReviewPercent() { return this._d?.reviewPercent || ''; },
    getPlatforms() { return this._d?.platforms || '\u2014'; },
    getSystemRequirements() { return this._d?.systemRequirements || ''; },
    getHeaderImageUrl() { return this._d?.headerImageUrl || ''; },
    getIconUrl() { return this._d?.iconUrl || ''; },
    getLanguages() { return this._d?.languages || ''; },
    getAchievementCount() { return this._d?.achievementCount || ''; },
    getDlcCount() { return this._d?.dlcCount || ''; },
    getIsFree() { return this._d?.isFree || false; },
    getOnSale() { return this._d?.onSale || false; },
    getAppId() { return this._d?.appId || ''; },
    getPageUrl() { return this._d?.pageUrl || location.href.split('?')[0]; },
    getIsEarlyAccess() { return this._d?.isEarlyAccess || false; },

    async run() {
      const appId = this._getAppId();
      const [apiData, reviewData] = await Promise.all([
        this._fetchApiData(),
        this._fetchReviewData()
      ]);
      const domData = this._extractFromDom();

      this._apiData = apiData;
      this._reviewData = reviewData;

      const d = {};
      d.appId = appId;

      d.name = apiData?.name
        || document.querySelector('#appHubAppName')?.textContent
        || document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.split(' on Steam')[0]?.trim()
        || '\u672a\u8bc6\u522b\u6e38\u620f';

      d.developer = (apiData?.developers && apiData.developers.length > 0)
        ? apiData.developers.join(', ') : '\u672a\u5c55\u793a';
      d.publisher = (apiData?.publishers && apiData.publishers.length > 0)
        ? apiData.publishers.join(', ') : d.developer;

      const priceOverview = apiData?.price_overview;
      if (priceOverview) {
        d.priceDisplay = priceOverview.final_formatted || '';
        d.originalPrice = priceOverview.initial_formatted || '';
        d.isFree = false;
        if (priceOverview.discount_percent > 0) {
          d.discount = `-${priceOverview.discount_percent}%`;
          d.onSale = true;
          if (priceOverview.final === 0) {
            d.priceDisplay = '\u514d\u8d39';
            d.isFree = true;
          }
        } else {
          d.discount = '';
          d.onSale = false;
        }
      } else {
        const isFreeToPlay = apiData?.is_free === true;
        d.priceDisplay = isFreeToPlay ? '\u514d\u8d39' : '\u672a\u5c55\u793a';
        d.originalPrice = '';
        d.discount = '';
        d.isFree = isFreeToPlay;
        d.onSale = false;
      }

      d.description = apiData?.short_description || '';
      if (d.description.length > 300) {
        d.description = d.description.slice(0, 297) + '...';
      }

      d.aboutGame = '';
      if (apiData?.about_the_game) {
        const stripped = Utils.stripHtml(apiData.about_the_game);
        d.aboutGame = stripped.length > 400 ? stripped.slice(0, 397) + '...' : stripped;
      }

      d.releaseDate = apiData?.release_date?.date || '';
      d.isEarlyAccess = !!apiData?.release_date?.coming_soon;

      const apiGenres = (apiData?.genres || []).map(g => translateGenre(g.description)).filter(Boolean);
      d.userTags = (domData.userTags || []).map(t => translateGenre(t)).filter(Boolean);
      const allTags = [...new Set([...apiGenres, ...d.userTags])].slice(0, 8);
      d.genres = allTags;

      if (reviewData) {
        const total = reviewData.total_reviews || 0;
        const positive = reviewData.total_positive || 0;
        const scoreDesc = reviewData.review_score_desc || '';
        d.reviewCount = total > 0 ? `${total.toLocaleString()}` : '';
        d.reviewPercent = total > 0 ? `${Math.round(positive / total * 100)}%` : '';
        d.reviewScoreDisplay = total > 0 ? (scoreDesc || `${d.reviewPercent} \u597d\u8bc4`) : '\u6682\u65e0\u8bc4\u5206';
      } else {
        d.reviewCount = '';
        d.reviewPercent = '';
        d.reviewScoreDisplay = '\u6682\u65e0\u8bc4\u5206';
      }

      const plats = [];
      if (apiData?.platforms?.windows) plats.push('Windows');
      if (apiData?.platforms?.mac) plats.push('macOS');
      if (apiData?.platforms?.linux) plats.push('Linux');
      d.platforms = plats.length > 0 ? plats.join(', ') : '\u672a\u5c55\u793a';

      d.systemRequirements = '';
      if (apiData?.pc_requirements?.minimum) {
        const req = Utils.stripHtml(apiData.pc_requirements.minimum);
        d.systemRequirements = req.length > 300 ? req.slice(0, 297) + '...' : req;
      }

      d.headerImageUrl = apiData?.header_image || domData.headerImageFallback || '';
      d.iconUrl = d.headerImageUrl;

      d.screenshots = (apiData?.screenshots || [])
        .map(s => s.path_full || s.path_thumbnail || '')
        .filter(Boolean)
        .slice(0, CONFIG.MAX_SCREENSHOTS);

      if (apiData?.supported_languages) {
        const langStr = Utils.stripHtml(apiData.supported_languages);
        const langList = langStr.split(/[,\uff0c;]/).map(l => l.trim()).filter(Boolean);
        d.languages = langList.map(l => translateLang(l)).join('\u3001');
      } else {
        d.languages = '';
      }

      d.achievementCount = apiData?.achievements?.total
        ? String(apiData.achievements.total) : '';

      d.dlcCount = apiData?.dlc && apiData.dlc.length > 0
        ? String(apiData.dlc.length) : '';

      d.pageUrl = `https://store.steampowered.com/app/${appId}/`;

      this._d = d;

      console.log('[SteamExtractor] API:', apiData ? 'OK' : 'MISS');
      console.log('[SteamExtractor] Review:', reviewData ? 'OK' : 'MISS');
      console.log('[SteamExtractor] DOM tags:', domData.userTags?.length || 0);

      return d;
    },

    toOutputText(d) {
      const parts = [];
      const core = [
        `\u6e38\u620f\u540d\u79f0\uff1a${d.name}`,
        `\u5f00\u53d1\u8005\uff1a${d.developer}`,
        d.publisher !== d.developer ? `\u53d1\u884c\u5546\uff1a${d.publisher}` : '',
        `\u7c7b\u522b\uff1a${d.genres.length > 0 ? d.genres.join('\u3001') : '\u672a\u5c55\u793a'}`,
        `\u4ef7\u683c\uff1a${d.priceDisplay}${d.originalPrice ? ` (\u539f\u4ef7 ${d.originalPrice}${d.discount ? ` ${d.discount}` : ''})` : ''}`,
        `\u8bc4\u5206\uff1a${d.reviewScoreDisplay}${d.reviewCount ? ` (${d.reviewCount} \u6761\u8bc4\u6d4b)` : ''}`,
        `\u5e73\u53f0\uff1a${d.platforms}`,
        d.releaseDate ? `\u53d1\u5e03\u65e5\u671f\uff1a${d.releaseDate}` : '',
        d.achievementCount ? `\u6210\u5c31\u6570\u91cf\uff1a${d.achievementCount}` : '',
        d.dlcCount ? `DLC \u6570\u91cf\uff1a${d.dlcCount}` : ''
      ].filter(Boolean);
      parts.push(core.join('\n'));

      if (d.description) parts.push(`\u6e38\u620f\u7b80\u4ecb\uff1a${d.description}`);
      if (d.aboutGame && d.aboutGame !== d.description) parts.push(`\u8be6\u7ec6\u4ecb\u7ecd\uff1a${d.aboutGame}`);

      if (d.languages) {
        const langList = d.languages.split('\u3001').slice(0, 20);
        parts.push(`\u652f\u6301\u8bed\u8a00\uff1a${langList.join('\u3001')}${d.languages.split('\u3001').length > 20 ? '\u7b49' : ''}`);
      }

      parts.push(`App ID\uff1a${d.appId || '\u672a\u8bc6\u522b'}\n\u7cbe\u7b80\u94fe\u63a5\uff1a${d.pageUrl}`);

      return parts.join('\n\n');
    }
  };

  // ══════════════════════════════════════════════
  // Module 5: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return `
        :host { all: initial; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --steam-blue: #1a9fff; --steam-blue-hover: #47b2ff; --steam-green: #4c6b22; --steam-green-bg: rgba(76, 107, 34, 0.12);
          --steam-orange: #ff9500; --steam-orange-bg: rgba(255, 149, 0, 0.12);
          --steam-red: #ff3b30; --steam-red-bg: rgba(255, 59, 48, 0.12);
          --discount-green: #4c6b22;
        }
        :host(.dark) {
          --bg-panel: rgba(22, 22, 23, 0.94); --bg-card: #2a2a2e; --text-main: #c7d5e0; --text-sub: #8f98a0;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #c7d5e0; --shadow-panel: 0 24px 64px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08);
          --steam-blue: #1a9fff; --steam-blue-hover: #47b2ff; --steam-green: #a4d007; --steam-green-bg: rgba(164, 208, 7, 0.15);
          --steam-orange: #ff9f0a; --steam-orange-bg: rgba(255, 159, 10, 0.15);
          --steam-red: #ff453a; --steam-red-bg: rgba(255, 69, 58, 0.15);
          --discount-green: #a4d007;
        }

        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff; background: linear-gradient(135deg, #1b2838, #2a475e);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.12);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); background: linear-gradient(135deg, #2a475e, #66c0f4); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: currentColor; }
        .launcher[hidden] { display: none; }

        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }

        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }

        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }

        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }

        .identity { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 64px; height: 64px; object-fit: cover; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

        h1 { margin: 0 0 2px; font-size: 17px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .developer { margin: 0; font-size: 12px; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }
        .genre-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
        .genre-chip { padding: 2px 7px; background: var(--steam-blue); color: #fff; border-radius: 4px; font-size: 9px; font-weight: 500; }

        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }

        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; word-break: break-word; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }

        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }

        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--steam-blue); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }

        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--steam-blue); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }

        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

        .apple-action-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
        .apple-action-btn.success, .mini-copy-btn.success {
          color: var(--steam-green) !important; background: var(--steam-green-bg) !important; transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        .section { margin-top: 14px; }
        .section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
        h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text-sub); }

        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--steam-blue); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--steam-blue-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: var(--steam-green) !important; }
        .copy-button svg { width: 14px; height: 14px; }

        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--steam-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--steam-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--steam-green) !important; background: var(--steam-green-bg) !important; }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }

        .discount-badge { display: inline-flex; padding: 2px 6px; background: var(--discount-green); color: #fff; border-radius: 4px; font-size: 11px; font-weight: 700; margin-right: 6px; }
        .original-price { text-decoration: line-through; color: var(--text-sub); font-size: 11px; font-weight: 400; }
        .early-access-badge { display: inline-flex; padding: 2px 8px; background: var(--steam-orange); color: #fff; border-radius: 4px; font-size: 9px; font-weight: 600; margin-top: 4px; }

        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },

    build(data) {
      const hasGenres = data.genres && data.genres.length > 0;
      const hasDesc = data.description && data.description.length > 0;
      const hasAbout = data.aboutGame && data.aboutGame.length > 0 && data.aboutGame !== data.description;
      const hasAchievements = !!data.achievementCount;
      const hasDlc = !!data.dlcCount;
      const hasLanguages = data.languages && data.languages.length > 0;

      const genreChipsHtml = hasGenres
        ? data.genres.slice(0, 4).map(g => `<span class="genre-chip">${Utils.escapeHtml(g)}</span>`).join('')
        : '';

      const priceDisplayHtml = data.onSale
        ? `<span class="discount-badge">${Utils.escapeHtml(data.discount)}</span>${Utils.escapeHtml(data.priceDisplay)}<br><span class="original-price">${Utils.escapeHtml(data.originalPrice)}</span>`
        : Utils.escapeHtml(data.priceDisplay);

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/></svg></button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px;"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/></svg> Steam Game Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.headerImageUrl ? `<img class="app-icon" src="${Utils.escapeHtml(data.headerImageUrl)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#1b2838,#2a475e);color:#66c0f4;font-size:24px;font-weight:700;border-radius:4px;width:64px;height:64px;">${Utils.escapeHtml(data.name.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.name)}</h1>
                <p class="developer">${Utils.escapeHtml(data.developer)}</p>
                <span class="id-chip">AppID ${Utils.escapeHtml(data.appId || '\u2014')}</span>
                ${data.isEarlyAccess ? '<span class="early-access-badge">\u62a2\u5148\u4f53\u9a8c</span>' : ''}
                <button class="apple-action-btn name-copy-btn" type="button" title="\u590d\u5236\u6e38\u620f\u540d\u79f0">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            <div class="metrics">

              <div class="metric">
                <label>\u8bc4\u5206</label>
                <span class="content-span">${Utils.escapeHtml(data.reviewScoreDisplay)}</span>
                ${data.reviewCount ? `<span class="sub-span">${Utils.escapeHtml(data.reviewCount)} \u6761\u8bc4\u6d4b</span>` : ''}
                <button class="apple-action-btn review-copy-btn" type="button" title="\u590d\u5236\u8bc4\u5206">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u4ef7\u683c</label>
                <span class="content-span">${priceDisplayHtml}</span>
                ${data.isFree ? `<span class="sub-span" style="color:var(--discount-green);">\u514d\u8d39\u6e38\u620f</span>` : ''}
                <button class="apple-action-btn price-copy-btn" type="button" title="\u590d\u5236\u4ef7\u683c">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u5f00\u53d1\u8005</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.developer)}</span>
                <button class="apple-action-btn dev-copy-btn" type="button" title="\u590d\u5236\u5f00\u53d1\u8005">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u53d1\u884c\u5546</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.publisher)}</span>
                <button class="apple-action-btn pub-copy-btn" type="button" title="\u590d\u5236\u53d1\u884c\u5546">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u53d1\u5e03\u65e5\u671f</label>
                <span class="content-span">${Utils.escapeHtml(data.releaseDate)}</span>
                <button class="apple-action-btn date-copy-btn" type="button" title="\u590d\u5236\u53d1\u5e03\u65e5\u671f">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u5e73\u53f0</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.platforms)}</span>
                <button class="apple-action-btn platform-copy-btn" type="button" title="\u590d\u5236\u5e73\u53f0">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${hasAchievements ? `
              <div class="metric">
                <label>\u6210\u5c31</label>
                <span class="content-span">${Utils.escapeHtml(data.achievementCount)} \u4e2a</span>
                <button class="apple-action-btn ach-copy-btn" type="button" title="\u590d\u5236\u6210\u5c31\u6570">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasDlc ? `
              <div class="metric">
                <label>DLC</label>
                <span class="content-span">${Utils.escapeHtml(data.dlcCount)} \u4e2a</span>
                <button class="apple-action-btn dlc-copy-btn" type="button" title="\u590d\u5236DLC\u6570\u91cf">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasGenres ? `
              <div class="metric">
                <label>\u6e38\u620f\u7c7b\u578b</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.genres.join('\u3001'))}</span>
                <button class="apple-action-btn genre-copy-btn" type="button" title="\u590d\u5236\u6e38\u620f\u7c7b\u578b">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasLanguages ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u652f\u6301\u8bed\u8a00</label>
                <p class="desc-text lang-text">${Utils.escapeHtml(data.languages)}</p>
              </div>` : ''}

              ${hasDesc ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u6e38\u620f\u7b80\u4ecb</label>
                <p class="desc-text app-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              ${hasAbout ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u8be6\u7ec6\u4ecb\u7ecd</label>
                <p class="desc-text about-text">${Utils.escapeHtml(data.aboutGame)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>\u7cbe\u7b80\u94fe\u63a5 (\u60ac\u505c\u624b\u673a\u626b\u7801)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">\u624b\u673a\u76f8\u673a\u626b\u7801</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>\u590d\u5236\u4fe1\u606f</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="\u590d\u5236\u5206\u4eab\u56fe\u7247\u5230\u526a\u8d34\u677f">${Utils.getIcon('image')}<span>\u590d\u5236\u56fe\u7247</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="\u5bfc\u51fa\u5206\u4eab\u56fe\u7247">${Utils.getIcon('download')}<span>\u5bfc\u51fa</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="\u5207\u6362\u6df1\u6d45\u4e3b\u9898"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 7: ShareCard
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      const base = await this._render(data);
      return omniAppendNoteCard(base, STATE.customNote);
    },

    async _render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.headerImageUrl);
      const qrCvs = await genQR(data.pageUrl);

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = !!data.description;
      const hasAbout = data.aboutGame && data.aboutGame.length > 0 && data.aboutGame !== data.description;
      const hasGenres = data.genres && data.genres.length > 0;
      const hasLangs = data.languages && data.languages.length > 0;

      const tmpC = document.createElement('canvas').getContext('2d');
      let estH = 44 + 110 + 28 + 1 + 20;
      const baseRows = 3;
      const extraCards = (data.achievementCount ? 1 : 0) + (data.dlcCount ? 1 : 0);
      const totalRows = baseRows + Math.ceil(extraCards / 2);
      estH += 86 * totalRows + gap * (totalRows - 1) + 28 + 1 + 20;
      if (hasLangs) {
        tmpC.font = `13px ${F}`;
        const lLines = wrapText(tmpC, data.languages, W - pad * 2);
        estH += 24 + Math.min(lLines.length, 4) * 20 + (lLines.length > 4 ? 20 : 0) + 28;
      }
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 5) * 22 + (dLines.length > 5 ? 22 : 0) + 28;
      }
      if (hasAbout) {
        tmpC.font = `13px ${F}`;
        const aLines = wrapText(tmpC, data.aboutGame, W - pad * 2);
        estH += 24 + Math.min(aLines.length, 4) * 20 + (aLines.length > 4 ? 20 : 0) + 28;
      }
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', blue: '#1a9fff', green: '#4c6b22',
        orange: '#ff9500', gradientStart: '#1b2838', gradientEnd: '#2a475e'
      };

      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR); ctx.fill();
      ctx.save(); rr(ctx, 0, 0, W, estH, cardR); ctx.clip();

      y = 44;

      const iconS = 110, iconR = 8, iconX = pad;
      if (iconImg) {
        ctx.save(); rr(ctx, iconX, y, iconS, iconS, iconR); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(iconX, y, iconX + iconS, y + iconS);
        grad.addColorStop(0, C.gradientStart); grad.addColorStop(1, C.gradientEnd);
        ctx.fillStyle = grad; rr(ctx, iconX, y, iconS, iconS, iconR); ctx.fill();
        ctx.fillStyle = '#66c0f4'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.name).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;
      const maxTextW = W - tx - pad;

      ctx.fillStyle = C.main; ctx.font = `bold 28px ${F}`; ctx.textBaseline = 'top';
      let nameBottom;
      if (ctx.measureText(data.name).width <= maxTextW) {
        ctx.fillText(data.name, tx, y + 6);
        nameBottom = y + 40;
      } else {
        ctx.font = `bold 22px ${F}`;
        const lines = []; let line = '';
        for (const ch of data.name) {
          const t = line + ch;
          if (ctx.measureText(t).width > maxTextW && line) { lines.push(line); line = ch; }
          else line = t;
        }
        if (line) lines.push(line);
        const maxL = Math.min(lines.length, 2);
        for (let i = 0; i < maxL; i++) {
          let lt = lines[i];
          if (i === maxL - 1 && lines.length > maxL) lt += '\u2026';
          else if (ctx.measureText(lt).width > maxTextW) lt = lt.slice(0, -1) + '\u2026';
          ctx.fillText(lt, tx, y + 6 + i * 28);
        }
        nameBottom = y + 6 + maxL * 28 + 4;
      }

      ctx.fillStyle = C.sub; ctx.font = `500 15px ${F}`;
      ctx.fillText(data.developer.length > 30 ? data.developer.slice(0, 28) + '\u2026' : data.developer, tx, nameBottom + 2);

      if (data.appId) {
        ctx.font = `11px ${OMNI_FONT_MONO}`;
        const chipTxt = `AppID ${data.appId}`;
        const chipW = ctx.measureText(chipTxt).width + 14;
        const chipY = nameBottom + 24;
        ctx.fillStyle = C.chip; rr(ctx, tx, chipY, chipW, 22, 5); ctx.fill();
        ctx.fillStyle = C.chipText; ctx.textBaseline = 'middle';
        ctx.fillText(chipTxt, tx + 7, chipY + 11);
        ctx.textBaseline = 'top';
      }

      if (hasGenres) {
        const chipY = nameBottom + 50;
        ctx.font = `bold 10px ${F}`;
        let chipX = tx;
        for (const g of data.genres.slice(0, 3)) {
          const cw = ctx.measureText(g).width + 16;
          if (chipX + cw > W - pad) break;
          ctx.fillStyle = C.blue; rr(ctx, chipX, chipY, cw, 22, 5); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText(g, chipX + 8, chipY + 11);
          ctx.textBaseline = 'top';
          chipX += cw + 6;
        }
      }
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      const drawCard = (cx, cy, cw, ch, label, value, valueColor) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = valueColor || C.main; ctx.font = `bold ${valueColor ? '13' : '18'}px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 24 ? vTxt.slice(0, 23) + '\u2026' : vTxt, cx + 16, cy + (valueColor ? 38 : 36));
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;

      drawCard(pad, y, cardW, cardH, '\u8bc4\u5206', data.reviewScoreDisplay);
      if (data.reviewCount) {
        ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
        ctx.fillText(`${data.reviewCount} \u6761\u8bc4\u6d4b`, pad + 16, y + 62);
      }
      // Price — match panel exactly
      if (data.isFree) {
        drawCard(pad + cardW + gap, y, cardW, cardH, '\u4ef7\u683c', '\u514d\u8d39', C.green);
        ctx.fillStyle = C.green; ctx.font = `12px ${F}`;
        ctx.fillText('\u514d\u8d39\u6e38\u620f', pad + cardW + gap + 16, y + 62);
      } else if (data.onSale && data.discount) {
        // Draw discount badge + sale price as main value
        const priceStr = `${data.discount} ${data.priceDisplay}`;
        drawCard(pad + cardW + gap, y, cardW, cardH, '\u4ef7\u683c', priceStr.length > 24 ? priceStr.slice(0, 23) + '\u2026' : priceStr, C.green);
        // Original price with strikethrough as sub-text
        if (data.originalPrice) {
          const origTxt = data.originalPrice;
          const origX = pad + cardW + gap + 16;
          ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
          ctx.fillText(origTxt, origX, y + 62);
          const tw = ctx.measureText(origTxt).width;
          ctx.strokeStyle = C.sub; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(origX, y + 68); ctx.lineTo(origX + tw, y + 68); ctx.stroke();
        }
      } else {
        drawCard(pad + cardW + gap, y, cardW, cardH, '\u4ef7\u683c', data.priceDisplay);
      }
      y += cardH + gap;

      const devVal = data.developer.length > 20 ? data.developer.slice(0, 18) + '\u2026' : data.developer;
      const pubVal = data.publisher.length > 20 ? data.publisher.slice(0, 18) + '\u2026' : data.publisher;
      drawCard(pad, y, cardW, cardH, '\u5f00\u53d1\u8005', devVal);
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u53d1\u884c\u5546', pubVal);
      y += cardH + gap;

      drawCard(pad, y, cardW, cardH, '\u53d1\u5e03\u65e5\u671f', data.releaseDate || '\u2014');
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u5e73\u53f0', data.platforms || '\u2014');
      y += cardH + gap;

      // Conditional cards — match panel order: 成就 → DLC → 游戏类型
      const condCards = [];
      if (data.achievementCount) condCards.push({ label: '\u6210\u5c31', val: `${data.achievementCount} \u4e2a` });
      if (data.dlcCount) condCards.push({ label: 'DLC', val: `${data.dlcCount} \u4e2a` });
      if (data.genres && data.genres.length > 0) condCards.push({ label: '\u6e38\u620f\u7c7b\u578b', val: data.genres.join('\u3001'), small: true });
      for (let ci = 0; ci < condCards.length; ci++) {
        const c = condCards[ci];
        const isLastOdd = (ci === condCards.length - 1) && (condCards.length % 2 === 1);
        const thisCardW = isLastOdd ? (cardW * 2 + gap) : cardW;
        const cx = (ci % 2 === 0) ? pad : pad + cardW + gap;
        const cy = y + Math.floor(ci / 2) * (cardH + gap);
        const valTxt = c.val.length > 24 ? c.val.slice(0, 23) + '\u2026' : c.val;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, thisCardW, cardH, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(c.label, cx + 16, cy + 14);
        ctx.fillStyle = C.main; ctx.font = `bold ${c.small ? '13' : '18'}px ${F}`;
        ctx.fillText(valTxt, cx + 16, cy + (c.small ? 38 : 36));
      }
      if (condCards.length > 0) {
        y += Math.ceil(condCards.length / 2) * (cardH + gap);
      }
      y += 28;

      ctx.strokeStyle = C.border;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      if (hasLangs) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u652f\u6301\u8bed\u8a00', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const langLines = wrapText(ctx, data.languages, W - pad * 2);
        const maxLangLines = 4;
        for (let i = 0; i < Math.min(langLines.length, maxLangLines); i++) {
          ctx.fillText(langLines[i], pad, y); y += 20;
        }
        if (langLines.length > maxLangLines) {
          ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 20;
        }
        y += 8;
      }

      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u6e38\u620f\u7b80\u4ecb', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 5;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 22; }
        y += 10;
      }

      if (hasAbout) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u8be6\u7ec6\u4ecb\u7ecd', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const aboutLines = wrapText(ctx, data.aboutGame, W - pad * 2);
        const maxAbout = 4;
        for (let i = 0; i < Math.min(aboutLines.length, maxAbout); i++) {
          ctx.fillText(aboutLines[i], pad, y); y += 20;
        }
        if (aboutLines.length > maxAbout) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 20; }
        y += 10;
      }

      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill();
        ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS);
        ctx.restore();
        y += qrS + 28;
      }

      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg; rr(octx, 0, 0, W, finalH, cardR); octx.fill();
      octx.save(); rr(octx, 0, 0, W, finalH, cardR); octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failed, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.name || 'SteamGame'}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  // ══════════════════════════════════════════════
  // Module 8: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');

      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──

      const qrLayer = (() => {

        const panelEl = shadow.querySelector('.panel');

        if (!panelEl) return null;

        const existing = shadow.querySelector('.qr-layer');

        if (existing) return existing;

        const layer = document.createElement('div');

        layer.className = 'qr-layer';

        panelEl.appendChild(layer);

        return layer;

      })();

      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));

      const openQr = (popup, force) => {

        if (!popup) return;

        const on = popup.classList.contains('qr-active');

        closeAllQr();

        if (force || !on) popup.classList.add('qr-active');

      };

      if (qrLayer) {

        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {

          const row = popup.closest('.metric') || popup.parentElement;

          qrLayer.appendChild(popup);

          if (!row) return;

          row.addEventListener('click', (e) => {

            e.stopPropagation();

            if (e.target.closest('button, input, textarea, a')) return;

            openQr(popup);

          });

        });

        const panelEl = shadow.querySelector('.panel');

        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });

        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });

        g.closers.push(closeAllQr);

        if (!g.esc) {

          g.esc = true;

          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });

        }

      }


      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('\u590d\u5236\u51fa\u9519:', e); }
      };

      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      if (nameCopyBtn) nameCopyBtn.addEventListener('click', () => handleCopy(nameCopyBtn, data.name));

      const reviewCopyBtn = shadow.querySelector('.review-copy-btn');
      if (reviewCopyBtn) {
        const reviewText = data.reviewScoreDisplay + (data.reviewCount ? ` (${data.reviewCount} \u6761\u8bc4\u6d4b)` : '') + (data.reviewPercent ? ` ${data.reviewPercent} \u597d\u8bc4` : '');
        reviewCopyBtn.addEventListener('click', () => handleCopy(reviewCopyBtn, reviewText));
      }

      const priceCopyBtn = shadow.querySelector('.price-copy-btn');
      if (priceCopyBtn) {
        const priceText = data.onSale ? `${data.priceDisplay} (\u539f\u4ef7 ${data.originalPrice}${data.discount ? ` ${data.discount}` : ''})` : data.priceDisplay;
        priceCopyBtn.addEventListener('click', () => handleCopy(priceCopyBtn, priceText));
      }

      const devCopyBtn = shadow.querySelector('.dev-copy-btn');
      if (devCopyBtn) devCopyBtn.addEventListener('click', () => handleCopy(devCopyBtn, data.developer));

      const pubCopyBtn = shadow.querySelector('.pub-copy-btn');
      if (pubCopyBtn) pubCopyBtn.addEventListener('click', () => handleCopy(pubCopyBtn, data.publisher));

      const dateCopyBtn = shadow.querySelector('.date-copy-btn');
      if (dateCopyBtn) dateCopyBtn.addEventListener('click', () => handleCopy(dateCopyBtn, data.releaseDate));

      const platformCopyBtn = shadow.querySelector('.platform-copy-btn');
      if (platformCopyBtn) platformCopyBtn.addEventListener('click', () => handleCopy(platformCopyBtn, data.platforms));

      const achCopyBtn = shadow.querySelector('.ach-copy-btn');
      if (achCopyBtn) achCopyBtn.addEventListener('click', () => handleCopy(achCopyBtn, `${data.achievementCount} \u4e2a\u6210\u5c31`));

      const genreCopyBtn = shadow.querySelector('.genre-copy-btn');
      if (genreCopyBtn) genreCopyBtn.addEventListener('click', () => handleCopy(genreCopyBtn, data.genres.join('\u3001')));

      const dlcCopyBtn = shadow.querySelector('.dlc-copy-btn');
      if (dlcCopyBtn) dlcCopyBtn.addEventListener('click', () => handleCopy(dlcCopyBtn, `${data.dlcCount} \u4e2aDLC`));

      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');
      if (miniCopyBtn) miniCopyBtn.addEventListener('click', () => handleCopy(miniCopyBtn, data.pageUrl));

      OmniExporter.install(shadow, data, SteamExtractor.toOutputText);

      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '\u751f\u6210\u4e2d\u2026';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = ok === 'saved' ? '已下载' : (ok ? '\u5df2\u590d\u5236' : '\u4e0d\u652f\u6301');
            setTimeout(() => { sharecardCopyBtn.classList.remove('success'); if (span) span.textContent = '\u590d\u5236\u56fe\u7247'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8d25';
            setTimeout(() => { if (span) span.textContent = '\u590d\u5236\u56fe\u7247'; }, 2000);
          }
        });
      }

      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '\u751f\u6210\u4e2d\u2026';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (span) span.textContent = '\u5df2\u5bfc\u51fa';
            setTimeout(() => { sharecardExportBtn.classList.remove('success'); if (span) span.textContent = '\u5bfc\u51fa'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8d25';
            setTimeout(() => { if (span) span.textContent = '\u5bfc\u51fa'; }, 2000);
          }
        });
      }
    }
  };

  // ══════════════════════════════════════════════
  // Module 9: CoreBridge
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        const rawData = await SteamExtractor.run();
        const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, appId: rawData.appId, review: rawData.reviewScoreDisplay });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        shadow.innerHTML = View.build(rawData);
        InteractionController.bind(shadow, rawData);

        const launcher = shadow.querySelector('.launcher');
        const panel = shadow.querySelector('.panel');
        if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }

        (async () => {
          const update = async (key, selector) => {
            if (!rawData[key]) return;
            rawData[key] = await OmniTranslator.auto(rawData[key]);
            const el = selector && shadow.querySelector(selector);
            if (el) el.textContent = rawData[key];
          };
          await update('name', 'h1');
          await update('description', '.app-desc-text');
          await update('aboutGame', '.about-text');
        })();
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Module 10: PageObserver
  // ══════════════════════════════════════════════
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap
  // ══════════════════════════════════════════════
  PageObserver.init();

})();


// ============================================================
// Google Play Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'play.google.com') return;
  console.log('[OmniExtractor] Running Google Play Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'google-play-extractor-host',
    STORAGE_THEME_KEY: 'google_play_extractor_theme',
    DEBOUNCE_DELAY: 400,
    FETCH_TIMEOUT: 10000,
    MAX_SCREENSHOTS: 12
  };

  // Trusted Types policy — bypass Google Play's TrustedHTML CSP
  const ttPolicy = (typeof trustedTypes !== 'undefined')
    ? trustedTypes.createPolicy('google-play-extractor', { createHTML: (s) => s })
    : null;

  // ══════════════════════════════════════════════
  // Module 1b: I18N_DICT
  // ══════════════════════════════════════════════
  const I18N_DICT = {
    developer: ['developer', 'developers', '开发者', '開發者', '開発者', '개발자'],
    installs: ['installs', 'downloads', '安装量', '下載量', 'インストール数', '설치 수'],
    contentRating: ['content rating', 'rated for', '分级', '分級', 'コンテンツ評価'],
    iap: ['in-app purchases', 'contains ads', '应用内购买', '應用程式內購', 'アプリ内課金'],
    updated: ['updated on', 'last updated', '更新日期', '更新日', '업데이트'],
    released: ['released on', 'release date', '发布日期', '發布日期', 'リリース日'],
    version: ['version', 'current version', '版本', 'バージョン', '버전'],
    requires: ['requires android', 'minimum os', '系统要求', 'システム要件']
  };

  // ══════════════════════════════════════════════
  // Module 2: STATE
  // ══════════════════════════════════════════════
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null };

  // ══════════════════════════════════════════════
  // Module 3: Utils
  // ══════════════════════════════════════════════
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    formatDate: (dateStr) => {
      if (!dateStr) return '';
      const d = new Date(typeof dateStr === 'number' ? dateStr * 1000 : dateStr);
      if (isNaN(d.getTime())) return '';
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    },
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    decodeEntities: (html) => { const el = document.createElement('textarea'); el.innerHTML = ttPolicy ? ttPolicy.createHTML(html) : html; return el.value; },
    stripHtml: (html) => {
      if (!html) return '';
      const tmp = document.createElement('div');
      tmp.innerHTML = ttPolicy ? ttPolicy.createHTML(html) : html;
      return Utils.clean(tmp.textContent || tmp.innerText || '');
    },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>',
      play: '<polygon points="5 3 19 12 5 21 5 3"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 3b: TRANSLATE_MAP + Translation helpers
  // ══════════════════════════════════════════════
  const GENRE_MAP = {
    'action': '动作', 'adventure': '冒险', 'arcade': '街机',
    'board': '桌游', 'card': '卡牌', 'casino': '博彩',
    'casual': '休闲', 'educational': '教育', 'music': '音乐',
    'puzzle': '解谜', 'racing': '赛车', 'role playing': '角色扮演',
    'simulation': '模拟', 'sports': '体育', 'strategy': '策略',
    'trivia': '问答', 'word': '文字',
    'art & design': '艺术设计', 'auto & vehicles': '汽车',
    'beauty': '美妆', 'books & reference': '图书工具',
    'business': '商务', 'comics': '漫画', 'communication': '通讯',
    'dating': '约会', 'entertainment': '娱乐', 'events': '活动',
    'finance': '金融', 'food & drink': '美食', 'health & fitness': '健康健身',
    'house & home': '家居', 'libraries & demo': '工具演示',
    'lifestyle': '生活', 'maps & navigation': '地图导航',
    'medical': '医疗', 'news & magazines': '新闻杂志',
    'parenting': '育儿', 'personalization': '个性化',
    'photography': '摄影', 'productivity': '效率工具',
    'shopping': '购物', 'social': '社交', 'tools': '工具',
    'travel & local': '旅行本地', 'video players & editors': '影音播放',
    'weather': '天气'
  };

  const CONTENT_RATING_MAP = {
    'everyone': '所有人', 'everyone 10+': '10岁以上',
    'teen': '青少年', 'mature 17+': '17岁以上',
    'adults only 18+': '仅限成人', 'unrated': '未分级',
    'pegi 3': 'PEGI 3', 'pegi 7': 'PEGI 7', 'pegi 12': 'PEGI 12',
    'pegi 16': 'PEGI 16', 'pegi 18': 'PEGI 18',
    'usk: approved for ages 0 and up': 'USK 0+',
    'usk: approved for ages 6 and up': 'USK 6+',
    'usk: approved for ages 12 and up': 'USK 12+',
    'usk: approved for ages 16 and up': 'USK 16+',
    'usk: approved for ages 18 and up': 'USK 18+'
  };

  const translateGenre = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim();
    return GENRE_MAP[lower] || text;
  };

  const translateRating = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim();
    return CONTENT_RATING_MAP[lower] || text;
  };



  // ══════════════════════════════════════════════
  // Module 4: GooglePlayExtractor (PlatformExtractor)
  // ══════════════════════════════════════════════
  // Triple-source extraction:
  //   Source 1 — AF_initDataCallback ds:5 (deepest, richest data)
  //   Source 2 — JSON-LD <script type="application/ld+json">
  //   Source 3 — DOM / meta tags (og:title, og:description, og:image)
  const GooglePlayExtractor = {
    _ds5: null,
    _jsonLd: null,
    _d: null,
    _fetching: false,

    _isDetailPage() {
      return /\/store\/(apps|games)\/details/.test(location.pathname) && this._getAppId();
    },

    _getAppId() {
      try {
        const params = new URLSearchParams(location.search);
        return params.get('id') || '';
      } catch { return ''; }
    },

    _getLocale() {
      try {
        const params = new URLSearchParams(location.search);
        return params.get('hl') || 'en';
      } catch { return 'en'; }
    },

    async _fetchPageHtml() {
      const appId = this._getAppId();
      const locale = this._getLocale();
      if (!appId) {
        return document.documentElement.outerHTML;
      }
      const url = `https://play.google.com/store/apps/details?id=${appId}&hl=${locale}&gl=us`;
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') {
          resolve(document.documentElement.outerHTML);
          return;
        }
        GM_xmlhttpRequest({
          method: 'GET',
          url,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml',
            'Accept-Language': 'en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7'
          },
          timeout: CONFIG.FETCH_TIMEOUT,
          onload: (resp) => resolve(resp.responseText || null),
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    _parseAfInitData(html) {
      const result = {};
      const scriptRegex = />AF_initDataCallback[\s\S]*?<\/script/g;
      const keyRegex = /(ds:\d+)'/;
      const valueRegex = /data:([\s\S]*?), sideChannel: \{}\}\);<\//;
      const matches = html.match(scriptRegex) || [];
      for (const script of matches) {
        const key = script.match(keyRegex);
        const value = script.match(valueRegex);
        if (key && key[1] && value && value[1]) {
          try { result[key[1]] = JSON.parse(value[1]); } catch {}
        }
      }
      return result;
    },

    _parseJsonLd(html) {
      const match = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
      if (!match) return null;
      try { return JSON.parse(match[1]); } catch { return null; }
    },

    _parseMetaTags(html) {
      const r = {};
      const ogTitle = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/);
      if (ogTitle) r.title = ogTitle[1];
      const ogDesc = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]*)"/);
      if (ogDesc) r.description = ogDesc[1];
      const ogImage = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/);
      if (ogImage) r.image = ogImage[1];
      const metaDesc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/);
      if (metaDesc) r.metaDescription = metaDesc[1];
      return r;
    },

    _safePath(arr, path) {
      let cur = arr;
      for (const key of path) {
        if (cur == null) return undefined;
        cur = cur[key];
      }
      return cur;
    },

    getName() { return this._d?.name || '—'; },
    getDeveloper() { return this._d?.developer || '—'; },
    getPrice() { return this._d?.priceDisplay || '—'; },
    getRating() { return this._d?.ratingDisplay || '暂无评分'; },
    getRatingCount() { return this._d?.ratingCount || ''; },
    getInstalls() { return this._d?.installs || '—'; },
    getCategory() { return this._d?.category || '—'; },
    getVersion() { return this._d?.version || '—'; },
    getContentRating() { return this._d?.contentRating || '—'; },
    getLastUpdated() { return this._d?.lastUpdated || '—'; },
    getReleasedDate() { return this._d?.releasedDate || '—'; },
    getIapInfo() { return this._d?.iapInfo || ''; },
    getDescription() { return this._d?.description || ''; },
    getWhatsNew() { return this._d?.whatsNew || ''; },
    getIconUrl() { return this._d?.iconUrl || ''; },
    getAppId() { return this._d?.appId || ''; },
    getPageUrl() { return this._d?.pageUrl || location.href.split('?')[0]; },
    getRequiresAndroid() { return this._d?.requiresAndroid || ''; },
    getDeveloperEmail() { return this._d?.developerEmail || ''; },
    getDeveloperWebsite() { return this._d?.developerWebsite || ''; },

    async run() {
      if (!this._isDetailPage()) {
        console.log('[GooglePlayExtractor] Not a detail page, skipping');
        return null;
      }
      if (this._fetching) {
        console.log('[GooglePlayExtractor] Fetch in progress, skipping');
        return this._d;
      }
      this._fetching = true;
      try {
      const appId = this._getAppId();
      const html = await Promise.race([
        this._fetchPageHtml(),
        new Promise((resolve) => setTimeout(() => {
          console.warn('[GooglePlayExtractor] Fetch timeout safety net triggered');
          resolve(document.documentElement.outerHTML);
        }, CONFIG.FETCH_TIMEOUT + 3000))
      ]);
      const d = {};
      d.appId = appId;

      // === Source 1: AF_initDataCallback ds:5 ===
      let ds5 = null;
      if (html) {
        const allDs = this._parseAfInitData(html);
        ds5 = allDs['ds:7'] || allDs['ds:5'] || allDs['ds:4'] || null;
        this._ds5 = ds5;
      }

      // === Source 2: JSON-LD ===
      let jsonLd = null;
      if (html) {
        jsonLd = this._parseJsonLd(html);
        this._jsonLd = jsonLd;
      }

      // === Source 3: Meta tags / DOM ===
      let meta = {};
      if (html) meta = this._parseMetaTags(html);

      // --- Merge data ---
      d.name = this._safePath(ds5, [1, 2, 0, 0])
        || jsonLd?.name
        || meta?.title?.replace(/\s*-\s*Apps on Google Play$/i, '').trim()
        || document.querySelector('h1[itemprop="name"]')?.textContent
        || document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.replace(/\s*-\s*Apps on Google Play$/i, '').trim()
        || '未识别应用';

      d.developer = this._safePath(ds5, [1, 2, 66, 0])
        || jsonLd?.author?.name
        || '未展示';

      d.developerEmail = this._safePath(ds5, [1, 2, 67, 1, 0]) || '';
      d.developerWebsite = this._safePath(ds5, [1, 2, 67, 0, 5, 2]) || '';

      // Price
      const priceMicros = this._safePath(ds5, [1, 2, 57, 0, 0, 0, 0, 1, 0, 0]);
      const priceText = this._safePath(ds5, [1, 2, 57, 0, 0, 0, 0, 1, 0, 2]);
      const origPriceText = this._safePath(ds5, [1, 2, 57, 0, 0, 0, 0, 1, 1, 2]);
      if (priceText) {
        d.priceDisplay = priceText;
        d.isFree = priceMicros === 0 || priceText.toLowerCase() === 'free';
        if (origPriceText && origPriceText !== priceText) {
          d.originalPrice = origPriceText;
          d.onSale = true;
        } else {
          d.originalPrice = '';
          d.onSale = false;
        }
      } else {
        const jlOffer = Array.isArray(jsonLd?.offers) ? jsonLd.offers[0] : jsonLd?.offers;
        const jlPrice = jlOffer?.price;
        if (jlPrice != null) {
          const priceNum = Number(jlPrice);
          d.priceDisplay = priceNum === 0 ? 'Free' : String(jlPrice);
          d.isFree = priceNum === 0;
          d.originalPrice = '';
          d.onSale = false;
        } else {
          d.priceDisplay = '未展示';
          d.isFree = false;
          d.originalPrice = '';
          d.onSale = false;
        }
      }

      // Rating
      const score = this._safePath(ds5, [1, 2, 51, 0, 1]) || jsonLd?.aggregateRating?.ratingValue;
      const totalRatings = this._safePath(ds5, [1, 2, 51, 2, 1]) || jsonLd?.aggregateRating?.ratingCount;
      if (score != null && score > 0) {
        d.ratingDisplay = `${Number(score).toFixed(1)}`;
        d.ratingScore = Number(score);
        d.ratingCount = totalRatings > 0 ? totalRatings.toLocaleString() : '';
      } else {
        d.ratingDisplay = '暂无评分';
        d.ratingScore = 0;
        d.ratingCount = '';
      }

      // Installs
      d.installs = this._safePath(ds5, [1, 2, 13, 0]) || '未展示';

      // Category / Genre
      const genreName = this._safePath(ds5, [1, 2, 77, 0, 0, 0]) || jsonLd?.applicationCategory;
      d.category = translateGenre(genreName) || genreName || '未展示';

      // Content rating
      const crRaw = this._safePath(ds5, [1, 2, 9, 0]) || jsonLd?.contentRating || '';
      d.contentRating = translateRating(crRaw) || crRaw || '';

      // Version
      d.version = this._safePath(ds5, [1, 2, 138, 0, 0, 0]) || '未展示';

      // Requires Android
      d.requiresAndroid = this._safePath(ds5, [1, 2, 138, 1, 1, 0, 0, 1]) || '';

      // Release date
      const releasedRaw = this._safePath(ds5, [1, 2, 10, 0]) || '';
      d.releasedDate = Utils.formatDate(releasedRaw) || releasedRaw;

      // Last updated (unix timestamp in seconds)
      const updatedTs = this._safePath(ds5, [1, 2, 145, 0, 1, 0]);
      d.lastUpdated = Utils.formatDate(updatedTs);

      // Description
      const descHtml = this._safePath(ds5, [1, 2, 12, 0, 0, 1]) || this._safePath(ds5, [1, 2, 72, 0, 1]) || jsonLd?.description || meta?.description || '';
      d.description = Utils.stripHtml(descHtml);
      if (d.description.length > 300) d.description = d.description.slice(0, 297) + '...';

      // What's New
      const whatsNewHtml = this._safePath(ds5, [1, 2, 142, 1, 1]) || '';
      d.whatsNew = Utils.stripHtml(whatsNewHtml);
      if (d.whatsNew.length > 400) d.whatsNew = d.whatsNew.slice(0, 397) + '...';

      // Icon
      d.iconUrl = this._safePath(ds5, [1, 2, 93, 0, 3, 2]) || meta?.image || jsonLd?.image || '';

      // Screenshots
      const screenshotArr = this._safePath(ds5, [1, 2, 76, 0]) || [];
      d.screenshots = screenshotArr
        .map(s => (s && s[3] && s[3][2]) || '')
        .filter(Boolean)
        .slice(0, CONFIG.MAX_SCREENSHOTS);

      // IAP
      const iapText = this._safePath(ds5, [1, 2, 19, 0]);
      d.iapInfo = iapText ? String(iapText) : '';

      // Has ads
      d.hasAds = !!this._safePath(ds5, [1, 2, 46]);

      // Early access
      d.isEarlyAccess = !!this._safePath(ds5, [1, 2, 16, 2]);

      // Page URL
      d.pageUrl = `https://play.google.com/store/apps/details?id=${appId}`;

      console.log('[GooglePlayExtractor] ds:7:', ds5 ? 'OK' : 'MISS');
      console.log('[GooglePlayExtractor] JSON-LD:', jsonLd ? 'OK' : 'MISS');
      console.log('[GooglePlayExtractor] Meta:', Object.keys(meta).length, 'fields');

      this._d = d;
      return d;
      } finally {
        this._fetching = false;
      }
    },

    toOutputText(d) {
      const parts = [];
      const core = [
        `应用名称：${d.name}`,
        `开发者：${d.developer}`,
        `类别：${d.category}`,
        `价格：${d.priceDisplay}${d.originalPrice ? ` (原价 ${d.originalPrice})` : ''}`,
        `评分：${d.ratingDisplay}${d.ratingCount ? ` (${d.ratingCount} 条评分)` : ''}`,
        `安装量：${d.installs}`,
        `版本：${d.version}`,
        d.contentRating ? `内容分级：${d.contentRating}` : '',
        d.requiresAndroid ? `系统要求：${d.requiresAndroid}` : '',
        d.lastUpdated ? `更新日期：${d.lastUpdated}` : '',
        d.iapInfo ? `应用内购买：${d.iapInfo}` : ''
      ].filter(Boolean);
      parts.push(core.join('\n'));

      if (d.description) parts.push(`应用简介：${d.description}`);
      if (d.whatsNew && d.whatsNew !== d.description) parts.push(`最近更新：${d.whatsNew}`);

      if (d.developerEmail || d.developerWebsite) {
        const contact = [
          d.developerEmail ? `邮箱：${d.developerEmail}` : '',
          d.developerWebsite ? `网站：${d.developerWebsite}` : ''
        ].filter(Boolean);
        parts.push(contact.join('\n'));
      }

      parts.push(`App ID：${d.appId || '未识别'}\n链接：${d.pageUrl}`);

      return parts.join('\n\n');
    }
  };

  // ══════════════════════════════════════════════
  // Module 5: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return `
        :host { all: initial; display: block; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --gp-green: #01875f; --gp-green-hover: #00a36c; --gp-green-light: rgba(1, 135, 95, 0.12);
          --gp-blue: #1a73e8; --gp-blue-light: rgba(26, 115, 232, 0.12);
          --gp-orange: #e37400; --gp-orange-bg: rgba(227, 116, 0, 0.12);
          --gp-star: #e8710a;
        }
        :host(.dark) {
          --bg-panel: rgba(22, 22, 23, 0.94); --bg-card: #2a2a2e; --text-main: #e8eaed; --text-sub: #9aa0a6;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #e8eaed; --shadow-panel: 0 24px 64px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08);
          --gp-green: #34a853; --gp-green-hover: #5bb974; --gp-green-light: rgba(52, 168, 83, 0.15);
          --gp-blue: #8ab4f8; --gp-blue-light: rgba(138, 180, 248, 0.15);
          --gp-orange: #fbbc04; --gp-orange-bg: rgba(251, 188, 4, 0.15);
          --gp-star: #fbbc04;
        }

        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff;
          background: linear-gradient(135deg, #01875f, #34a853);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.12);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); background: linear-gradient(135deg, #34a853, #81c995); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: currentColor; }
        .launcher[hidden] { display: none; }

        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }

        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }

        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }

        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }

        .identity { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 64px; height: 64px; object-fit: cover; border-radius: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

        h1 { margin: 0 0 2px; font-size: 17px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .developer { margin: 0; font-size: 12px; color: var(--gp-green); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }
        .genre-chip { display: inline-flex; padding: 2px 7px; background: var(--gp-green); color: #fff; border-radius: 4px; font-size: 9px; font-weight: 500; margin-top: 4px; margin-right: 4px; }

        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }

        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; word-break: break-word; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }
        .metric .star-rating { display: flex; align-items: center; gap: 4px; }
        .metric .star-rating .star { color: var(--gp-star); font-size: 16px; }

        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }

        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--gp-green); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }

        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--gp-green); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }

        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

        .apple-action-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
        .apple-action-btn.success, .mini-copy-btn.success {
          color: var(--gp-green) !important; background: var(--gp-green-light) !important; transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        .section { margin-top: 14px; }
        .section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
        h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text-sub); }

        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--gp-green); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--gp-green-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: #34a853 !important; }
        .copy-button svg { width: 14px; height: 14px; }

        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--gp-green); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--gp-green); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--gp-green) !important; background: var(--gp-green-light) !important; }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }

        .early-access-badge { display: inline-flex; padding: 2px 8px; background: var(--gp-orange); color: #fff; border-radius: 4px; font-size: 9px; font-weight: 600; margin-top: 4px; }
        .sale-badge { display: inline-flex; padding: 2px 6px; background: var(--gp-green); color: #fff; border-radius: 4px; font-size: 11px; font-weight: 700; margin-right: 6px; }
        .original-price { text-decoration: line-through; color: var(--text-sub); font-size: 11px; font-weight: 400; }

        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },

    build(data) {
      const hasDesc = data.description && data.description.length > 0;
      const hasWhatsNew = data.whatsNew && data.whatsNew.length > 0 && data.whatsNew !== data.description;
      const hasCategory = data.category && data.category !== '未展示';
      const hasContentRating = !!data.contentRating;
      const hasVersion = data.version && data.version !== '未展示';
      const hasIap = !!data.iapInfo;

      const priceDisplayHtml = data.onSale
        ? `<span class="sale-badge">${Utils.escapeHtml(data.priceDisplay)}</span><span class="original-price">${Utils.escapeHtml(data.originalPrice)}</span>`
        : Utils.escapeHtml(data.priceDisplay);

      const ratingStars = data.ratingScore > 0
        ? `<div class="star-rating"><span class="star">${data.ratingScore >= 4.5 ? '★★★★★' : data.ratingScore >= 3.5 ? '★★★★☆' : data.ratingScore >= 2.5 ? '★★★☆☆' : data.ratingScore >= 1.5 ? '★★☆☆☆' : '★☆☆☆☆'}</span></div>`
        : '';

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden><svg viewBox="0 0 24 24"><path d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.61 3 21.09 3 20.5M16.81 15.12L6.05 21.34L14.54 12.85L16.81 15.12M20.16 10.81C20.5 11.08 20.75 11.5 20.75 12C20.75 12.5 20.53 12.9 20.18 13.18L17.89 14.5L15.39 12L17.89 9.5L20.16 10.81M6.05 2.66L16.81 8.88L14.54 11.15L6.05 2.66Z"/></svg></button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px;"><path d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.61 3 21.09 3 20.5M16.81 15.12L6.05 21.34L14.54 12.85L16.81 15.12M20.16 10.81C20.5 11.08 20.75 11.5 20.75 12C20.75 12.5 20.53 12.9 20.18 13.18L17.89 14.5L15.39 12L17.89 9.5L20.16 10.81M6.05 2.66L16.81 8.88L14.54 11.15L6.05 2.66Z"/></svg> Google Play Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.iconUrl ? `<img class="app-icon" src="${Utils.escapeHtml(data.iconUrl)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#01875f,#34a853);color:#fff;font-size:24px;font-weight:700;border-radius:14px;width:64px;height:64px;">${Utils.escapeHtml(data.name.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.name)}</h1>
                <p class="developer">${Utils.escapeHtml(data.developer)}</p>
                <span class="id-chip">${Utils.escapeHtml(data.appId || '—')}</span>
                ${hasCategory ? `<span class="genre-chip">${Utils.escapeHtml(data.category)}</span>` : ''}
                ${data.isEarlyAccess ? '<span class="early-access-badge">抢先体验</span>' : ''}
                <button class="apple-action-btn name-copy-btn" type="button" title="复制应用名称">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            <div class="metrics">

              <div class="metric">
                <label>评分</label>
                ${ratingStars}
                <span class="content-span">${Utils.escapeHtml(data.ratingDisplay)}</span>
                ${data.ratingCount ? `<span class="sub-span">${Utils.escapeHtml(data.ratingCount)} 条评分</span>` : ''}
                <button class="apple-action-btn rating-copy-btn" type="button" title="复制评分">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>价格</label>
                <span class="content-span">${priceDisplayHtml}</span>
                ${data.isFree ? `<span class="sub-span" style="color:var(--gp-green);">免费应用</span>` : ''}
                <button class="apple-action-btn price-copy-btn" type="button" title="复制价格">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>安装量</label>
                <span class="content-span" style="font-size:12px;">${Utils.escapeHtml(data.installs)}</span>
                <button class="apple-action-btn installs-copy-btn" type="button" title="复制安装量">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>开发者</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.developer)}</span>
                <button class="apple-action-btn dev-copy-btn" type="button" title="复制开发者">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${hasVersion ? `
              <div class="metric">
                <label>版本</label>
                <span class="content-span" style="font-size:12px;">${Utils.escapeHtml(data.version)}</span>
                <button class="apple-action-btn version-copy-btn" type="button" title="复制版本号">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasContentRating ? `
              <div class="metric">
                <label>内容分级</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.contentRating)}</span>
                <button class="apple-action-btn crating-copy-btn" type="button" title="复制分级">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${data.requiresAndroid ? `
              <div class="metric">
                <label>系统版本要求</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.requiresAndroid)}</span>
                <button class="apple-action-btn android-copy-btn" type="button" title="复制系统要求">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${data.lastUpdated ? `
              <div class="metric">
                <label>最近更新</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.lastUpdated)}</span>
                <button class="apple-action-btn updated-copy-btn" type="button" title="复制更新日期">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasIap ? `
              <div class="metric">
                <label>应用内购买</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.iapInfo)}</span>
                <button class="apple-action-btn iap-copy-btn" type="button" title="复制IAP信息">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasDesc ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>应用简介</label>
                <p class="desc-text app-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              ${hasWhatsNew ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>最近更新</label>
                <p class="desc-text whats-new-text">${Utils.escapeHtml(data.whatsNew)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>链接 (点击扫码)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">手机相机扫码</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>复制信息</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="复制分享图片到剪贴板">${Utils.getIcon('image')}<span>复制图片</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="导出分享图片">${Utils.getIcon('download')}<span>导出</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="切换深浅主题"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 7: ShareCard
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      const base = await this._render(data);
      return omniAppendNoteCard(base, STATE.customNote);
    },

    async _render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.iconUrl);
      const qrCvs = await genQR(data.pageUrl);

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = !!data.description;
      const hasWhatsNew = data.whatsNew && data.whatsNew.length > 0 && data.whatsNew !== data.description;
      const hasCategory = data.category && data.category !== '未展示';

      const tmpC = document.createElement('canvas').getContext('2d');
      let estH = 44 + 110 + 28 + 1 + 20;
      const baseRows = 2; // 评分+价格, 安装量+开发者
      const condCount = (data.version && data.version !== '未展示' ? 1 : 0) + (data.contentRating ? 1 : 0) + (data.requiresAndroid ? 1 : 0) + (data.lastUpdated ? 1 : 0) + (data.iapInfo ? 1 : 0);
      const condRows = Math.ceil(condCount / 2);
      const totalRows = baseRows + condRows;
      estH += (86 + gap) * totalRows + 28 + 1 + 20;
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 5) * 22 + (dLines.length > 5 ? 22 : 0) + 28;
      }
      if (hasWhatsNew) {
        tmpC.font = `13px ${F}`;
        const wLines = wrapText(tmpC, data.whatsNew, W - pad * 2);
        estH += 24 + Math.min(wLines.length, 4) * 20 + (wLines.length > 4 ? 20 : 0) + 28;
      }
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', green: '#01875f', greenLight: 'rgba(1,135,95,0.12)',
        star: '#e8710a', gradientStart: '#01875f', gradientEnd: '#34a853'
      };

      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR); ctx.fill();
      ctx.save(); rr(ctx, 0, 0, W, estH, cardR); ctx.clip();

      y = 44;

      const iconS = 110, iconR = 16, iconX = pad;
      if (iconImg) {
        ctx.save(); rr(ctx, iconX, y, iconS, iconS, iconR); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(iconX, y, iconX + iconS, y + iconS);
        grad.addColorStop(0, C.gradientStart); grad.addColorStop(1, C.gradientEnd);
        ctx.fillStyle = grad; rr(ctx, iconX, y, iconS, iconS, iconR); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.name).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;
      const maxTextW = W - tx - pad;

      ctx.fillStyle = C.main; ctx.font = `bold 28px ${F}`; ctx.textBaseline = 'top';
      let nameBottom;
      if (ctx.measureText(data.name).width <= maxTextW) {
        ctx.fillText(data.name, tx, y + 6);
        nameBottom = y + 40;
      } else {
        ctx.font = `bold 22px ${F}`;
        const lines = []; let line = '';
        for (const ch of data.name) {
          const t = line + ch;
          if (ctx.measureText(t).width > maxTextW && line) { lines.push(line); line = ch; }
          else line = t;
        }
        if (line) lines.push(line);
        const maxL = Math.min(lines.length, 2);
        for (let i = 0; i < maxL; i++) {
          let lt = lines[i];
          if (i === maxL - 1 && lines.length > maxL) lt += '\u2026';
          else if (ctx.measureText(lt).width > maxTextW) lt = lt.slice(0, -1) + '\u2026';
          ctx.fillText(lt, tx, y + 6 + i * 28);
        }
        nameBottom = y + 6 + maxL * 28 + 4;
      }

      ctx.fillStyle = C.green; ctx.font = `500 15px ${F}`;
      ctx.fillText(data.developer.length > 30 ? data.developer.slice(0, 28) + '\u2026' : data.developer, tx, nameBottom + 2);

      if (data.appId) {
        ctx.font = `11px ${OMNI_FONT_MONO}`;
        const chipTxt = data.appId;
        const chipW = Math.min(ctx.measureText(chipTxt).width + 14, maxTextW);
        const chipY = nameBottom + 24;
        ctx.fillStyle = C.chip; rr(ctx, tx, chipY, chipW, 22, 5); ctx.fill();
        ctx.fillStyle = C.chipText; ctx.textBaseline = 'middle';
        const displayChip = chipTxt.length > 28 ? chipTxt.slice(0, 26) + '\u2026' : chipTxt;
        ctx.fillText(displayChip, tx + 7, chipY + 11);
        ctx.textBaseline = 'top';
      }

      if (hasCategory) {
        const chipY = nameBottom + 50;
        ctx.font = `bold 10px ${F}`;
        const cw = ctx.measureText(data.category).width + 16;
        ctx.fillStyle = C.green; rr(ctx, tx, chipY, cw, 22, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
        ctx.fillText(data.category, tx + 8, chipY + 11);
        ctx.textBaseline = 'top';
      }
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      const drawCard = (cx, cy, cw, ch, label, value, valueColor) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = valueColor || C.main; ctx.font = `bold ${valueColor ? '13' : '18'}px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 24 ? vTxt.slice(0, 23) + '\u2026' : vTxt, cx + 16, cy + (valueColor ? 38 : 36));
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;

      drawCard(pad, y, cardW, cardH, '评分', data.ratingDisplay);
      if (data.ratingCount) {
        ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
        ctx.fillText(`${data.ratingCount} 条`, pad + 16, y + 62);
      }
      // Price card — match panel exactly
      {
        const pcx = pad + cardW + gap;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, pcx, y, cardW, cardH, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('价格', pcx + 16, y + 14);
        if (data.onSale && data.originalPrice) {
          ctx.font = `bold 11px ${F}`;
          const saleTxt = data.priceDisplay.length > 10 ? data.priceDisplay.slice(0, 9) + '\u2026' : data.priceDisplay;
          const saleW = ctx.measureText(saleTxt).width + 12;
          ctx.fillStyle = C.green; rr(ctx, pcx + 16, y + 34, saleW, 20, 4); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText(saleTxt, pcx + 22, y + 44);
          ctx.textBaseline = 'top';
          ctx.fillStyle = C.sub; ctx.font = `11px ${F}`;
          const origTxt = data.originalPrice.length > 10 ? data.originalPrice.slice(0, 9) + '\u2026' : data.originalPrice;
          ctx.fillText(origTxt, pcx + 16 + saleW + 6, y + 38);
          ctx.strokeStyle = C.sub; ctx.lineWidth = 1;
          ctx.beginPath();
          const origX = pcx + 16 + saleW + 6;
          ctx.moveTo(origX, y + 45); ctx.lineTo(origX + ctx.measureText(origTxt).width, y + 45); ctx.stroke();
        } else {
          ctx.fillStyle = C.main; ctx.font = `bold 18px ${F}`;
          const pTxt = data.priceDisplay.length > 14 ? data.priceDisplay.slice(0, 13) + '\u2026' : data.priceDisplay;
          ctx.fillText(pTxt, pcx + 16, y + 36);
        }
        if (data.isFree) {
          ctx.fillStyle = C.green; ctx.font = `12px ${F}`;
          ctx.fillText('免费应用', pcx + 16, y + 62);
        }
      }
      y += cardH + gap;

      drawCard(pad, y, cardW, cardH, '安装量', data.installs);
      const devVal = data.developer.length > 20 ? data.developer.slice(0, 18) + '\u2026' : data.developer;
      drawCard(pad + cardW + gap, y, cardW, cardH, '开发者', devVal);
      y += cardH + gap;

      // Conditional cards — match panel order exactly
      const condCards = [];
      if (data.version && data.version !== '未展示') condCards.push({ label: '版本', val: data.version });
      if (data.contentRating) condCards.push({ label: '内容分级', val: data.contentRating });
      if (data.requiresAndroid) condCards.push({ label: '系统版本要求', val: data.requiresAndroid });
      if (data.lastUpdated) condCards.push({ label: '最近更新', val: data.lastUpdated });
      if (data.iapInfo) condCards.push({ label: '应用内购买', val: data.iapInfo });

      for (let i = 0; i < condCards.length; i += 2) {
        const left = condCards[i];
        const right = condCards[i + 1];
        const isLastOdd = !right; // 本行只剩一个（总数奇数）→ 左卡片跨列居中
        const leftW = isLastOdd ? (cardW * 2 + gap) : cardW;
        drawCard(pad, y, leftW, cardH, left.label, left.val);
        if (right) {
          drawCard(pad + cardW + gap, y, cardW, cardH, right.label, right.val);
        }
        y += cardH + gap;
      }
      y += 16;

      ctx.strokeStyle = C.border;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('应用简介', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 5;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('……', pad, y); y += 22; }
        y += 10;
      }

      if (hasWhatsNew) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('最近更新', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const wnLines = wrapText(ctx, data.whatsNew, W - pad * 2);
        const maxWn = 4;
        for (let i = 0; i < Math.min(wnLines.length, maxWn); i++) {
          ctx.fillText(wnLines[i], pad, y); y += 20;
        }
        if (wnLines.length > maxWn) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('……', pad, y); y += 20; }
        y += 10;
      }

      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill();
        ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS);
        ctx.restore();
        y += qrS + 28;
      }

      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg; rr(octx, 0, 0, W, finalH, cardR); octx.fill();
      octx.save(); rr(octx, 0, 0, W, finalH, cardR); octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failed, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.name || 'GooglePlayApp'}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  // ══════════════════════════════════════════════
  // Module 8: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');

      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──

      const qrLayer = (() => {

        const panelEl = shadow.querySelector('.panel');

        if (!panelEl) return null;

        const existing = shadow.querySelector('.qr-layer');

        if (existing) return existing;

        const layer = document.createElement('div');

        layer.className = 'qr-layer';

        panelEl.appendChild(layer);

        return layer;

      })();

      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));

      const openQr = (popup, force) => {

        if (!popup) return;

        const on = popup.classList.contains('qr-active');

        closeAllQr();

        if (force || !on) popup.classList.add('qr-active');

      };

      if (qrLayer) {

        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {

          const row = popup.closest('.metric') || popup.parentElement;

          qrLayer.appendChild(popup);

          if (!row) return;

          row.addEventListener('click', (e) => {

            e.stopPropagation();

            if (e.target.closest('button, input, textarea, a')) return;

            openQr(popup);

          });

        });

        const panelEl = shadow.querySelector('.panel');

        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });

        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });

        g.closers.push(closeAllQr);

        if (!g.esc) {

          g.esc = true;

          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });

        }

      }


      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('复制出错:', e); }
      };

      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      if (nameCopyBtn) nameCopyBtn.addEventListener('click', () => handleCopy(nameCopyBtn, data.name));

      const ratingCopyBtn = shadow.querySelector('.rating-copy-btn');
      if (ratingCopyBtn) {
        const ratingText = data.ratingDisplay + (data.ratingCount ? ` (${data.ratingCount} 条评分)` : '');
        ratingCopyBtn.addEventListener('click', () => handleCopy(ratingCopyBtn, ratingText));
      }

      const priceCopyBtn = shadow.querySelector('.price-copy-btn');
      if (priceCopyBtn) {
        const priceText = data.onSale ? `${data.priceDisplay} (原价 ${data.originalPrice})` : data.priceDisplay;
        priceCopyBtn.addEventListener('click', () => handleCopy(priceCopyBtn, priceText));
      }

      const installsCopyBtn = shadow.querySelector('.installs-copy-btn');
      if (installsCopyBtn) installsCopyBtn.addEventListener('click', () => handleCopy(installsCopyBtn, data.installs));

      const devCopyBtn = shadow.querySelector('.dev-copy-btn');
      if (devCopyBtn) devCopyBtn.addEventListener('click', () => handleCopy(devCopyBtn, data.developer));

      const versionCopyBtn = shadow.querySelector('.version-copy-btn');
      if (versionCopyBtn) versionCopyBtn.addEventListener('click', () => handleCopy(versionCopyBtn, data.version));

      const cratingCopyBtn = shadow.querySelector('.crating-copy-btn');
      if (cratingCopyBtn) cratingCopyBtn.addEventListener('click', () => handleCopy(cratingCopyBtn, data.contentRating));

      const updatedCopyBtn = shadow.querySelector('.updated-copy-btn');
      if (updatedCopyBtn) updatedCopyBtn.addEventListener('click', () => handleCopy(updatedCopyBtn, data.lastUpdated));

      const androidCopyBtn = shadow.querySelector('.android-copy-btn');
      if (androidCopyBtn) androidCopyBtn.addEventListener('click', () => handleCopy(androidCopyBtn, data.requiresAndroid));

      const iapCopyBtn = shadow.querySelector('.iap-copy-btn');
      if (iapCopyBtn) iapCopyBtn.addEventListener('click', () => handleCopy(iapCopyBtn, data.iapInfo));

      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');
      if (miniCopyBtn) miniCopyBtn.addEventListener('click', () => handleCopy(miniCopyBtn, data.pageUrl));

      OmniExporter.install(shadow, data, GooglePlayExtractor.toOutputText);

      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = ok === 'saved' ? '已下载' : (ok ? '已复制' : '不支持');
            setTimeout(() => { sharecardCopyBtn.classList.remove('success'); if (span) span.textContent = '复制图片'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '失败';
            setTimeout(() => { if (span) span.textContent = '复制图片'; }, 2000);
          }
        });
      }

      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (span) span.textContent = '已导出';
            setTimeout(() => { sharecardExportBtn.classList.remove('success'); if (span) span.textContent = '导出'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '失败';
            setTimeout(() => { if (span) span.textContent = '导出'; }, 2000);
          }
        });
      }
    }
  };

  // ══════════════════════════════════════════════
  // Module 9: CoreBridge
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        try {
          console.log('[GooglePlayExtractor] Starting extraction...');
          const rawData = await GooglePlayExtractor.run();
          if (!rawData) {
            console.log('[GooglePlayExtractor] No data returned (not a detail page or fetch failed)');
            return;
          }
          console.log('[GooglePlayExtractor] Data extracted:', rawData.name, '| Package:', rawData.appId);

          const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, appId: rawData.appId, rating: rawData.ratingDisplay });
          if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) {
            console.log('[GooglePlayExtractor] Data unchanged, skipping render');
            return;
          }

          STATE.lastDataHash = dataHash;
          const shadow = this.createHost();
          console.log('[GooglePlayExtractor] Shadow DOM created');

          const viewHtml = View.build(rawData);
          shadow.innerHTML = ttPolicy ? ttPolicy.createHTML(viewHtml) : viewHtml;
          console.log('[GooglePlayExtractor] View built, HTML length:', shadow.innerHTML.length);

          InteractionController.bind(shadow, rawData);
          console.log('[GooglePlayExtractor] InteractionController bound');

          const launcher = shadow.querySelector('.launcher');
          const panel = shadow.querySelector('.panel');
          console.log('[GooglePlayExtractor] Launcher:', !!launcher, '| Panel:', !!panel);

          if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }
          console.log('[GooglePlayExtractor] UI visible: launcher hidden =', launcher?.hidden, '| panel hidden =', panel?.hidden);

          (async () => {
            const update = async (key, selector) => {
              if (!rawData[key]) return;
              rawData[key] = await OmniTranslator.auto(rawData[key]);
              const el = selector && shadow.querySelector(selector);
              if (el) el.textContent = rawData[key];
            };
            await update('name', 'h1');
            await update('description', '.app-desc-text');
            await update('whatsNew', '.whats-new-text');
          })();
        } catch (err) {
          console.error('[GooglePlayExtractor] Error during execution:', err);
          console.error('[GooglePlayExtractor] Stack:', err.stack);
        }
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Module 10: PageObserver
  // ══════════════════════════════════════════════
  const PageObserver = {
    init() {
      if (!GooglePlayExtractor._isDetailPage()) {
        console.log('[GooglePlayExtractor] Not on a detail page, waiting for navigation...');
      } else {
        CoreBridge.execute(500);
      }
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          if (GooglePlayExtractor._isDetailPage()) {
            CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
          }
        }
      });
      observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap
  // ══════════════════════════════════════════════
  console.log('[GooglePlayExtractor] Script loaded on:', location.href);
  console.log('[GooglePlayExtractor] URL matches @match:', /play\.google\.com\/store\/apps\/details/.test(location.href));
  PageObserver.init();

})();


// ============================================================
// App Store Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'apps.apple.com') return;
  console.log('[OmniExtractor] Running App Store Extractor...');


const CONFIG = {
    HOST_ID: 'app-store-info-extractor-host',
    STORAGE_THEME_KEY: 'app_store_extractor_theme',
    MAX_IAP_ITEMS: 15,
    DEBOUNCE_DELAY: 300
  };
 
  const I18N_DICT = {
    developer: ['seller', '销售商', 'デベロッパ', '개발자', '판매者', 'anbieter', 'éditeur', 'desarrollador', 'sviluppatore', 'developer'],
    compatibility: ['compatibility', '兼容性', '互換性', '호환性', 'kompatibilität', 'compatibilité', 'compatibilidad', 'compatibilità'],
    iap: ['in-app purchases', 'app 内购买项目', 'app 内购买', '应用内购买', 'app内课金', '内购', '应用内购买项目', '인앱 결제', '인앱구매', '앱 内 구입', '앱내구입', 'in-app-käufe', 'achats intégrés', 'compras dentro de the app', 'acquisti in-app'],
    languages: ['language', 'languages', '语言', '言語', '언어', 'sprache', 'sprachen', 'langue', 'langues', 'idioma', 'idiomas', 'lingua'],
    size: ['size', '大小', 'サイズ', '크기', 'größe', 'taille', 'tamaño', 'dimensione'],
    ageRating: ['age rating', 'age', 'ages', '年龄分级', '分级', '年龄', 'age band', 'altersfreigabe', 'classification', 'clasificación', '対象年龄'],
    category: ['category', 'categories', '类别', '分类', 'カテゴリ', '카테고리', 'kategorie', 'catégorie', 'catégorie', 'categoría', 'categoria'],
    priceKeywords: ['in-app', '内购买', '内课金', '구매', '구ip', 'käufe', 'intégrés', 'compras', 'acquisti']
  };
 
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null, customLink: null, customNote: '' };
 
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      rantbase: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M10 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm7 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm-7 5.5s1.5 1.5 4 1.5 4-1.5 4-1.5"/>',
      telegram: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2L11 13"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };
 
  const TRANSLATE_MAP = {
    // Categories
    'productivity': '\u6548\u7387', 'utilities': '\u5de5\u5177', 'games': '\u6e38\u620f',
    'entertainment': '\u5a31\u4e50', 'social networking': '\u793e\u4ea4', 'photo & video': '\u6444\u5f71\u4e0e\u5f55\u50cf',
    'music': '\u97f3\u4e50', 'health & fitness': '\u5065\u5eb7\u5065\u8eab', 'finance': '\u8d22\u52a1',
    'education': '\u6559\u80b2', 'weather': '\u5929\u6c14', 'travel': '\u65c5\u6e38',
    'news': '\u65b0\u95fb', 'sports': '\u4f53\u80b2', 'books': '\u56fe\u4e66',
    'reference': '\u53c2\u8003', 'navigation': '\u5bfc\u822a', 'business': '\u5546\u52a1',
    'lifestyle': '\u751f\u6d3b', 'shopping': '\u8d2d\u7269', 'food & drink': '\u7f8e\u98df\u4f73\u996e',
    'medical': '\u533b\u7597', 'graphics & design': '\u56fe\u5f62\u4e0e\u8bbe\u8ba1',
    'developer tools': '\u5f00\u53d1\u5de5\u5177', 'catalogs': '\u76ee\u5f55',
    'magazines & newspapers': '\u6742\u5fd7\u4e0e\u62a5\u7eb8', 'kids': '\u513f\u7ae5',
    'stickers': '\u8d34\u7eb8', 'action': '\u52a8\u4f5c', 'adventure': '\u5192\u9669',
    'arcade': '\u8857\u673a', 'board': '\u684c\u6e38', 'card': '\u724c\u724c',
    'casino': '\u8d4c\u573a', 'casual': '\u4f11\u95f2', 'family': '\u5bb6\u5ead',
    'music games': '\u97f3\u4e50\u6e38\u620f', 'puzzle': '\u89e3\u8c1c',
    'racing': '\u8d5b\u8f66', 'role playing': '\u89d2\u8272\u626e\u6f14',
    'simulation': '\u6a21\u62df', 'sports games': '\u4f53\u80b2\u6e38\u620f',
    'strategy': '\u7b56\u7565', 'trivia': '\u95ee\u7b54', 'word': '\u6587\u5b57',
    // Languages
    'english': '\u82f1\u8bed', 'french': '\u6cd5\u8bed', 'german': '\u5fb7\u8bed',
    'spanish': '\u897f\u73ed\u7259\u8bed', 'italian': '\u610f\u5927\u5229\u8bed',
    'portuguese': '\u8461\u8404\u7259\u8bed', 'russian': '\u4fc4\u8bed',
    'japanese': '\u65e5\u8bed', 'korean': '\u97e9\u8bed',
    'arabic': '\u963f\u62c9\u4f2f\u8bed', 'dutch': '\u8377\u5170\u8bed',
    'turkish': '\u571f\u8033\u5176\u8bed', 'polish': '\u6ce2\u5170\u8bed',
    'swedish': '\u745e\u5178\u8bed', 'danish': '\u4e39\u9ea6\u8bed',
    'norwegian': '\u632a\u5a01\u8bed', 'finnish': '\u82ac\u5170\u8bed',
    'thai': '\u6cf0\u8bed', 'vietnamese': '\u8d8a\u5357\u8bed',
    'indonesian': '\u5370\u5c3c\u8bed', 'malay': '\u9a6c\u6765\u8bed',
    'hindi': '\u5370\u5730\u8bed', 'bengali': '\u5b5f\u52a0\u62c9\u8bed',
    'ukrainian': '\u4e4c\u514b\u5170\u8bed', 'czech': '\u6377\u514b\u8bed',
    'hungarian': '\u5308\u7259\u5229\u8bed', 'romanian': '\u7f57\u9a6c\u5c3c\u4e9a\u8bed',
    'greek': '\u5e0c\u814a\u8bed', 'hebrew': '\u5e0c\u4f2f\u6765\u8bed',
    'catalan': '\u52a0\u6cf0\u7f57\u5c3c\u4e9a\u8bed', 'croatian': '\u514b\u7f57\u5730\u4e9a\u8bed',
    'slovak': '\u65af\u6d1b\u4f10\u514b\u8bed', 'bulgarian': '\u4fdd\u52a0\u5229\u4e9a\u8bed',
    'lithuanian': '\u7acb\u9676\u5b9b\u8bed', 'latvian': '\u62c9\u8131\u7ef4\u4e9a\u8bed',
    'estonian': '\u7231\u6c99\u5c3c\u4e9a\u8bed', 'slovenian': '\u65af\u6d1b\u6587\u5c3c\u4e9a\u8bed',
    'serbian': '\u585e\u5c14\u7ef4\u4e9a\u8bed', 'persian': '\u6ce2\u65af\u8bed',
    'urdu': '\u4e4c\u5c14\u90fd\u8bed', 'tamil': '\u6cf0\u7c73\u5c14\u8bed',
    'telugu': '\u6cf0\u5362\u56fa\u8bed', 'filipino': '\u83f2\u5f8b\u5bbe\u8bed',
    'kazakh': '\u54c8\u8428\u514b\u8bed', 'uzbek': '\u4e4c\u5179\u522b\u514b\u65af\u5766\u8bed',
    'afrikaans': '\u5357\u975e\u8377\u5170\u8bed', 'armenian': '\u4e9a\u7f8e\u5c3c\u4e9a\u8bed',
    'azerbaijani': '\u963f\u585e\u62dc\u7586\u8bed', 'belarusian': '\u767d\u4fc4\u7f57\u65af\u8bed',
    'georgian': '\u683c\u9c81\u5409\u4e9a\u8bed', 'icelandic': '\u51b0\u5c9b\u8bed',
    'irish': '\u7231\u5c14\u5170\u8bed', 'khmer': '\u67ec\u57d4\u5be8\u8bed',
    'kannada': '\u5361\u7eb3\u8fbe\u8bed', 'lao': '\u8001\u631d\u8bed',
    'latvian': '\u62c9\u8131\u7ef4\u4e9a\u8bed', 'macedonian': '\u9a6c\u5176\u987f\u8bed',
    'maltese': '\u9a6c\u8033\u4ed6\u8bed', 'mongolian': '\u8499\u53e4\u8bed',
    'burmese': '\u7f05\u7538\u8bed', 'nepali': '\u5c3c\u6cca\u5c14\u8bed',
    'sinhala': '\u50e7\u4f3d\u7f57\u8bed', 'swahili': '\u65af\u74e6\u5e0c\u91cc\u8bed',
    'albanian': '\u963f\u5c14\u5df4\u5c3c\u4e9a\u8bed', 'bosnian': '\u6ce2\u65af\u5c3c\u4e9a\u8bed',
    'simplified chinese': '\u7b80\u4f53\u4e2d\u6587', 'traditional chinese': '\u7e41\u4f53\u4e2d\u6587',
    'chinese': '\u4e2d\u6587', 'brazilian portuguese': '\u5df4\u897f\u8461\u8404\u7259\u8bed',
  };

  const translateText = (text) => {
    if (!text) return text;
    return text.replace(/[A-Za-z][A-Za-z\s&]+?[A-Za-z]/g, (match) => {
      const lower = match.toLowerCase().trim();
      return TRANSLATE_MAP[lower] || match;
    });
  };




  const AppExtractor = {
    getRowByKeys(dictKeys) {
      const section = document.querySelector('#information');
      if (!section) return null;
      const term = [...section.querySelectorAll('dt')].find((el) => {
        const txt = Utils.clean(el.textContent).toLowerCase();
        return dictKeys.some(key => txt.includes(key));
      });
      return term?.nextElementSibling || null;
    },
 
    getName() { try { return Utils.clean(document.querySelector('main h1')?.textContent || document.querySelector('h1')?.textContent) || '未识别应用'; } catch { return '识别异常'; } },
    getDeveloper() {
      try {
        return Utils.clean(this.getRowByKeys(I18N_DICT.developer)?.textContent)
          || Utils.clean(document.querySelector('#informationRibbon a[href*="/developer/"] [role="definition"]')?.textContent)
          || Utils.clean(document.querySelector('.app-header__identity a[href*="/developer/"]')?.textContent)
          || '未展示';
      } catch { return '解析异常'; }
    },
 
    getPrice() {
      try {
        const mainTitle = document.querySelector('main h1') || document.querySelector('h1');
        const header = mainTitle?.closest('section');
        const candidates = [...(header?.querySelectorAll('p') || [])].map((el) => Utils.clean(el.textContent));
        const globalPriceRegex = /(?:[$€£¥₩₹₪₫฿R$]|USD|EUR|GBP|CNY|JPY|KRW)\s?\d|^(free|免费|無料|무료|gratis|gratuit)/i;
        const attr = candidates.find((text) => globalPriceRegex.test(text));
        if (!attr) return '未展示';
        const parts = attr.split(/\s*[·•]\s*/).map(Utils.clean);
        const pricePart = parts.find(p => !I18N_DICT.priceKeywords.some(k => p.toLowerCase().includes(k)));
        return pricePart || parts[0] || '未展示';
      } catch { return '解析异常'; }
    },
 
    getRating() {
      try {
        const link = document.querySelector('#informationRibbon a[href="#productRatings"]');
        if (!link) return { score: '暂无评分', count: '' };
        const label = link.querySelector('[aria-label]')?.getAttribute('aria-label') || '';
        const scoreMatch = label.match(/([\d.]+)\s*(?:\/|点|점|★|\s|Stars)/i);
        const score = scoreMatch ? scoreMatch[1] : Utils.clean(link.querySelector('[aria-hidden="true"]')?.textContent);
        const count = Utils.clean(link.querySelector('[role="term"]')?.textContent || link.querySelector('.app-header__rating-count')?.textContent);
        return { score: score ? `${score} / 5` : '暂无评分', count: count || '' };
      } catch { return { score: '暂无', count: '' }; }
    },
 
    getCompatibility() {
      try {
        const row = this.getRowByKeys(I18N_DICT.compatibility);
        const fullText = Utils.clean(row?.querySelector('summary')?.textContent || row?.textContent);
        if (!fullText) return '未展示';
        const match = fullText.match(/(?:iOS|iPadOS|macOS|watchOS|tvOS|visionOS)\s?\d+(?:\.\d+)?(?:\.\d+)?/i);
        return match ? match[0] : fullText;
      } catch { return '暂无数据'; }
    },

    getLanguages() {
      try {
        const row = this.getRowByKeys(I18N_DICT.languages);
        if (!row) return '未展示';
        let text = Utils.clean(row.textContent);
        if (!text) return '未展示';
        text = text.replace(/^.+?及其他\s*\d+\s*[种種][语語][言]?\s*/, '')
                   .replace(/^.+?和另外\s*\d+\s*[种種]?\s*/, '')
                   .replace(/^.+?\s+and\s+\d+\s+more\s*/i, '');
        return translateText(text) || '未展示';
      } catch { return '解析异常'; }
    },

    getSize() {
      try {
        const row = this.getRowByKeys(I18N_DICT.size);
        const text = Utils.clean(row?.textContent);
        if (text) return text;
        const section = document.querySelector('#information');
        if (!section) return '未展示';
        const allDd = [...section.querySelectorAll('dd')];
        for (const dd of allDd) {
          const t = Utils.clean(dd.textContent);
          if (/[\d.,]+\s*(MB|GB|KB|兆)/i.test(t)) return t;
        }
        return '未展示';
      } catch { return '解析异常'; }
    },

    getDescription() {
      try {
        const skipRe = /what.*new|新功能|新機能|새로운 기능|quoi de neuf|novedades|novità|neuheiten|rating|review|评分|評分|評論|评论|평가|レビュー|rezension|avis|valoración/i;
        const isSkipSection = (el) => {
          const section = el.closest('section');
          if (!section) return false;
          const heading = section.querySelector('h2, h3, [class*="heading"]');
          return skipRe.test(Utils.clean(heading?.textContent));
        };
        const isAfterRatings = (el) => {
          const allHeadings = document.querySelectorAll('h2, h3, [class*="heading"]');
          for (const h of allHeadings) {
            if (skipRe.test(Utils.clean(h.textContent))) {
              if (el.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_PRECEDING) return true;
              break;
            }
          }
          return false;
        };
        const isReviewContent = (text) => {
          if (/\d{1,2}月\d{1,2}日.*\d+\s*(星|star)/i.test(text)) return true;
          if (/^\d+\s*(星|star).*\d{1,2}月\d{1,2}日/i.test(text)) return true;
          if ((text.match(/★|☆/g) || []).length >= 3) return true;
          return false;
        };
        const candidates = [
          document.querySelector('section[data-test-id="app-description"]'),
          document.querySelector('[itemprop="description"]'),
          document.querySelector('[class*="description"]'),
          document.querySelector('.information-list__item__content')
        ].filter(Boolean);
        for (const descEl of candidates) {
          if (isSkipSection(descEl) || isAfterRatings(descEl)) continue;
          const txt = Utils.clean(descEl.textContent);
          if (txt.length > 20 && !isReviewContent(txt)) return txt.length > 300 ? txt.slice(0, 297) + '...' : txt;
        }
        const main = document.querySelector('main') || document.body;
        const allP = [...main.querySelectorAll('p, div')];
        let bestEl = null, bestLen = 0;
        for (const el of allP) {
          if (isSkipSection(el) || isAfterRatings(el)) continue;
          const txt = Utils.clean(el.textContent);
          if (txt.length >= 100 && txt.length < 3000 && txt.length > bestLen && !isReviewContent(txt)
            && !el.querySelector('h1, h2, h3, h4, nav') && el.closest('#information') === null) {
            bestEl = el;
            bestLen = txt.length;
          }
        }
        if (bestEl) {
          const txt = Utils.clean(bestEl.textContent);
          return txt.length > 300 ? txt.slice(0, 297) + '...' : txt;
        }
        return '暂无介绍';
      } catch { return '解析异常'; }
    },

    getCategory() {
      try {
        const row = this.getRowByKeys(I18N_DICT.category);
        const text = Utils.clean(row?.textContent);
        if (text) return translateText(text);
        const link = document.querySelector('a[href*="/category/"], a[href*="/chart/"]');
        if (link) return translateText(Utils.clean(link.textContent));
        return '未展示';
      } catch { return '解析异常'; }
    },

    getAgeRating() {
      try {
        const row = this.getRowByKeys(I18N_DICT.ageRating);
        const text = Utils.clean(row?.textContent);
        if (text) {
          const m = text.match(/(\d+)\s*\+?/);
          return m ? `${m[1]}+` : text;
        }
        const info = document.querySelector('#information');
        if (info) {
          const allText = Utils.clean(info.textContent);
          const m2 = allText.match(/(?:age|ages?|rating|年龄)\s*(\d+)\s*\+?/i);
          if (m2) return `${m2[1]}+`;
        }
        return '未展示';
      } catch { return '解析异常'; }
    },

    getIconUrl() {
      try {
        const mainTitle = document.querySelector('main h1') || document.querySelector('h1');
        const pic = mainTitle?.closest('[data-test-id="shelf-wrapper"]')?.querySelector('[data-testid="artwork-component"] picture');
        const img = pic?.querySelector('img');
        if (img?.currentSrc && !img.currentSrc.includes('/assets/artwork/1x1.gif')) return img.currentSrc;
        return pic?.querySelector('source[srcset]')?.srcset?.split(',')[0].trim().split(/\s+/)[0] || '';
      } catch { return ''; }
    },
 
    getRantBaseUrl() {
      try {
        const match = window.location.href.match(/\/app\/([^/]+)\/id(\d+)/);
        if (!match) return 'https://rantbase.app';
 
        let slugName = decodeURIComponent(match[1]); // 先进行 URL 解码
        const appId = match[2];
 
        // 清洗 slug，只保留小写英文和数字
        let cleanSlug = slugName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-') // 非英文数字替换为连字符 -
          .replace(/^-+|-+$/g, '');    // 去掉前后的连字符 -
 
        // 如果清洗后 slug 变为空（例如纯中文），则直接匹配类似 /-713947342 的规则
        if (!cleanSlug) {
          return `https://rantbase.app/review/-${appId}`;
        }
 
        const words = cleanSlug.split('-');
        if (words.length > 3) {
          const searchQuery = words.length > 2 ? `${words[0]} ${words[1]}` : words[0];
          return `https://rantbase.app/zh/search?q=${encodeURIComponent(searchQuery)}`;
        } else {
          return `https://rantbase.app/review/${cleanSlug}-${appId}`;
        }
      } catch (e) {
        return 'https://rantbase.app';
      }
    },
 
    parseIap() {
      try {
        let row = this.getRowByKeys(I18N_DICT.iap);
        if (!row) {
          const allRows = document.querySelectorAll('#information dd');
          row = [...allRows].find(dd => dd.querySelector('details') !== null)
                || [...document.querySelectorAll('#information dt')].find(dt => I18N_DICT.iap.some(k => dt.textContent.toLowerCase().includes(k)))?.nextElementSibling;
        }
        const details = row?.querySelector('details');
        const hasText = Utils.clean(details?.querySelector('summary')?.textContent || row?.textContent);
        const items = [...(details?.querySelectorAll('li') || [])].map((li) => {
          const pair = li.querySelector('.text-pair') || li.querySelector('div:has(> span + span)');
          const spans = [...(pair?.querySelectorAll(':scope > span') || [])].map(el => Utils.clean(el.textContent));
          return spans.length >= 2 ? { name: spans[0], price: spans.at(-1) } : null;
        }).filter(Boolean).slice(0, CONFIG.MAX_IAP_ITEMS);
 
        const isNegative = /^(no|无|아니요|nein|non|falso)$/i.test(hasText);
        let hasIapFlag = details !== null || items.length > 0 || (hasText.length > 0 && !isNegative) || I18N_DICT.priceKeywords.some(k => hasText.toLowerCase().includes(k));
        if (isNegative) hasIapFlag = false;
        return { details, hasIap: !!hasIapFlag, items };
      } catch { return { details: null, hasIap: false, items: [] }; }
    },
 
    fetchLowestPrice(appId) {
      return new Promise((resolve) => {
        const defaultData = { price: '暂无数据', region: '', url: `https://appstoreprice.org/zh/apps/${appId}` };
        if (!appId) return resolve({ price: '未知', region: '', url: '' });
 
        GM_xmlhttpRequest({
          method: 'GET',
          url: `https://appstoreprice.org/zh/apps/${appId}`,
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36" },
          onload: function(response) {
            try {
              if (response.status !== 200) return resolve({ price: '需验证/受限', region: '', url: defaultData.url });
              const parser = new DOMParser();
              const doc = parser.parseFromString(response.responseText, 'text/html');
 
              let targetPrice = '';
              let targetRegion = '';
 
              const rows = doc.querySelectorAll('table tr, tbody tr');
              const parsedRows = [];
              rows.forEach(row => {
                const cells = [...row.querySelectorAll('td, th')].map(c => Utils.clean(c.textContent));
                if (cells.length >= 2) {
                  const rowText = cells.join(' ');
                  const rmbMatch = rowText.match(/¥\s*([\d.,]+)/);
                  if (rmbMatch) {
                    const rmbValue = parseFloat(rmbMatch[1].replace(/,/g, ''));
                    if (!isNaN(rmbValue)) {
                      let validRegion = '';
                      for (let i = 0; i < cells.length; i++) {
                        let cellVal = cells[i];
                        if (cellVal && !/^\d+$/.test(cellVal) && !/^\[\d+\]$/.test(cellVal) && !cellVal.includes('低价区') && cellVal.length < 25) {
                          cellVal = cellVal.replace(/[()（）\[\]]/g, '').replace(/\b\d+\b/g, '').trim();
                          if (cellVal.length > 0) {
                            validRegion = cellVal;
                            break;
                          }
                        }
                      }
 
                      if (validRegion) {
                        const allNumMatches = rowText.replace(/¥\s*[\d.,]+/g, '').match(/[\d,.]+/g) || [];
                        const filteredNums = allNumMatches.filter(n => n.replace(/,/g, '').length >= 3);
                        let extractedPrice = filteredNums.sort((a, b) => b.length - a.length)[0] || '';
 
                        const currencyMatch = rowText.replace(/CNY|RMB/gi, '').match(/[a-zA-Z]{3}/);
                        const currencyCode = currencyMatch ? currencyMatch[0].toUpperCase() : '';
 
                        let finalPriceStr = extractedPrice;
                        if (finalPriceStr && currencyCode) {
                          finalPriceStr = `${currencyCode} ${finalPriceStr}`;
                        }
 
                        parsedRows.push({
                          rmb: rmbValue,
                          region: validRegion,
                          fullPrice: finalPriceStr,
                          currencyCode: currencyCode
                        });
                      }
                    }
                  }
                }
              });
 
              if (parsedRows.length > 0) {
                parsedRows.sort((a, b) => a.rmb - b.rmb);
                const bestRow = parsedRows[0];
                targetPrice = bestRow.fullPrice ? `${bestRow.fullPrice} (约¥${bestRow.rmb})` : `约¥${bestRow.rmb}`;
                targetRegion = bestRow.region;
              }
 
              resolve({
                price: Utils.clean(targetPrice) || '未录入',
                region: Utils.clean(targetRegion) || '海外区',
                url: `https://appstoreprice.org/zh/apps/${appId}`
              });
            } catch (e) { resolve({ price: '解析失败', region: '', url: defaultData.url }); }
          },
          onerror: function() { resolve({ price: '网络错误', region: '', url: defaultData.url }); }
        });
      });
    },
 
    async run() {
      let iap = this.parseIap();
      if (iap.hasIap && iap.items.length === 0 && iap.details) {
        const wasOpen = iap.details.open;
        if (!wasOpen) {
          await new Promise((resolve) => {
            const obs = new MutationObserver(() => { if (this.parseIap().items.length > 0) { obs.disconnect(); clearTimeout(t); resolve(); } });
            const t = setTimeout(() => { obs.disconnect(); resolve(); }, 1200);
            obs.observe(iap.details, { childList: true, subtree: true });
            iap.details.open = true;
          });
          iap = this.parseIap();
          if (!wasOpen && iap.details) iap.details.open = false;
        }
      }
 
      const appId = location.pathname.match(/id(\d+)/)?.[1] || '';
      const localPrice = this.getPrice();
      const ratingData = this.getRating();
      return {
        name: this.getName(),
        developer: this.getDeveloper(),
        price: localPrice,
        isFree: /^(free|免费|無料|무료|gratis|gratuit)/i.test(localPrice),
        ratingScore: ratingData.score,
        ratingCount: ratingData.count,
        compatibility: this.getCompatibility(),
        iconUrl: this.getIconUrl(),
        appId,
        hasIap: iap.hasIap && (iap.items.length > 0 || iap.details !== null),
        iapItems: iap.items,
        pageUrl: appId ? `https://apps.apple.com/us/app/id${appId}` : location.href.split('?')[0],
        rantbaseUrl: this.getRantBaseUrl(),
        lowestPrice: { price: '查询中...', region: '', url: '' },
        languages: this.getLanguages(),
        size: this.getSize(),
        description: this.getDescription(),
        category: this.getCategory(),
        ageRating: this.getAgeRating()
      };
    },
 
    toOutputText(d) {
      const displayIap = (d.hasIap && d.iapItems.length > 0) ? '有' : '无';
      const lowestInfo = (d.lowestPrice && d.lowestPrice.price && d.lowestPrice.price !== '查询中...') ? `\n全球最低价参考：[${d.lowestPrice.region}] ${d.lowestPrice.price}` : '';
      const parts = [
        `应用名称：${d.name}\n开发者：${d.developer}\n类别：${d.category || '未展示'}\n评分：${d.ratingScore} (${d.ratingCount || '暂无样本'})\n最低兼容系统：${d.compatibility}`,
        `应用价格：${d.price}${lowestInfo}\nApp 内购买：${displayIap}\n大小：${d.size || '未展示'}\n语言：${d.languages || '未展示'}`
      ];
      if (d.description && d.description !== '暂无介绍') {
        parts.push(`App 介绍：${d.description}`);
      }
      if (d.hasIap && d.iapItems.length > 0) {
        const iapLines = d.iapItems.map((item, i) => `${i + 1}. ${item.name}｜${item.price}`);
        parts.push(`App 内购买项目（网页展示 ${d.iapItems.length} 项）\n${iapLines.join('\n')}`);
      }
      parts.push(`App ID：${d.appId || '未识别'}\n应用图标：${d.iconUrl || '未展示'}\n精简链接：${d.pageUrl}\n价格比对页：${d.lowestPrice.url || '—'}\nRantBase：${d.rantbaseUrl}`);
      return parts.join('\n\n');
    }
  };
 
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };
 
  const View = {
    getStyles() {
      return `
        :host { all: initial; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }
 
        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --apple-blue: #0071e3; --apple-blue-hover: #0077ed; --apple-green: #34c759; --apple-green-bg: rgba(52, 199, 89, 0.12);
        }
        :host(.dark) {
          --bg-panel: rgba(22, 22, 23, 0.92); --bg-card: #232324; --text-main: #f5f5f7; --text-sub: #86868b;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #e3e3e8; --shadow-panel: 0 24px 64px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08);
          --apple-blue: #0A84FF; --apple-blue-hover: #228FFF; --apple-green: #30D158; --apple-green-bg: rgba(48, 209, 88, 0.15);
        }
 
        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff; background: #1d1d1f; box-shadow: 0 6px 20px rgba(0,0,0,0.22), 0 2px 6px rgba(0,0,0,0.1);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); color: var(--apple-blue); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: currentColor; }
        .launcher[hidden] { display: none; }
 
        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }
 
        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }
 
        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }
 
        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }
        .identity { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 64px; height: 64px; object-fit: cover; border-radius: 13.5px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
 
        h1 { margin: 0 0 2px; font-size: 17px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .developer { margin: 0; font-size: 12px; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }
 
        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }
 
        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
 
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }
 
        .metric .lowest-display-box {
          margin-top: auto; font-size: 11px; font-weight: 600; color: #ff9500;
          display: block; word-break: break-all; border-top: 1px dashed var(--border-inline); padding-top: 4px;
        }
        :host(.dark) .metric .lowest-display-box { color: #ffd60a; }
 
        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }
 
        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--apple-blue); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }
 
        .price-smart-link { color: var(--apple-blue); }
        .price-smart-link:hover { background: var(--apple-blue-hover); color: #fff; }
 
        .iap-item-copy-btn {
          width: 22px; height: 22px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--text-sub); background: transparent; transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
          margin-left: 6px;
        }
        .iap-item-copy-btn:hover { background: var(--bg-btn-icon-hover); color: var(--apple-blue); }
        .iap-item-copy-btn:active { transform: scale(0.90); }
        .iap-item-copy-btn svg { width: 10px; height: 10px; display: block; }
 
        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--apple-blue); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }
 
        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }

        .custom-link-card { grid-template-columns: 1fr 32px !important; gap: 8px !important; }
        .custom-link-input {
          width: 100%; height: 30px; border: 1px solid var(--border-inline); border-radius: 8px;
          padding: 0 10px; font-size: 12px; color: var(--text-main); background: var(--bg-card);
          outline: none; transition: border-color .2s, box-shadow .2s;
          font-family: ${OMNI_FONT_MONO};
        }
        .custom-link-input:focus { border-color: var(--apple-blue); box-shadow: 0 0 0 3px rgba(0,122,255,0.12); }
        .custom-link-input::placeholder { color: var(--text-sub); font-family: ${OMNI_FONT}; }
        .custom-link-btn {
          width: 32px; height: 32px; display: grid; place-items: center; border: 0; border-radius: 8px;
          cursor: pointer; color: #fff; background: var(--apple-blue);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .custom-link-btn:hover { background: var(--apple-blue-hover); transform: scale(1.05); }
        .custom-link-btn:active { transform: scale(0.92); }
        .custom-link-btn svg { width: 14px; height: 14px; }
        .custom-qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .custom-qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        
        .custom-note-card { grid-template-columns: 1fr !important; gap: 0 !important; }
        .custom-note-card > div { min-width: 0; }
        .custom-note-input {
          width: 100%; min-height: 52px; max-height: 180px; resize: vertical;
          border: 1px solid var(--border-inline); border-radius: 8px;
          padding: 8px 10px; font-size: 12px; line-height: 1.6; color: var(--text-main);
          background: var(--bg-card); outline: none; box-sizing: border-box;
          transition: border-color .2s, box-shadow .2s;
          font-family: ${OMNI_FONT};
        }
        .custom-note-input:focus { border-color: var(--apple-blue); box-shadow: 0 0 0 3px rgba(0,122,255,0.12); }
        .custom-note-input::placeholder { color: var(--text-sub); }
 
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
 
        .apple-action-btn .svg-check, .iap-item-copy-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
 
        .apple-action-btn.success, .iap-item-copy-btn.success, .mini-copy-btn.success {
          color: var(--apple-green) !important;
          background: var(--apple-green-bg) !important;
          transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .iap-item-copy-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .iap-item-copy-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }
 
        .section { margin-top: 14px; }
        .section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
        h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text-sub); }
 
        .iap-list { margin: 0; padding: 0; list-style: none; background: var(--bg-card); border-radius: 12px; padding: 0 12px; border: 0.5px solid var(--border-inline); }
        .iap-list li { display: grid; grid-template-columns: 22px minmax(0,1fr) auto auto; align-items: center; gap: 4px; min-height: 36px; border-bottom: 1px solid var(--border-inline); font-size: 11px; }
        .iap-list li:last-child { border-bottom: 0; }
        .iap-list .index { color: var(--text-sub); font-family: monospace; }
        .iap-list .iap-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 4px; }
        .iap-list .iap-price { font-weight: 700; color: var(--text-main); }
 
        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--apple-blue); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--apple-blue-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: var(--apple-green) !important; }
        .copy-button svg { width: 14px; height: 14px; }
 
        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--apple-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--apple-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--apple-green) !important; background: var(--apple-green-bg) !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }
 
        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },
 
    build(data) {
      const showIapListSection = data.hasIap && data.iapItems.length > 0;
 
      const iapRows = data.iapItems.map((item, index) => {
        const safeName = Utils.escapeHtml(item.name);
        const safePrice = Utils.escapeHtml(item.price);
        return `
          <li>
            <span class="index">${String(index + 1).padStart(2, '0')}</span>
            <span class="iap-name" title="${safeName}">${safeName}</span>
            <span class="iap-price">${safePrice}</span>
            <button class="iap-item-copy-btn" type="button" data-name="${safeName}" data-price="${safePrice}" title="复制此项名称与价格">
              ${Utils.getIcon('copy', 'svg-copy')}
              ${Utils.getIcon('check', 'svg-check')}
            </button>
          </li>`;
      }).join('');
 
      const linkButtonHtml = `<button class="apple-action-btn price-smart-link" type="button" title="查看全球比价走势图">${Utils.getIcon('external')}</button>`;
 
      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden><svg viewBox="0 0 24 24"><path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,21.97C14.32,22,13.89,21.18,12.37,21.18C10.84,21.18,10.37,21.95,9.1,22C7.79,22.05,6.8,20.68,5.96,19.47C4.25,17,2.94,12.45,4.7,9.39C5.57,7.87,7.13,6.91,8.82,6.88C10.1,6.86,11.32,7.75,12.11,7.75C12.89,7.75,14.37,6.68,15.92,6.84C16.57,6.87,18.39,7.1,19.56,8.82C19.47,8.88,17.39,10.1,17.41,12.63C17.44,15.65,20.06,16.66,20.1,16.67C20.08,16.74,19.67,18.11,18.71,19.5M15.97,4.17C16.63,3.37,17.07,2.28,16.95,1C16,1.04,14.9,1.6,14.24,2.38C13.68,3.04,13.19,4.14,13.34,5.39C14.39,5.47,15.4,4.88,15.97,4.17Z"/></svg></button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px;"><path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,21.97C14.32,22,13.89,21.18,12.37,21.18C10.84,21.18,10.37,21.95,9.1,22C7.79,22.05,6.8,20.68,5.96,19.47C4.25,17,2.94,12.45,4.7,9.39C5.57,7.87,7.13,6.91,8.82,6.88C10.1,6.86,11.32,7.75,12.11,7.75C12.89,7.75,14.37,6.68,15.92,6.84C16.57,6.87,18.39,7.1,19.56,8.82C19.47,8.88,17.39,10.1,17.41,12.63C17.44,15.65,20.06,16.66,20.1,16.67C20.08,16.74,19.67,18.11,18.71,19.5M15.97,4.17C16.63,3.37,17.07,2.28,16.95,1C16,1.04,14.9,1.6,14.24,2.38C13.68,3.04,13.19,4.14,13.34,5.39C14.39,5.47,15.4,4.88,15.97,4.17Z"/></svg> App Store Master</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.iconUrl ? `<img class="app-icon" src="${Utils.escapeHtml(data.iconUrl)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:#1d1d1f;color:#fff;font-size:24px;font-weight:700;border-radius:13.5px;width:64px;height:64px;">${Utils.escapeHtml(data.name.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.name)}</h1>
                <p class="developer">${Utils.escapeHtml(data.developer)}</p>
                <span class="id-chip">ID ${Utils.escapeHtml(data.appId || '—')}</span>
                <button class="apple-action-btn name-copy-btn" type="button" title="复制软件名称">
                  ${Utils.getIcon('copy', 'svg-copy')}
                  ${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            <div class="metrics">
 
              <div class="metric">
                <label>评分 & 真实口碑</label>
                <span class="content-span">${Utils.escapeHtml(data.ratingScore)}</span>
                ${data.ratingCount ? `<span class="sub-span">${Utils.escapeHtml(data.ratingCount)}</span>` : ''}
                <button class="apple-action-btn rantbase-link-btn" type="button" title="去 RantBase 查看真实毒舌评价" style="top:8px; right:8px;">
                  ${Utils.getIcon('rantbase')}
                </button>
              </div>
 
              <div class="metric price-container">
                <label>应用价格</label>
                <span class="content-span">${Utils.escapeHtml(data.price)}</span>
                <div class="lowest-display-box target-lowest-text" data-type="price">正在同步精算...</div>
                ${!data.isFree ? linkButtonHtml : ''}
              </div>
 
              <div class="metric">
                <label>最低兼容系统</label>
                <span class="content-span">${Utils.escapeHtml(data.compatibility)}</span>
                <button class="apple-action-btn system-copy-btn" type="button" title="复制兼容系统要求">
                  ${Utils.getIcon('copy', 'svg-copy')}
                  ${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
 
              <div class="metric iap-container">
                <label>App 内购买</label>
                <span class="content-span">${(data.hasIap && data.iapItems.length > 0) ? `有 · ${data.iapItems.length} 项` : '无'}</span>
                <div class="lowest-display-box target-lowest-text" data-type="iap">正在同步精算...</div>
                ${data.isFree ? linkButtonHtml : ''}
              </div>

              <div class="metric">
                <label>类别</label>
                <span class="content-span">${Utils.escapeHtml(data.category)}</span>
                <button class="apple-action-btn cat-copy-btn" type="button" title="复制类别">
                  ${Utils.getIcon('copy', 'svg-copy')}
                  ${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>大小</label>
                <span class="content-span">${Utils.escapeHtml(data.size)}</span>
                <button class="apple-action-btn size-copy-btn" type="button" title="复制应用大小">
                  ${Utils.getIcon('copy', 'svg-copy')}
                  ${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${data.languages && data.languages !== '未展示' ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>语言</label>
                <p class="desc-text lang-text">${Utils.escapeHtml(data.languages)}</p>
              </div>` : ''}

              ${data.description && data.description !== '暂无介绍' ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>App 介绍</label>
                <p class="desc-text app-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>精简链接 (点击扫码)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">手机相机扫码</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}
                  ${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric full-width custom-link-card" style="position: relative;">
                <div style="min-width: 0; flex: 1;">
                  <label>自定义链接</label>
                  <input class="custom-link-input" type="text" placeholder="输入任意链接生成二维码" spellcheck="false" autocomplete="off" />
                </div>
                <button class="custom-link-btn" type="button" title="生成二维码">
                  ${Utils.getIcon('external')}
                </button>
                <div class="qr-popup custom-qr-popup">
                  <div class="custom-qr-canvas-holder"></div>
                  <span class="qr-popup-tip">自定义链接扫码</span>
                </div>
              </div>

              <div class="metric full-width custom-note-card">
                <div>
                  <label>备注</label>
                  <textarea class="custom-note-input" rows="2" placeholder="填写备注，导出卡片会同步显示在 App 介绍下方" spellcheck="false"></textarea>
                </div>
              </div>
            </div>
            ${showIapListSection ? `<section class="section"><div class="section-head"><h2>App 内购买项目列表</h2></div><ol class="iap-list">${iapRows}</ol></section>` : ''}
          </div>
 
          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>复制信息</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="复制分享图片到剪贴板">${Utils.getIcon('image')}<span>复制图片</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="导出分享图片">${Utils.getIcon('download')}<span>导出</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="切换深浅主题"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  const ShareCard = {
    async render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
        ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
        ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.iconUrl);
      const qrCvs = await genQR(STATE.customLink || data.pageUrl);

      // 保留手动换行：按段落折行（备注等多行文本用）
      const wrapRich = (ctx, text, maxW) => {
        const lines = [];
        String(text).split(/\r?\n/).forEach((para) => {
          if (!para) { lines.push(''); return; }
          lines.push(...wrapText(ctx, para, maxW));
        });
        return lines;
      };

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = data.description && data.description !== '\u6682\u65e0\u4ecb\u7ecd';
      const hasLangs = data.languages && data.languages !== '\u672a\u5c55\u793a';
      const hasIapList = data.hasIap && data.iapItems.length > 0;
      const noteText = String(STATE.customNote || '').trim();
      const hasNote = !!noteText;

      // Pre-calculate height
      const tmpC = document.createElement('canvas').getContext('2d');
      // Identity + separator
      let estH = 44 + 110 + 28 + 1 + 20;
      // Metrics: 3 rows (rating+price, size+category, compat+langCount)
      estH += 86 * 3 + gap * 2 + 28 + 1 + 20;
      if (hasLangs) {
        tmpC.font = `13px ${F}`;
        const lLines = wrapText(tmpC, data.languages, W - pad * 2);
        estH += 24 + Math.min(lLines.length, 6) * 20 + (lLines.length > 6 ? 20 : 0) + 28;
      }
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 5) * 22 + (dLines.length > 5 ? 22 : 0) + 28;
      }
      if (hasNote) {
        tmpC.font = `14px ${F}`;
        const nLines = wrapRich(tmpC, noteText, W - pad * 2 - 28);
        estH += 24 + Math.min(nLines.length, 8) * 22 + (nLines.length > 8 ? 22 : 0) + 24 + 14;
      }
      if (hasIapList) estH += 28 + 24 + data.iapItems.length * 38 + 16;
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', blue: '#0071e3', green: '#34c759'
      };

      // ── Rounded card background ──
      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR);
      ctx.fill();
      ctx.save();
      rr(ctx, 0, 0, W, estH, cardR);
      ctx.clip();

      y = 44;

      // ── Identity ──
      const iconS = 110, iconR = 24, iconX = pad;
      if (iconImg) {
        ctx.save(); rr(ctx, iconX, y, iconS, iconS, iconR); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        ctx.fillStyle = C.main; rr(ctx, iconX, y, iconS, iconS, iconR); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.name).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;
      const maxTextW = W - tx - pad;

      // App name — progressive sizing: try large→small, single→wrap
      ctx.fillStyle = C.main;
      ctx.textBaseline = 'top';
      const fontSizes = [28, 26, 24, 22, 20, 18];
      let nameBottom = y + 50;
      let nameRendered = false;
      for (const sz of fontSizes) {
        if (nameRendered) break;
        ctx.font = `bold ${sz}px ${F}`;
        const lh = Math.round(sz * 1.3);
        if (ctx.measureText(data.name).width <= maxTextW) {
          ctx.fillText(data.name, tx, y + 18);
          nameBottom = y + 18 + sz + 4;
          nameRendered = true;
        } else {
          const wLines = []; let wLine = '';
          for (const ch of data.name) {
            const t = wLine + ch;
            if (ctx.measureText(t).width > maxTextW && wLine) { wLines.push(wLine); wLine = ch; }
            else wLine = t;
          }
          if (wLine) wLines.push(wLine);
          const maxL = 2;
          if (wLines.length <= maxL) {
            for (let i = 0; i < wLines.length; i++) {
              let lt = wLines[i];
              if (ctx.measureText(lt).width > maxTextW) lt = lt.slice(0, -1) + '\u2026';
              ctx.fillText(lt, tx, y + 18 + i * lh);
            }
            nameBottom = y + 18 + wLines.length * lh + 4;
            nameRendered = true;
          }
        }
      }
      if (!nameRendered) {
        ctx.font = `bold 18px ${F}`;
        const lh = 24;
        const fLines = []; let fLine = '';
        for (const ch of data.name) {
          const t = fLine + ch;
          if (ctx.measureText(t).width > maxTextW && fLine) { fLines.push(fLine); fLine = ch; }
          else fLine = t;
        }
        if (fLine) fLines.push(fLine);
        for (let i = 0; i < Math.min(fLines.length, 2); i++) {
          let lt = fLines[i];
          if (i === 1 && fLines.length > 2) { lt += '\u2026'; }
          else if (ctx.measureText(lt).width > maxTextW) { lt = lt.slice(0, -1) + '\u2026'; }
          ctx.fillText(lt, tx, y + 18 + i * lh);
        }
        nameBottom = y + 18 + Math.min(fLines.length, 2) * lh + 4;
      }

      ctx.fillStyle = C.sub; ctx.font = `500 16px ${F}`;
      ctx.fillText(data.developer, tx, nameBottom + 2);
      if (data.appId) {
        ctx.font = `11px ${OMNI_FONT_MONO}`;
        const chipTxt = `ID ${data.appId}`, chipW = ctx.measureText(chipTxt).width + 14;
        const chipY = nameBottom + 26;
        ctx.fillStyle = C.chip; rr(ctx, tx, chipY, chipW, 22, 5); ctx.fill();
        ctx.fillStyle = C.chipText; ctx.fillText(chipTxt, tx + 7, chipY + 5);
      }
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // ── Metric card helper ──
      const drawCard = (cx, cy, cw, ch, label, value) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill();
        ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = C.main; ctx.font = `bold 20px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 22 ? vTxt.slice(0, 21) + '\u2026' : vTxt, cx + 16, cy + 36);
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;

      // ── Row 1: 评分 & 真实口碑 + 应用价格 ──
      drawCard(pad, y, cardW, cardH, '\u8BC4\u5206 & \u771F\u5B9E\u53E3\u7891', data.ratingScore);
      if (data.ratingCount) {
        ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
        ctx.fillText(data.ratingCount, pad + 16, y + 62);
      }
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u5E94\u7528\u4EF7\u683C', data.price);
      y += cardH + gap;

      // ── Row 2: 最低兼容系统 + App 内购买 ──
      drawCard(pad, y, cardW, cardH, '\u6700\u4F4E\u517C\u5BB9\u7CFB\u7EDF', data.compatibility || '\u672A\u5C55\u793A');
      const iapVal = data.hasIap && data.iapItems && data.iapItems.length > 0
        ? `\u6709 \u00B7 ${data.iapItems.length} \u9879` : '\u65E0';
      drawCard(pad + cardW + gap, y, cardW, cardH, 'App \u5185\u8D2D\u4E70', iapVal);
      y += cardH + gap;

      // ── Row 3: 类别 + 大小 ──
      const catVal = data.category && data.category.length > 20
        ? data.category.slice(0, 18) + '\u2026' : (data.category || '\u672A\u5C55\u793A');
      drawCard(pad, y, cardW, cardH, '\u7C7B\u522B', catVal);
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u5927\u5C0F', data.size || '\u672A\u5C55\u793A');
      y += cardH + 28;

      ctx.strokeStyle = C.border;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // ── Languages (full-width section) ──
      if (hasLangs) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u8BED\u8A00', pad, y);
        y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const langLines = wrapText(ctx, data.languages, W - pad * 2);
        const maxLangLines = 6;
        for (let i = 0; i < Math.min(langLines.length, maxLangLines); i++) {
          ctx.fillText(langLines[i], pad, y); y += 20;
        }
        if (langLines.length > maxLangLines) {
          ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 20;
        }
        y += 8;
      }

      // ── Description ──
      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('App \u4ECB\u7ECD', pad, y);
        y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 5;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) {
          ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 22;
        }
        y += 10;
      }

      // ── Custom Note (备注) ──
      if (hasNote) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u5907\u6CE8', pad, y);
        y += 24;

        const noteW = W - pad * 2;
        const noteInnerW = noteW - 28;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const noteLines = wrapRich(ctx, noteText, noteInnerW);
        const maxNoteLines = 8;
        const shownLines = Math.min(noteLines.length, maxNoteLines);
        const moreLine = noteLines.length > maxNoteLines;
        const boxH = shownLines * 22 + (moreLine ? 22 : 0) + 24;

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.03)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
        ctx.fillStyle = C.card; rr(ctx, pad, y, noteW, boxH, 12); ctx.fill();
        ctx.restore();

        ctx.save();
        rr(ctx, pad, y, noteW, boxH, 12); ctx.clip();
        ctx.fillStyle = C.blue; ctx.fillRect(pad, y, 4, boxH);
        ctx.restore();

        const noteX = pad + 18;
        let noteY = y + 12;
        ctx.fillStyle = C.desc;
        for (let i = 0; i < shownLines; i++) { ctx.fillText(noteLines[i], noteX, noteY); noteY += 22; }
        if (moreLine) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', noteX, noteY); }
        y += boxH + 14;
      }

      // ── IAP List ──
      if (hasIapList) {
        y += 14;
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('App \u5185\u8D2D\u4E70\u9879\u76EE\u5217\u8868', pad, y);
        y += 24;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.03)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
        ctx.fillStyle = C.card; rr(ctx, pad, y, W - pad * 2, data.iapItems.length * 38 + 4, 12); ctx.fill();
        ctx.restore();
        data.iapItems.forEach((item, i) => {
          const ry = y + 10 + i * 38;
          if (i > 0) { ctx.strokeStyle = C.border; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(pad + 12, ry - 4); ctx.lineTo(W - pad - 12, ry - 4); ctx.stroke(); }
          ctx.fillStyle = C.sub; ctx.font = `11px monospace`; ctx.textBaseline = 'middle';
          ctx.fillText(String(i + 1).padStart(2, '0'), pad + 14, ry + 14);
          ctx.fillStyle = C.main; ctx.font = `13px ${F}`;
          const n = item.name.length > 28 ? item.name.slice(0, 27) + '\u2026' : item.name;
          ctx.fillText(n, pad + 44, ry + 14);
          ctx.font = `bold 13px ${F}`; ctx.textAlign = 'right';
          ctx.fillText(item.price, W - pad - 14, ry + 14);
          ctx.textAlign = 'left';
        });
        y += data.iapItems.length * 38 + 20;
      }

      // ── Bottom: QR + Watermark ──
      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill();
        ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS);
        ctx.restore();
        y += qrS + 28;
      }

      // ── Watermark ──
      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      // ── End clip & crop ──
      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg;
      rr(octx, 0, 0, W, finalH, cardR);
      octx.fill();
      octx.save();
      rr(octx, 0, 0, W, finalH, cardR);
      octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failed, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.name || 'App'}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');
      const themeBtn = shadow.querySelector('.theme-toggle');
      const tgBtn = shadow.querySelector('.telegram-link');
      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');

      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      const systemCopyBtn = shadow.querySelector('.system-copy-btn');
      const rantbaseBtn = shadow.querySelector('.rantbase-link-btn');
 
      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      themeBtn.addEventListener('click', () => ThemeManager.toggle(host));
 
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));
 
      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──
 
      const qrLayer = (() => {
 
        const panelEl = shadow.querySelector('.panel');
 
        if (!panelEl) return null;
 
        const existing = shadow.querySelector('.qr-layer');
 
        if (existing) return existing;
 
        const layer = document.createElement('div');
 
        layer.className = 'qr-layer';
 
        panelEl.appendChild(layer);
 
        return layer;
 
      })();
 
      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));
 
      const openQr = (popup, force) => {
 
        if (!popup) return;
 
        const on = popup.classList.contains('qr-active');
 
        closeAllQr();
 
        if (force || !on) popup.classList.add('qr-active');
 
      };
 
      if (qrLayer) {
 
        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {
 
          const row = popup.closest('.metric') || popup.parentElement;
 
          qrLayer.appendChild(popup);
 
          if (!row) return;
 
          row.addEventListener('click', (e) => {
 
            e.stopPropagation();
 
            if (e.target.closest('button, input, textarea, a')) return;
 
            openQr(popup);
 
          });
 
        });
 
        const panelEl = shadow.querySelector('.panel');
 
        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });
 
        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });
 
        g.closers.push(closeAllQr);
 
        if (!g.esc) {
 
          g.esc = true;
 
          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });
 
        }
 
      }

 
      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, {
            text: data.pageUrl,
            width: 110,
            height: 110,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
          });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
          console.error("本地二维码渲染失败: ", e);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }
 
      const handleCopyAction = async (btnElement, copyText) => {
        if (!btnElement || !copyText) return;
        try {
          await Utils.copy(copyText);
          btnElement.classList.add('success');
          setTimeout(() => { btnElement.classList.remove('success'); }, 1500);
        } catch (err) {
          console.error('复制出错：', err);
        }
      };
 
      if (nameCopyBtn) {
        nameCopyBtn.addEventListener('click', () => handleCopyAction(nameCopyBtn, data.name));
      }
 
      if (systemCopyBtn) {
        systemCopyBtn.addEventListener('click', () => handleCopyAction(systemCopyBtn, data.compatibility));
      }
 
      if (rantbaseBtn && data.rantbaseUrl) {
        rantbaseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.open(data.rantbaseUrl, '_blank');
        });
      }
 
      const itemCopyButtons = shadow.querySelectorAll('.iap-item-copy-btn');
      itemCopyButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const itemName = btn.getAttribute('data-name');
          const itemPrice = btn.getAttribute('data-price');
          const textToCopy = `${itemName}｜${itemPrice}`;
          handleCopyAction(btn, textToCopy);
        });
      });
 
      if (miniCopyBtn) {
        miniCopyBtn.addEventListener('click', () => handleCopyAction(miniCopyBtn, data.pageUrl));
      }
 
      OmniExporter.install(shadow, data, AppExtractor.toOutputText);

      // ── Category, Size & Age copy buttons ──
      const catCopyBtn = shadow.querySelector('.cat-copy-btn');
      if (catCopyBtn) {
        catCopyBtn.addEventListener('click', () => handleCopyAction(catCopyBtn, data.category));
      }

      const sizeCopyBtn = shadow.querySelector('.size-copy-btn');
      if (sizeCopyBtn) {
        sizeCopyBtn.addEventListener('click', () => handleCopyAction(sizeCopyBtn, data.size));
      }

      // ── Share Card: copy image to clipboard ──
      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const spanEl = sharecardCopyBtn.querySelector('span');
          if (spanEl) spanEl.textContent = '生成中…';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (spanEl) spanEl.textContent = ok === 'saved' ? '已下载' : (ok ? '已复制' : '不支持');
            setTimeout(() => {
              sharecardCopyBtn.classList.remove('success');
              if (spanEl) spanEl.textContent = '复制图片';
            }, 2000);
          } catch (e) {
            console.error('分享图片复制失败:', e);
            if (spanEl) spanEl.textContent = '失败';
            setTimeout(() => { if (spanEl) spanEl.textContent = '复制图片'; }, 2000);
          }
        });
      }

      // ── Share Card: export as PNG download ──
      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const spanEl = sharecardExportBtn.querySelector('span');
          if (spanEl) spanEl.textContent = '生成中…';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (spanEl) spanEl.textContent = '已导出';
            setTimeout(() => {
              sharecardExportBtn.classList.remove('success');
              if (spanEl) spanEl.textContent = '导出';
            }, 2000);
          } catch (e) {
            console.error('分享图片导出失败:', e);
            if (spanEl) spanEl.textContent = '失败';
            setTimeout(() => { if (spanEl) spanEl.textContent = '导出'; }, 2000);
          }
        });
      }

      AppExtractor.fetchLowestPrice(data.appId).then((lowestRes) => {
        data.lowestPrice = lowestRes;
 
        const priceTextBox = shadow.querySelector('.target-lowest-text[data-type="price"]');
        const iapTextBox = shadow.querySelector('.target-lowest-text[data-type="iap"]');
 
        let uiString = '暂无全球比价';
        if (lowestRes.price && lowestRes.price !== '查询中...' && lowestRes.price !== '暂无数据') {
          uiString = lowestRes.region ? `最低: [${lowestRes.region}] ${lowestRes.price}` : `最低: ${lowestRes.price}`;
        }
 
        if (data.isFree) {
          if (priceTextBox) priceTextBox.remove();
          if (iapTextBox) iapTextBox.textContent = uiString;
        } else {
          if (priceTextBox) priceTextBox.textContent = uiString;
          if (iapTextBox) iapTextBox.remove();
        }
 
        const activeSmartLink = shadow.querySelector('.price-smart-link');
        if (activeSmartLink && lowestRes.url) {
          activeSmartLink.addEventListener('click', (e) => { e.stopPropagation(); window.open(lowestRes.url, '_blank'); });
        }
      });

      // ── Custom Link: input + QR code generation ──
      const customLinkInput = shadow.querySelector('.custom-link-input');
      const customLinkBtn = shadow.querySelector('.custom-link-btn');
      const customQrHolder = shadow.querySelector('.custom-qr-canvas-holder');
      const customQrPopup = shadow.querySelector('.custom-qr-popup');
      let customQrInstance = null;

      const generateCustomQr = () => {
        const url = customLinkInput?.value?.trim();
        if (!url || !customQrHolder) return;
        STATE.customLink = url;
        // Clear previous QR code
        customQrHolder.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
          try {
            customQrInstance = new QRCode(customQrHolder, {
              text: url,
              width: 110,
              height: 110,
              colorDark: '#000000',
              colorLight: '#ffffff',
              correctLevel: QRCode.CorrectLevel.H
            });
            openQr(customQrPopup, true);
          } catch (e) {
            customQrHolder.innerHTML = '<span style="font-size:10px;color:#ff3b30;">生成失败</span>';
            console.error('[AppStoreExtractor] Custom QR error:', e);
          }
        }
      };

      if (customLinkBtn && customLinkInput) {
        customLinkBtn.addEventListener('click', generateCustomQr);
        customLinkInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); generateCustomQr(); }
        });
      }
      if (customLinkInput && STATE.customLink) customLinkInput.value = STATE.customLink;

      // ── Custom Note (备注): 双向同步到导出卡片 ──
      const customNoteInput = shadow.querySelector('.custom-note-input');
      if (customNoteInput) {
        if (STATE.customNote) customNoteInput.value = STATE.customNote;
        const syncNote = () => { STATE.customNote = customNoteInput.value || ''; };
        customNoteInput.addEventListener('input', syncNote);
        customNoteInput.addEventListener('change', syncNote);
      }
    }
  };
 
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        const rawData = await AppExtractor.run();
        const dataHash = JSON.stringify({ appId: rawData.appId, price: rawData.price, compatibility: rawData.compatibility, iapCount: rawData.iapItems.length });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;
 
        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        shadow.innerHTML = View.build(rawData);
        InteractionController.bind(shadow, rawData);
 
        const launcher = shadow.querySelector('.launcher');
        const panel = shadow.querySelector('.panel');
        if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }

        // Async translation for English content
        (async () => {
          const update = async (key, selector) => {
            if (!rawData[key]) return;
            rawData[key] = await OmniTranslator.auto(rawData[key]);
            const el = selector && shadow.querySelector(selector);
            if (el) el.textContent = rawData[key];
          };
          await update('name', 'h1');
          await update('description', '.app-desc-text');
          await update('languages', '.lang-text');
        })();
      }, delay);
    }
  };
 
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };
 
  PageObserver.init();

})();


// ============================================================
// TestFlight Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'testflight.apple.com') return;
  console.log('[OmniExtractor] Running TestFlight Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'testflight-info-extractor-host',
    STORAGE_THEME_KEY: 'testflight_extractor_theme',
    DEBOUNCE_DELAY: 300,
    ITUNES_TIMEOUT: 5000
  };

  // ══════════════════════════════════════════════
  // Module 1b: I18N_DICT
  // ══════════════════════════════════════════════
  const I18N_DICT = {
    platforms: ['platforms', 'platform', 'compatibility', 'compatible', '平台', '兼容性', '兼容'],
    bundleId: ['bundle', 'bundleid', 'bundle id', 'identifier', 'app id', '包名', '标识符'],
    version: ['version', '版本', 'バージョン', '버전'],
    build: ['build', '构建', 'ビルド', '빌드'],
    minOS: ['minimum os', 'requires', '最低系统', '最低兼容', '最小系统'],
    appSize: ['size', '大小', 'サイズ', '크기'],
    expiration: ['expiration', 'expires', 'expire', '过期时间', '过期'],
    lastUpdated: ['last updated', 'updated', 'update date', '更新日期', '最后更新', '更新'],
    whatToTest: ['what to test', 'testing', 'test notes', '测试内容', '测试说明'],
    developer: ['developer', 'developers', 'seller', 'provider', '开发者', '开发商'],
    description: ['description', 'app overview', '概述', '关于', 'app description'],
    category: ['category', 'genre', '类别', '分类', 'カテゴリ', '카테고리'],
    capacity: ['capacity', 'testers', '容量']
  };

  // ══════════════════════════════════════════════
  // Module 2: STATE
  // ══════════════════════════════════════════════
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null };

  // ══════════════════════════════════════════════
  // Module 3: Utils
  // ══════════════════════════════════════════════
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    decodeEntities: (html) => {
      const el = document.createElement('textarea');
      el.innerHTML = html;
      return el.value;
    },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>',
      beta: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 3b: TRANSLATE_MAP + Translation helpers
  // ══════════════════════════════════════════════
  const TRANSLATE_MAP = {
    'ios': 'iOS', 'ipados': 'iPadOS', 'macos': 'macOS', 'tvos': 'tvOS', 'watchos': 'watchOS', 'visionos': 'visionOS',
    'iphone': 'iPhone', 'ipad': 'iPad', 'mac': 'Mac', 'apple tv': 'Apple TV', 'apple watch': 'Apple Watch',
    'accept': '\u63a5\u53d7', 'test': '\u6d4b\u8bd5', 'beta': '\u6d4b\u8bd5\u7248',
    'install': '\u5b89\u88c5', 'download': '\u4e0b\u8f7d', 'update': '\u66f4\u65b0',
    'feedback': '\u53cd\u9988', 'report': '\u62a5\u544a', 'bug': '\u7f3a\u9677',
    'english': '\u82f1\u8bed', 'french': '\u6cd5\u8bed', 'german': '\u5fb7\u8bed',
    'spanish': '\u897f\u73ed\u7259\u8bed', 'italian': '\u610f\u5927\u5229\u8bed',
    'portuguese': '\u8461\u8404\u7259\u8bed', 'russian': '\u4fc4\u8bed',
    'japanese': '\u65e5\u8bed', 'korean': '\u97e9\u8bed',
    'arabic': '\u963f\u62c9\u4f2f\u8bed', 'dutch': '\u8377\u5170\u8bed',
    'turkish': '\u571f\u8033\u5176\u8bed', 'polish': '\u6ce2\u5170\u8bed',
    'simplified chinese': '\u7b80\u4f53\u4e2d\u6587', 'traditional chinese': '\u7e41\u4f53\u4e2d\u6587',
    'chinese': '\u4e2d\u6587', 'brazilian portuguese': '\u5df4\u897f\u8461\u8404\u7259\u8bed',
  };



  // ══════════════════════════════════════════════
  // Module 4: TFExtractor (PlatformExtractor)
  // ══════════════════════════════════════════════
  // Dual-source extraction:
  //   Source 1 — Raw HTML from testflight.apple.com/join/{code}
  //              (title, og:image, og:description, p.step3 description, beta status)
  //   Source 2 — iTunes Lookup API (itunes.apple.com/lookup?term=...)
  //              (developer, bundleId, version, platforms, minimumOS, appSize, category)
  const TFExtractor = {

    _rawHtml: '',
    _doc: null,
    _d: null,

    /* ---------- proven title regex ---------- */
    _TITLE_EN: /Join the (.+?) beta\s*-\s*TestFlight\s*-\s*Apple/i,
    _TITLE_ZH: /加入\s*Beta\s*版[\u300C\u201C""](.+?)[\u300D\u201D""]\s*-\s*TestFlight\s*-\s*Apple/i,
    _TITLE_ZH_PLAIN: /加入\s*(?:Beta\s*版\s*)?的?\s*(.+?)\s*Beta\s*-\s*TestFlight/i,

    _BETA_FULL_EN: /This beta is full/i,
    _BETA_FULL_ZH: /(?:此|该)?(?:Beta\s*)?(?:版本的?)?测试(?:员|人员)?已满/i,
    _BETA_NO_EN: /This beta isn'?t accepting any new testers right now/i,
    _BETA_NO_ZH: /版本目前不接受任何新测试员|此测试目前不接受新测试员|Beta\s*版目前不接受/i,
    _BETA_EXPIRED: /(?:this beta has expired|beta\s*已过期|测试已过期)/i,
    _BETA_ENDED: /(?:this beta has ended|beta\s*已结束|测试已结束)/i,

    /* ========== Source 1: Fetch raw HTML ========== */
    async _fetchPage() {
      const url = location.href.split('?')[0];
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') {
          this._rawHtml = document.documentElement.outerHTML;
          this._doc = document;
          resolve(this._rawHtml);
          return;
        }
        GM_xmlhttpRequest({
          method: 'GET',
          url,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
          },
          onload: (resp) => {
            this._rawHtml = resp.responseText || '';
            try { this._doc = new DOMParser().parseFromString(this._rawHtml, 'text/html'); }
            catch { this._doc = document; }
            resolve(this._rawHtml);
          },
          onerror: () => {
            this._rawHtml = document.documentElement.outerHTML;
            this._doc = document;
            resolve(this._rawHtml);
          },
          ontimeout: () => {
            this._rawHtml = document.documentElement.outerHTML;
            this._doc = document;
            resolve(this._rawHtml);
          }
        });
      });
    },

    /* ========== Source 1: Extract from TF page HTML ========== */
    _extractFromTFPage() {
      const r = {};
      if (!this._doc && !this._rawHtml) return r;

      // --- App name from <title> ---
      const title = this._doc?.querySelector('title')?.textContent || '';
      const enMatch = this._TITLE_EN.exec(title);
      const zhMatch = this._TITLE_ZH.exec(title);
      const zhPlainMatch = this._TITLE_ZH_PLAIN.exec(title);
      if (enMatch) r.name = Utils.decodeEntities(Utils.clean(enMatch[1]));
      if (zhMatch && !r.name) r.name = Utils.decodeEntities(Utils.clean(zhMatch[1]));
      if (zhPlainMatch && !r.name) r.name = Utils.decodeEntities(Utils.clean(zhPlainMatch[1]));

      // Also try step1 span as fallback
      if (!r.name) {
        const step1Span = this._doc?.querySelector('.step1 span');
        if (step1Span) {
          const s1 = Utils.decodeEntities(Utils.clean(step1Span.textContent));
          const m = /查看[「"""](.+?)[」"""]\s*Beta/i.exec(s1);
          if (m) r.name = Utils.clean(m[1]);
        }
      }

      // --- Icon from <meta property="og:image"> ---
      const ogImage = this._doc?.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
      if (ogImage) r.iconUrl = ogImage;
      else {
        // Fallback: <link rel="apple-touch-icon">
        const touchIcon = this._doc?.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') || '';
        if (touchIcon) r.iconUrl = touchIcon;
      }

      // --- Description from <p class="step3"> (the longest one, inside app-gradient) ---
      const step3s = this._doc?.querySelectorAll('p.step3') || [];
      let bestDesc = '';
      for (const p of step3s) {
        const txt = Utils.decodeEntities(Utils.clean(p.textContent));
        if (txt.length > bestDesc.length) bestDesc = txt;
      }
      if (bestDesc.length > 30) r.description = bestDesc;

      // --- Platform from og:description ("适用于 iOS" / "适用于 iOS, iPadOS, macOS") ---
      const ogDesc = this._doc?.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
      const platMatch = /适用于\s*(.+)/i.exec(ogDesc);
      if (platMatch) {
        const platText = Utils.clean(platMatch[1]);
        // Normalize platform names
        const plats = [];
        if (/\biOS\b/i.test(platText)) plats.push('iOS');
        if (/\biPadOS\b/i.test(platText)) plats.push('iPadOS');
        if (/\bmacOS\b/i.test(platText)) plats.push('macOS');
        if (/\btvOS\b/i.test(platText)) plats.push('tvOS');
        if (/\bwatchOS\b/i.test(platText)) plats.push('watchOS');
        if (/\bvisionOS\b/i.test(platText)) plats.push('visionOS');
        if (plats.length > 0) r.platforms = plats.join(', ');
        else r.platforms = platText;

        // Try to extract minimum OS version from "适用于 iOS 16" pattern
        const minMatch = /(iOS|iPadOS|macOS|tvOS|watchOS|visionOS)\s+([\d.]+)/i.exec(platText);
        if (minMatch) r.minimumOS = `${minMatch[1]} ${minMatch[2]}`;
      }

      // Also check for platform info in status text
      if (!r.platforms) {
        const statusDiv = this._doc?.querySelector('#status .beta-status span, .beta-status');
        if (statusDiv) {
          const sText = Utils.decodeEntities(Utils.clean(statusDiv.textContent));
          const devMatch = /(?:iPhone|iPad|Mac|Apple TV|Apple Watch|Apple Vision)/g.exec(sText);
          if (devMatch) {
            const uniqueDevs = [...new Set(devMatch)];
            r.platforms = uniqueDevs.join(', ');
          }
        }
      }

      // --- Beta status ---
      const bodyText = this._rawHtml || '';
      if (this._BETA_NO_EN.test(bodyText) || this._BETA_NO_ZH.test(bodyText)) r.betaStatus = 'not-accepting';
      else if (this._BETA_FULL_EN.test(bodyText) || this._BETA_FULL_ZH.test(bodyText)) r.betaStatus = 'full';
      else if (this._BETA_EXPIRED.test(bodyText)) r.betaStatus = 'expired';
      else if (this._BETA_ENDED.test(bodyText)) r.betaStatus = 'ended';
      else if (/TestFlight/i.test(bodyText)) r.betaStatus = 'active';
      else r.betaStatus = 'unknown';

      return r;
    },

    /* ========== Source 2: iTunes Search + Lookup APIs ========== */
    _parseResult(r) {
      if (!r) return {};
      const devices = (r.supportedDevices || []).map(d => {
        if (/^iPhone/.test(d)) return 'iPhone';
        if (/^iPad/.test(d)) return 'iPad';
        if (/^Mac/.test(d)) return 'Mac';
        if (/^AppleTV/.test(d)) return 'Apple TV';
        if (/^AppleWatch/.test(d) || /^Watch/.test(d)) return 'Apple Watch';
        return null;
      }).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
      return {
        developer: r.artistName || r.sellerName || '',
        bundleId: r.bundleId || '',
        version: r.version || '',
        platforms: devices,
        minimumOS: r.minimumOsVersion || '',
        appSize: r.fileSizeBytes ? `${(parseInt(r.fileSizeBytes) / 1048576).toFixed(1)} MB` : '',
        category: r.primaryGenreName || (r.genres && r.genres[0]) || '',
        iconUrl: r.artworkUrl512 || r.artworkUrl100 || '',
        releaseDate: r.currentVersionReleaseDate || r.releaseDate || '',
        price: r.formattedPrice || (r.price === 0 ? '\u514d\u8d39' : ''),
      };
    },

    _bestMatch(results, appName) {
      if (!results || results.length === 0) return null;
      const name = appName.toLowerCase();
      // Prefer exact or near-exact name match
      for (const r of results) {
        const tn = (r.trackName || '').toLowerCase();
        if (tn && (tn === name || name.includes(tn) || tn.includes(name))) return r;
      }
      // Prefer first 10 chars match
      const prefix = name.slice(0, 10);
      for (const r of results) {
        const tn = (r.trackName || '').toLowerCase();
        if (tn && tn.startsWith(prefix)) return r;
      }
      return results[0];
    },

    _fetchJSON(url) {
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'GET', url,
          timeout: CONFIG.ITUNES_TIMEOUT,
          onload: (resp) => {
            try { resolve(JSON.parse(resp.responseText)); } catch { resolve(null); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    async _iTunesLookup(appName) {
      if (!appName) return {};
      const enc = encodeURIComponent(appName);
      // Primary: iTunes Search API (returns results where Lookup doesn't)
      const searchData = await this._fetchJSON(`https://itunes.apple.com/search?term=${enc}&entity=software&limit=5`);
      const searchBest = searchData ? this._bestMatch(searchData.results, appName) : null;
      if (searchBest) {
        console.log('[TFExtractor] iTunes Search API hit:', searchBest.trackName);
        return this._parseResult(searchBest);
      }
      // Fallback: iTunes Lookup API
      const lookupData = await this._fetchJSON(`https://itunes.apple.com/lookup?term=${enc}&entity=software&limit=5`);
      const lookupBest = lookupData ? this._bestMatch(lookupData.results, appName) : null;
      if (lookupBest) {
        console.log('[TFExtractor] iTunes Lookup API hit:', lookupBest.trackName);
        return this._parseResult(lookupBest);
      }
      console.log('[TFExtractor] iTunes APIs: no results for', appName);
      return {};
    },

    /* ========== Icon URL helper ========== */
    _getHighResIcon(iconUrl) {
      if (!iconUrl) return '';
      // Replace size suffix with larger size
      return iconUrl.replace(/\/\d+x\d+[a-z]*-\d+\.png$/i, '/1024x1024ia-80.png');
    },

    /* ========== Join code ========== */
    _getJoinCode() {
      try {
        const match = location.pathname.match(/\/join\/([A-Za-z0-9]+)/);
        return match ? match[1] : '';
      } catch { return ''; }
    },

    /* ========== Public getters ========== */
    getName() { return this._d?.name || '\u2014'; },
    getDeveloper() { return this._d?.developer || '\u2014'; },
    getBundleId() { return this._d?.bundleId || '\u2014'; },
    getVersion() { return this._d?.version || '\u2014'; },
    getBuild() { return this._d?.build || ''; },
    getPlatforms() { return this._d?.platforms || '\u2014'; },
    getMinimumOS() { return this._d?.minimumOS || '\u2014'; },
    getAppSize() { return this._d?.appSize || '\u2014'; },
    getCategory() { return this._d?.category || '\u2014'; },
    getExpiration() { return this._d?.expiration || ''; },
    getLastUpdated() { return this._d?.lastUpdated || '\u2014'; },
    getDescription() { return this._d?.description || ''; },
    getWhatToTest() { return this._d?.whatToTest || ''; },
    getBetaStatus() { return this._d?.betaStatus || 'unknown'; },
    getCapacityStatus() {
      const s = this._d?.betaStatus;
      if (s === 'active') return '\u8be5App\u76ee\u524d\u63a5\u53d7\u6d4b\u8bd5';
      if (s === 'full') return '\u8be5App\u7684\u6d4b\u8bd5\u5458\u5df2\u6ee1';
      if (s === 'not-accepting') return '\u8be5App\u76ee\u524d\u4e0d\u63a5\u53d7\u4efb\u4f55\u65b0\u6d4b\u8bd5\u5458';
      if (s === 'expired' || s === 'ended') return '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664';
      return '\u2014';
    },
    getIconUrl() { return this._d?.iconUrl || ''; },
    getJoinCode() { return this._d?.joinCode || ''; },
    getPageUrl() { return this._d?.pageUrl || location.href.split('?')[0]; },

    /* ========== Main entry: fetch + dual-source merge ========== */
    async run() {
      // Step 1: Fetch TF page HTML
      await this._fetchPage();

      // Step 2: Extract from TF page
      const tfData = this._extractFromTFPage();

      // Step 3: iTunes Lookup (parallel with timeout)
      const appName = tfData.name || '';
      let itunesData = {};
      try {
        itunesData = await Promise.race([
          this._iTunesLookup(appName),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), CONFIG.ITUNES_TIMEOUT))
        ]);
      } catch { itunesData = {}; }

      // Step 4: Merge — TF page data takes priority for name/icon/description;
      // iTunes fills in developer/bundleId/version/platforms/minimumOS/appSize/category
      const d = {};
      d.name = tfData.name || '';
      d.developer = itunesData.developer || '';
      d.bundleId = itunesData.bundleId || '';
      d.version = itunesData.version || '';
      d.build = tfData.build || '';
      d.platforms = itunesData.platforms || tfData.platforms || '';
      d.minimumOS = itunesData.minimumOS || tfData.minimumOS || '';
      d.description = tfData.description || '';
      d.whatToTest = tfData.whatToTest || '';
      d.appSize = itunesData.appSize || '';
      d.category = itunesData.category || '';
      d.expiration = tfData.expiration || '';
      d.lastUpdated = itunesData.releaseDate ? itunesData.releaseDate.split('T')[0] : (tfData.lastUpdated || '');
      d.betaStatus = tfData.betaStatus || 'unknown';

      // Icon: prefer high-res from TF page, iTunes as fallback
      const rawIcon = tfData.iconUrl || itunesData.iconUrl || '';
      d.iconUrl = this._getHighResIcon(rawIcon);

      const joinCode = this._getJoinCode();
      d.joinCode = joinCode;
      d.pageUrl = `https://testflight.apple.com/join/${joinCode}`;

      this._d = d;

      // Log extraction sources for debugging
      console.log('[TFExtractor] TF page data:', Object.fromEntries(Object.entries(tfData).filter(([k,v]) => v)));
      console.log('[TFExtractor] iTunes data:', Object.fromEntries(Object.entries(itunesData).filter(([k,v]) => v)));

      return d;
    },

    toOutputText(d) {
      const statusMap = {
        active: '\u6d3b\u8dc3', full: '\u5df2\u6ee1', expired: '\u5df2\u8fc7\u671f',
        ended: '\u5df2\u7ed3\u675f', 'not-accepting': '\u4e0d\u63a5\u53d7\u65b0\u6d4b\u8bd5\u5458', unknown: '\u672a\u77e5'
      };
      const capMap = { active: '\u8be5App\u76ee\u524d\u63a5\u53d7\u6d4b\u8bd5', full: '\u8be5App\u7684\u6d4b\u8bd5\u5458\u5df2\u6ee1', 'not-accepting': '\u8be5App\u76ee\u524d\u4e0d\u63a5\u53d7\u4efb\u4f55\u65b0\u6d4b\u8bd5\u5458', expired: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', ended: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', unknown: '\u2014' };
      const parts = [];

      // Core info
      const core = [`\u5E94\u7528\u540D\u79F0\uFF1A${d.name || '\u2014'}`];
      core.push(`\u5F00\u53D1\u8005\uFF1A${d.developer || '\u2014'}`);
      core.push(`Bundle ID\uFF1A${d.bundleId || '\u2014'}`);
      core.push(`\u7C7B\u522B\uFF1A${d.category || '\u2014'}`);
      core.push(`\u7248\u672C\uFF1A${d.version || '\u2014'}${d.build ? ` (${d.build})` : ''}`);
      core.push(`\u5E73\u53F0\uFF1A${d.platforms || '\u2014'}`);
      core.push(`\u6700\u4F4E\u517C\u5BB9\u7CFB\u7EDF\uFF1A${d.minimumOS || '\u2014'}`);
      core.push(`\u540D\u989D\u72B6\u6001\uFF1A${capMap[d.betaStatus] || '\u2014'}`);
      core.push(`Beta \u72B6\u6001\uFF1A${statusMap[d.betaStatus] || d.betaStatus}`);
      parts.push(core.join('\n'));

      // Supplementary info
      const info2 = [];
      info2.push(`\u5927\u5C0F\uFF1A${d.appSize || '\u2014'}`);
      info2.push(`\u53D1\u5E03\u65E5\u671F\uFF1A${d.lastUpdated || '\u2014'}`);
      if (d.expiration) info2.push(`\u8FC7\u671F\u65F6\u95F4\uFF1A${d.expiration}`);
      parts.push(info2.join('\n'));

      // Description
      if (d.description) parts.push(`\u5E94\u7528\u4ECB\u7ECD\uFF1A${d.description}`);

      // What to Test
      if (d.whatToTest) parts.push(`\u6D4B\u8BD5\u5185\u5BB9\uFF1A${d.whatToTest}`);

      // Link
      parts.push(`\u52A0\u5165\u4EE3\u7801\uFF1A${d.joinCode || '\u2014'}\n\u7CBE\u7B80\u94FE\u63A5\uFF1A${d.pageUrl}`);

      return parts.join('\n\n');
    }
  };

  // ══════════════════════════════════════════════
  // Module 5: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return `
        :host { all: initial; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --apple-blue: #0071e3; --apple-blue-hover: #0077ed; --apple-green: #34c759; --apple-green-bg: rgba(52, 199, 89, 0.12);
          --beta-orange: #ff9500; --beta-orange-bg: rgba(255, 149, 0, 0.12);
          --beta-red: #ff3b30; --beta-red-bg: rgba(255, 59, 48, 0.12);
        }
        :host(.dark) {
          --bg-panel: rgba(22, 22, 23, 0.92); --bg-card: #232324; --text-main: #f5f5f7; --text-sub: #86868b;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #e3e3e8; --shadow-panel: 0 24px 64px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08);
          --apple-blue: #0A84FF; --apple-blue-hover: #228FFF; --apple-green: #30D158; --apple-green-bg: rgba(48, 209, 88, 0.15);
          --beta-orange: #ff9f0a; --beta-orange-bg: rgba(255, 159, 10, 0.15);
          --beta-red: #ff453a; --beta-red-bg: rgba(255, 69, 58, 0.15);
        }

        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff; background: linear-gradient(135deg, #5856d6, #007aff);
          box-shadow: 0 6px 20px rgba(0,0,0,0.22), 0 2px 6px rgba(0,0,0,0.1);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: currentColor; }
        .launcher[hidden] { display: none; }

        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }

        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }

        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }

        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }

        .identity { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 64px; height: 64px; object-fit: cover; border-radius: 13.5px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }

        h1 { margin: 0 0 2px; font-size: 17px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .developer { margin: 0; font-size: 12px; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }

        .beta-badge {
          display: inline-flex; align-items: center; gap: 4px; margin-top: 4px; padding: 2px 8px;
          border-radius: 4px; font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px;
        }
        .beta-badge.active { background: var(--beta-orange-bg); color: var(--beta-orange); }
        .beta-badge.full { background: var(--beta-red-bg); color: var(--beta-red); }
        .beta-badge.not-accepting { background: var(--beta-red-bg); color: var(--beta-red); }
        .beta-badge.expired, .beta-badge.ended { background: rgba(142,142,147,0.12); color: #8e8e93; }

        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }

        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; word-break: break-word; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }

        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }

        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--apple-blue); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }

        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--apple-blue); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }

        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

        .apple-action-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
        .apple-action-btn.success, .mini-copy-btn.success {
          color: var(--apple-green) !important; background: var(--apple-green-bg) !important; transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--apple-blue); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--apple-blue-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: var(--apple-green) !important; }
        .copy-button svg { width: 14px; height: 14px; }

        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--apple-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--apple-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--apple-green) !important; background: var(--apple-green-bg) !important; }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }

        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },

    build(data) {
      const statusMap = { active: 'Beta', full: 'Beta', expired: 'Beta', ended: 'Beta', 'not-accepting': 'Beta', unknown: 'Beta' };
      const capStatusMap = { active: '\u8be5App\u76ee\u524d\u63a5\u53d7\u6d4b\u8bd5', full: '\u8be5App\u7684\u6d4b\u8bd5\u5458\u5df2\u6ee1', 'not-accepting': '\u8be5App\u76ee\u524d\u4e0d\u63a5\u53d7\u4efb\u4f55\u65b0\u6d4b\u8bd5\u5458', expired: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', ended: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', unknown: '\u2014' };
      const capStatusColor = { active: 'var(--apple-green)', full: 'var(--beta-red)', 'not-accepting': 'var(--beta-orange)', expired: '#8e8e93', ended: '#8e8e93', unknown: 'var(--text-sub)' };
      const statusClass = 'active';
      const verDisplay = data.version + (data.build ? ` (${data.build})` : '');
      const hasBundleId = data.bundleId && data.bundleId !== '\u2014';

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden><svg viewBox="0 0 24 24"><path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,21.97C14.32,22,13.89,21.18,12.37,21.18C10.84,21.18,10.37,21.95,9.1,22C7.79,22.05,6.8,20.68,5.96,19.47C4.25,17,2.94,12.45,4.7,9.39C5.57,7.87,7.13,6.91,8.82,6.88C10.1,6.86,11.32,7.75,12.11,7.75C12.89,7.75,14.37,6.68,15.92,6.84C16.57,6.87,18.39,7.1,19.56,8.82C19.47,8.88,17.39,10.1,17.41,12.63C17.44,15.65,20.06,16.66,20.1,16.67C20.08,16.74,19.67,18.11,18.71,19.5M15.97,4.17C16.63,3.37,17.07,2.28,16.95,1C16,1.04,14.9,1.6,14.24,2.38C13.68,3.04,13.19,4.14,13.34,5.39C14.39,5.47,15.4,4.88,15.97,4.17Z"/></svg></button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px;"><path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,21.97C14.32,22,13.89,21.18,12.37,21.18C10.84,21.18,10.37,21.95,9.1,22C7.79,22.05,6.8,20.68,5.96,19.47C4.25,17,2.94,12.45,4.7,9.39C5.57,7.87,7.13,6.91,8.82,6.88C10.1,6.86,11.32,7.75,12.11,7.75C12.89,7.75,14.37,6.68,15.92,6.84C16.57,6.87,18.39,7.1,19.56,8.82C19.47,8.88,17.39,10.1,17.41,12.63C17.44,15.65,20.06,16.66,20.1,16.67C20.08,16.74,19.67,18.11,18.71,19.5M15.97,4.17C16.63,3.37,17.07,2.28,16.95,1C16,1.04,14.9,1.6,14.24,2.38C13.68,3.04,13.19,4.14,13.34,5.39C14.39,5.47,15.4,4.88,15.97,4.17Z"/></svg> TestFlight Metadata Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.iconUrl ? `<img class="app-icon" src="${Utils.escapeHtml(data.iconUrl)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#5856d6,#007aff);color:#fff;font-size:24px;font-weight:700;border-radius:13.5px;width:64px;height:64px;">${Utils.escapeHtml(data.name.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.name)}</h1>
                <p class="developer">${Utils.escapeHtml(data.developer)}</p>
                ${hasBundleId ? `<span class="id-chip">${Utils.escapeHtml(data.bundleId)}</span>` : ''}
                <span class="beta-badge ${statusClass}">\u25CF ${statusMap[data.betaStatus] || 'Beta'}</span>
                <button class="apple-action-btn name-copy-btn" type="button" title="\u590D\u5236\u8F6F\u4EF6\u540D\u79F0">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            <div class="metrics">

              <div class="metric">
                <label>\u5E73\u53F0</label>
                <span class="content-span">${Utils.escapeHtml(data.platforms)}</span>
                ${data.minimumOS && data.minimumOS !== '\u2014' ? `<span class="sub-span">\u6700\u4F4E ${Utils.escapeHtml(data.minimumOS)}</span>` : ''}
                <button class="apple-action-btn platform-copy-btn" type="button" title="\u590D\u5236\u5E73\u53F0\u4FE1\u606F">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u7248\u672C</label>
                <span class="content-span">${Utils.escapeHtml(verDisplay)}</span>
                <button class="apple-action-btn version-copy-btn" type="button" title="\u590D\u5236\u7248\u672C\u53F7">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u7C7B\u522B</label>
                <span class="content-span">${Utils.escapeHtml(data.category)}</span>
                <button class="apple-action-btn category-copy-btn" type="button" title="\u590D\u5236\u7C7B\u522B">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u540D\u989D\u72B6\u6001</label>
                <span class="content-span" style="color:${capStatusColor[data.betaStatus] || 'var(--text-main)'};font-size:11px;">${Utils.escapeHtml(capStatusMap[data.betaStatus] || '\u2014')}</span>
                <button class="apple-action-btn capacity-copy-btn" type="button" title="\u590D\u5236\u540D\u989D\u72B6\u6001">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u5927\u5C0F</label>
                <span class="content-span">${Utils.escapeHtml(data.appSize)}</span>
                <button class="apple-action-btn size-copy-btn" type="button" title="\u590D\u5236\u5927\u5C0F">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u53D1\u5E03\u65E5\u671F</label>
                <span class="content-span">${Utils.escapeHtml(data.lastUpdated)}</span>
                <button class="apple-action-btn updated-copy-btn" type="button" title="\u590D\u5236\u53D1\u5E03\u65E5\u671F">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${data.description ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u5E94\u7528\u4ECB\u7ECD</label>
                <p class="desc-text app-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              ${data.whatToTest ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u6D4B\u8BD5\u5185\u5BB9</label>
                <p class="desc-text what-test-text">${Utils.escapeHtml(data.whatToTest)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>\u5185\u6D4B\u94FE\u63A5 (\u60AC\u505C\u624B\u673A\u626B\u7801)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">\u624B\u673A\u76F8\u673A\u626B\u7801</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>\u590D\u5236\u4FE1\u606F</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="\u590D\u5236\u5206\u4EAB\u56FE\u7247\u5230\u526A\u8D34\u677F">${Utils.getIcon('image')}<span>\u590D\u5236\u56FE\u7247</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="\u5BFC\u51FA\u5206\u4EAB\u56FE\u7247">${Utils.getIcon('download')}<span>\u5BFC\u51FA</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="\u5207\u6362\u6DF1\u6D45\u4E3B\u9898"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 7: ShareCard
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      const base = await this._render(data);
      return omniAppendNoteCard(base, STATE.customNote);
    },

    async _render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.iconUrl);
      const qrCvs = await genQR(data.pageUrl);

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = !!data.description;
      const hasWhatTest = !!data.whatToTest;
      const verDisplay = data.version + (data.build ? ` (${data.build})` : '');

      // Pre-calculate height
      const tmpC = document.createElement('canvas').getContext('2d');
      let estH = 44 + 110 + 28 + 1 + 20;
      estH += 86 * 3 + gap * 2 + 28 + 1 + 20;
      estH += 36;
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 5) * 22 + (dLines.length > 5 ? 22 : 0) + 28;
      }
      if (hasWhatTest) {
        tmpC.font = `13px ${F}`;
        const wLines = wrapText(tmpC, data.whatToTest, W - pad * 2);
        estH += 24 + Math.min(wLines.length, 4) * 20 + (wLines.length > 4 ? 20 : 0) + 28;
      }
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', blue: '#0071e3', green: '#34c759',
        betaOrange: '#ff9500', betaOrangeBg: 'rgba(255,149,0,0.12)',
        betaRed: '#ff3b30', gradientStart: '#5856d6', gradientEnd: '#007aff'
      };

      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR); ctx.fill();
      ctx.save(); rr(ctx, 0, 0, W, estH, cardR); ctx.clip();

      y = 44;

      // Identity
      const iconS = 110, iconR = 24, iconX = pad;
      if (iconImg) {
        ctx.save(); rr(ctx, iconX, y, iconS, iconS, iconR); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(iconX, y, iconX + iconS, y + iconS);
        grad.addColorStop(0, C.gradientStart); grad.addColorStop(1, C.gradientEnd);
        ctx.fillStyle = grad; rr(ctx, iconX, y, iconS, iconS, iconR); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.name).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;
      const maxTextW = W - tx - pad;

      // App name with dynamic sizing and wrapping
      ctx.fillStyle = C.main;
      ctx.textBaseline = 'top';
      ctx.font = `bold 28px ${F}`;
      const nameW = ctx.measureText(data.name).width;
      let nameBottom;
      if (nameW <= maxTextW) {
        ctx.fillText(data.name, tx, y + 18);
        nameBottom = y + 50;
      } else {
        ctx.font = `bold 26px ${F}`;
        const nw2 = ctx.measureText(data.name).width;
        if (nw2 <= maxTextW) {
          ctx.fillText(data.name, tx, y + 18);
          nameBottom = y + 48;
        } else {
          ctx.font = `bold 22px ${F}`;
          const lines = []; let line = '';
          for (const ch of data.name) {
            const t = line + ch;
            if (ctx.measureText(t).width > maxTextW && line) { lines.push(line); line = ch; }
            else line = t;
          }
          if (line) lines.push(line);
          const maxL = Math.min(lines.length, 2);
          for (let i = 0; i < maxL; i++) {
            let lt = lines[i];
            if (i === maxL - 1 && lines.length > maxL) lt += '\u2026';
            else if (i === maxL - 1 && ctx.measureText(lt).width > maxTextW) lt = lt.slice(0, -1) + '\u2026';
            ctx.fillText(lt, tx, y + 18 + i * 28);
          }
          nameBottom = y + 18 + maxL * 28 + 4;
        }
      }

      ctx.fillStyle = C.sub; ctx.font = `500 16px ${F}`;
      ctx.fillText(data.developer, tx, nameBottom + 2);

      // Beta badge
      const badgeText = 'Beta';
      ctx.font = `bold 10px ${F}`;
      const badgeW = ctx.measureText(badgeText).width + 18;
      const badgeColor = C.betaOrange;
      const badgeBg = C.betaOrangeBg;
      const badgeY = nameBottom + 26;
      ctx.fillStyle = badgeBg; rr(ctx, tx, badgeY, badgeW, 22, 5); ctx.fill();
      ctx.fillStyle = badgeColor; ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, tx + 9, badgeY + 11);

      // Bundle ID chip
      if (data.bundleId && data.bundleId !== '\u2014') {
        ctx.font = `11px ${OMNI_FONT_MONO}`;
        const idW = ctx.measureText(data.bundleId).width + 14;
        ctx.fillStyle = C.chip; rr(ctx, tx + badgeW + 8, badgeY, idW, 22, 5); ctx.fill();
        ctx.fillStyle = C.chipText; ctx.fillText(data.bundleId, tx + badgeW + 15, badgeY + 11);
      } else if (data.joinCode) {
        ctx.font = `11px ${OMNI_FONT_MONO}`;
        const codeW = ctx.measureText(data.joinCode).width + 14;
        ctx.fillStyle = C.chip; rr(ctx, tx + badgeW + 8, badgeY, codeW, 22, 5); ctx.fill();
        ctx.fillStyle = C.chipText; ctx.fillText(data.joinCode, tx + badgeW + 15, badgeY + 11);
      }
      ctx.textBaseline = 'top';
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // Metric card helper
      const drawCard = (cx, cy, cw, ch, label, value, valueColor) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = valueColor || C.main; ctx.font = `bold ${valueColor ? '13' : '18'}px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 24 ? vTxt.slice(0, 23) + '\u2026' : vTxt, cx + 16, cy + (valueColor ? 38 : 36));
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;

      // Row 1: Platforms + Version
      drawCard(pad, y, cardW, cardH, '\u5E73\u53F0', data.platforms || '\u2014');
      if (data.minimumOS && data.minimumOS !== '\u2014') {
        ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
        ctx.fillText('\u6700\u4F4E ' + data.minimumOS, pad + 16, y + 62);
      }
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u7248\u672C', verDisplay || '\u2014');
      y += cardH + gap;

      // Row 2: Category + Capacity Status
      const capMap = { active: '\u8be5App\u76ee\u524d\u63a5\u53d7\u6d4b\u8bd5', full: '\u8be5App\u7684\u6d4b\u8bd5\u5458\u5df2\u6ee1', 'not-accepting': '\u8be5App\u76ee\u524d\u4e0d\u63a5\u53d7\u4efb\u4f55\u65b0\u6d4b\u8bd5\u5458', expired: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', ended: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', unknown: '\u2014' };
      const capColorMap = { active: C.green, full: C.betaRed, 'not-accepting': C.betaOrange, expired: '#8e8e93', ended: '#8e8e93', unknown: C.sub };
      drawCard(pad, y, cardW, cardH, '\u7C7B\u522B', data.category || '\u2014');
      // Capacity status — match panel: 11px small font with color
      {
        const capVal = capMap[data.betaStatus] || '\u2014';
        const capColor = capColorMap[data.betaStatus] || C.sub;
        const cx = pad + cardW + gap;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, y, cardW, cardH, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u540D\u989D\u72B6\u6001', cx + 16, y + 14);
        ctx.fillStyle = capColor; ctx.font = `bold 11px ${F}`;
        const capTxt = capVal.length > 24 ? capVal.slice(0, 23) + '\u2026' : capVal;
        ctx.fillText(capTxt, cx + 16, y + 36);
      }
      y += cardH + gap;

      // Row 3: Size + Release Date
      drawCard(pad, y, cardW, cardH, '\u5927\u5C0F', data.appSize || '\u2014');
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u53D1\u5E03\u65E5\u671F', data.lastUpdated || '\u2014');
      y += cardH + 28;

      ctx.strokeStyle = C.border;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // Description
      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u5E94\u7528\u4ECB\u7ECD', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 5;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 22; }
        y += 10;
      }

      // What to Test
      if (hasWhatTest) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u6D4B\u8BD5\u5185\u5BB9', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const wtLines = wrapText(ctx, data.whatToTest, W - pad * 2);
        for (let i = 0; i < Math.min(wtLines.length, 4); i++) {
          ctx.fillText(wtLines[i], pad, y); y += 20;
        }
        if (wtLines.length > 4) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 20; }
        y += 10;
      }

      // QR + Watermark
      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill(); ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS); ctx.restore();
        y += qrS + 28;
      }

      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg; rr(octx, 0, 0, W, finalH, cardR); octx.fill();
      octx.save(); rr(octx, 0, 0, W, finalH, cardR); octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failing, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.name || 'TestFlight'}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  // ══════════════════════════════════════════════
  // Module 8: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');

      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // QR Code
      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──
      const qrLayer = (() => {
        const panelEl = shadow.querySelector('.panel');
        if (!panelEl) return null;
        const existing = shadow.querySelector('.qr-layer');
        if (existing) return existing;
        const layer = document.createElement('div');
        layer.className = 'qr-layer';
        panelEl.appendChild(layer);
        return layer;
      })();
      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));
      const openQr = (popup, force) => {
        if (!popup) return;
        const on = popup.classList.contains('qr-active');
        closeAllQr();
        if (force || !on) popup.classList.add('qr-active');
      };
      if (qrLayer) {
        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {
          const row = popup.closest('.metric') || popup.parentElement;
          qrLayer.appendChild(popup);
          if (!row) return;
          row.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('button, input, textarea, a')) return;
            openQr(popup);
          });
        });
        const panelEl = shadow.querySelector('.panel');
        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });
        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });
        g.closers.push(closeAllQr);
        if (!g.esc) {
          g.esc = true;
          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });
        }
      }

      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('\u590D\u5236\u51FA\u9519:', e); }
      };

      const verDisplay = data.version + (data.build ? ` (${data.build})` : '');

      handleCopy(shadow.querySelector('.name-copy-btn'), data.name);
      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      if (nameCopyBtn) nameCopyBtn.addEventListener('click', () => handleCopy(nameCopyBtn, data.name));

      const platformCopyBtn = shadow.querySelector('.platform-copy-btn');
      if (platformCopyBtn) {
        const platText = data.minimumOS && data.minimumOS !== '\u2014'
          ? `${data.platforms} (\u6700\u4F4E ${data.minimumOS})` : data.platforms;
        platformCopyBtn.addEventListener('click', () => handleCopy(platformCopyBtn, platText));
      }

      const versionCopyBtn = shadow.querySelector('.version-copy-btn');
      if (versionCopyBtn) versionCopyBtn.addEventListener('click', () => handleCopy(versionCopyBtn, verDisplay));

      const categoryCopyBtn = shadow.querySelector('.category-copy-btn');
      if (categoryCopyBtn) categoryCopyBtn.addEventListener('click', () => handleCopy(categoryCopyBtn, data.category));

      const capStatusMap = { active: '\u8be5App\u76ee\u524d\u63a5\u53d7\u6d4b\u8bd5', full: '\u8be5App\u7684\u6d4b\u8bd5\u5458\u5df2\u6ee1', 'not-accepting': '\u8be5App\u76ee\u524d\u4e0d\u63a5\u53d7\u4efb\u4f55\u65b0\u6d4b\u8bd5\u5458', expired: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664', ended: '\u8be5App\u5df2\u4eceTestFlight\u5220\u9664' };
      const capacityCopyBtn = shadow.querySelector('.capacity-copy-btn');
      if (capacityCopyBtn) capacityCopyBtn.addEventListener('click', () => handleCopy(capacityCopyBtn, capStatusMap[data.betaStatus] || '\u2014'));

      const sizeCopyBtn = shadow.querySelector('.size-copy-btn');
      if (sizeCopyBtn) sizeCopyBtn.addEventListener('click', () => handleCopy(sizeCopyBtn, data.appSize || ''));

      const updatedCopyBtn = shadow.querySelector('.updated-copy-btn');
      if (updatedCopyBtn) updatedCopyBtn.addEventListener('click', () => handleCopy(updatedCopyBtn, data.lastUpdated));

      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');
      if (miniCopyBtn) miniCopyBtn.addEventListener('click', () => handleCopy(miniCopyBtn, data.pageUrl));

      // Main copy button
      OmniExporter.install(shadow, data, TFExtractor.toOutputText);

      // Share Card buttons
      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '\u751F\u6210\u4E2D\u2026';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = ok === 'saved' ? '已下载' : (ok ? '\u5DF2\u590D\u5236' : '\u4E0D\u652F\u6301');
            setTimeout(() => { sharecardCopyBtn.classList.remove('success'); if (span) span.textContent = '\u590D\u5236\u56FE\u7247'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8D25';
            setTimeout(() => { if (span) span.textContent = '\u590D\u5236\u56FE\u7247'; }, 2000);
          }
        });
      }

      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '\u751F\u6210\u4E2D\u2026';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (span) span.textContent = '\u5DF2\u5BFC\u51FA';
            setTimeout(() => { sharecardExportBtn.classList.remove('success'); if (span) span.textContent = '\u5BFC\u51FA'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8D25';
            setTimeout(() => { if (span) span.textContent = '\u5BFC\u51FA'; }, 2000);
          }
        });
      }
    }
  };

  // ══════════════════════════════════════════════
  // Module 9: CoreBridge
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        const rawData = await TFExtractor.run();
        const dataHash = JSON.stringify({ name: rawData.name, version: rawData.version, bundleId: rawData.bundleId, betaStatus: rawData.betaStatus });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        shadow.innerHTML = View.build(rawData);
        InteractionController.bind(shadow, rawData);

        const launcher = shadow.querySelector('.launcher');
        const panel = shadow.querySelector('.panel');
        if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }

        // Async translation
        (async () => {
          const update = async (key, selector) => {
            if (!rawData[key]) return;
            rawData[key] = await OmniTranslator.auto(rawData[key]);
            const el = selector && shadow.querySelector(selector);
            if (el) el.textContent = rawData[key];
          };
          await update('name', 'h1');
          await update('description', '.app-desc-text');
          await update('whatToTest', '.what-test-text');
        })();
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Module 10: PageObserver
  // ══════════════════════════════════════════════
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap
  // ══════════════════════════════════════════════
  PageObserver.init();

})();


// ============================================================
// Epic Game Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'store.epicgames.com') return;
  console.log('[OmniExtractor] Running Epic Game Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'epic-game-extractor-host',
    STORAGE_THEME_KEY: 'epic_game_extractor_theme',
    DEBOUNCE_DELAY: 400,
    GRAPHQL_URL: 'https://store-site-backend-static.ak.epicgames.com/graphql',
    MAX_DLC_ITEMS: 10,
    MAX_SCREENSHOTS: 12,
    GRAPHQL_TIMEOUT: 8000
  };

  // ══════════════════════════════════════════════
  // Module 1b: I18N_DICT
  // ══════════════════════════════════════════════
  const I18N_DICT = {
    developer: ['developer', 'developers', 'publisher', 'brand', '\u5f00\u53d1\u8005', '\u53d1\u884c\u5546', '\u30c7\u30d9\u30ed\u30c3\u30d1\u30fc', '\uac1c\ubc1c\uc790'],
    systemReq: ['system requirements', '\u7cfb\u7edf\u8981\u6c42', '\u30b7\u30b9\u30c6\u30e0\u8981\u4ef6', '\uc2dc\uc2a4\ud15c \uc694\uad6c \uc0ac\ud56d'],
    achievements: ['achievements', '\u6210\u5c31', '\u5b9f\u7e3e', '\uc5c5\uc801', '\u5b9f\u7ee9'],
    dlc: ['dlc', 'add-on', 'add-ons', 'additions', '\u9644\u52a0\u5185\u5bb9', '\u8ffd\u52a0\u5185\u5bb9'],
    about: ['about', 'about this game', '\u5173\u4e8e', '\u5173\u4e8e\u8fd9\u6b3e\u6e38\u620f', '\u6982\u8981'],
    editions: ['editions', '\u7248\u672c'],
    followUs: ['follow us', '\u5173\u6ce8\u6211\u4eec'],
    rating: ['rating', 'age', '\u5206\u7ea7', '\u5e74\u9f84\u5206\u7ea7'],
    specs: ['specs', '\u914d\u7f6e\u8981\u6c42'],
    priceKeywords: ['free', '\u514d\u8d39', '\u7121\u6599', '\ubb34\ub8cc', 'gratis', 'gratuit']
  };

  // ══════════════════════════════════════════════
  // Module 2: STATE
  // ══════════════════════════════════════════════
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null };

  // ══════════════════════════════════════════════
  // Module 3: Utils
  // ══════════════════════════════════════════════
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    decodeEntities: (html) => { const el = document.createElement('textarea'); el.innerHTML = html; return el.value; },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>',
      epic: '<path d="M3.61 1.814L13.793 0 3.61 12.378V1.814zM3.61 14.555l11.826-5.476 4.17 2.898L3.61 22.186v-7.631zm16.686-1.814l-5.27-2.898 5.27-2.415v5.313z"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 3b: TRANSLATE_MAP + Translation helpers
  // ══════════════════════════════════════════════
  const GENRE_MAP = {
    'action': '\u52a8\u4f5c', 'adventure': '\u5192\u9669', 'rpg': '\u89d2\u8272\u626e\u6f14',
    'role playing': '\u89d2\u8272\u626e\u6f14', 'strategy': '\u7b56\u7565', 'simulation': '\u6a21\u62df',
    'sports': '\u4f53\u80b2', 'racing': '\u8d5b\u8f66', 'puzzle': '\u89e3\u8c1c',
    'shooter': '\u5c04\u51fb', 'fighting': '\u683c\u6597', 'horror': '\u6050\u6016',
    'survival': '\u751f\u5b58', 'open world': '\u5f00\u653e\u4e16\u754c',
    'sandbox': '\u6c99\u76d2', 'platformer': '\u5e73\u53f0\u8df3\u8dc3',
    'stealth': '\u6f5c\u884c', 'mmorpg': '\u5927\u578b\u591a\u4eba\u5728\u7ebf',
    'mmo': 'MMO', 'fps': 'FPS', 'tps': 'TPS',
    'indie': '\u72ec\u7acb\u6e38\u620f', 'casual': '\u4f11\u95f2',
    'arcade': '\u8857\u673a', 'card': '\u5361\u724c', 'board': '\u684c\u6e38',
    'music': '\u97f3\u4e50', 'rhythm': '\u97f3\u5f8b', 'party': '\u6d3e\u5bf9',
    'single player': '\u5355\u4eba', 'multiplayer': '\u591a\u4eba',
    'online multiplayer': '\u5728\u7ebf\u591a\u4eba', 'co-op': '\u5408\u4f5c',
    'cross platform': '\u8de8\u5e73\u53f0', 'pvp': 'PvP', 'pve': 'PvE',
    'building': '\u5efa\u9020', 'crafting': '\u5236\u4f5c', 'exploration': '\u63a2\u7d22',
    'story rich': '\u4e30\u5bcc\u6545\u4e8b', 'narrative': '\u53d9\u4e8b',
    'first-person': '\u7b2c\u4e00\u4eba\u79f0', 'third-person': '\u7b2c\u4e09\u4eba\u79f0',
    'top-down': '\u4fef\u89c6', 'isometric': '\u7b49\u8ddd\u89c6\u89d2',
    '2d': '2D', '3d': '3D', 'pixel': '\u50cf\u7d20',
    'anime': '\u52a8\u6f2b', 'fantasy': '\u5947\u5e7b', 'sci-fi': '\u79d1\u5e7b',
    'cyberpunk': '\u8d5b\u535a\u670b\u514b', 'medieval': '\u4e2d\u4e16\u7eaa',
    'historical': '\u5386\u53f2', 'military': '\u519b\u4e8b', 'space': '\u592a\u7a7a',
    'zombie': '\u50f5\u5c38', 'post-apocalyptic': '\u672b\u65e5', 'noir': '\u9ed1\u8272\u7535\u5f71',
    'looter': '\u62a2\u52ab', 'looter shooter': '\u62a2\u52ab\u5c04\u51fb',
    'battle royale': '\u5927\u9003\u6740', 'tower defense': '\u5854\u9632',
    'roguelike': 'Roguelike', 'metroidvania': '\u94f6\u6cb3\u6076\u9b54\u57ce',
    'hack and slash': '\u780d\u6740', 'beat em up': '\u6e05\u7248\u8fc7\u5173',
    'visual novel': '\u89c6\u89c9\u5c0f\u8bf4', 'dating sim': '\u604b\u7231\u6a21\u62df',
    'city builder': '\u57ce\u5e02\u5efa\u9020', 'colony sim': '\u6b96\u6c11\u5730\u6a21\u62df',
    'farm': '\u519c\u573a', 'fishing': '\u9493\u9c7c', 'cooking': '\u70f9\u996a',
    'real-time': '\u5373\u65f6', 'turn-based': '\u56de\u5408\u5236',
    'rts': 'RTS', 'tbs': '\u56de\u5408\u7b56\u7565', 'moba': 'MOBA',
    ' souls-like': '\u9b42\u7cfb', 'soulslike': '\u9b42\u7cfb',
    'walking simulator': '\u6b65\u884c\u6a21\u62df', 'interactive fiction': '\u4ea4\u4e92\u5c0f\u8bf4',
    'point and click': '\u70b9\u51fb\u89e3\u8c1c', 'hidden object': '\u5bfb\u7269',
    'educational': '\u6559\u80b2', 'family': '\u5bb6\u5ead',
    'free to play': '\u514d\u8d39\u6e38\u620f', 'early access': '\u62a2\u5148\u4f53\u9a8c'
  };

  const translateGenre = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim();
    return GENRE_MAP[lower] || text;
  };



  // ══════════════════════════════════════════════
  // Module 4: EpicExtractor (PlatformExtractor)
  // ══════════════════════════════════════════════
  const EpicExtractor = {
    _jsonLd: null,
    _d: null,

    /* ========== Source 1: JSON-LD Structured Data ========== */
    _extractJsonLd() {
      try {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const s of scripts) {
          try {
            const data = JSON.parse(s.textContent);
            if (data['@type'] === 'Product' || data['@type'] === 'VideoGame' || data['@type'] === 'SoftwareApplication') {
              this._jsonLd = data;
              return data;
            }
          } catch { continue; }
        }
        return null;
      } catch { return null; }
    },

    /* ========== Source 2: DOM Extraction ========== */
    _extractFromDom() {
      const r = {};

      // Game title from H1
      const h1 = document.querySelector('h1');
      if (h1) r.name = Utils.clean(h1.textContent);

      // Tagline/subtitle from H2
      const h2 = document.querySelector('h2');
      if (h2) r.tagline = Utils.clean(h2.textContent);

      // Genre/tag links — typically <a> elements near the top of the page
      const genreLinks = [];
      const allLinks = document.querySelectorAll('a[href]');
      for (const a of allLinks) {
        const href = a.href || '';
        const text = Utils.clean(a.textContent);
        if (!text || text.length > 40) continue;
        // Genre links usually point to /browse/ or contain genre tags
        if (href.includes('/browse/') || href.includes('genre') || href.includes('tag')) {
          genreLinks.push(translateGenre(text));
        }
      }
      // Fallback: look for small clickable chips/tags near title area
      if (genreLinks.length === 0) {
        const chips = document.querySelectorAll('[class*="chip"], [class*="tag"], [class*="Tag"], [class*="genre"], [class*="Genre"], [class*="badge"], [class*="Badge"]');
        for (const el of chips) {
          const text = Utils.clean(el.textContent);
          if (text && text.length < 30 && text.length > 1) {
            genreLinks.push(translateGenre(text));
          }
        }
      }
      if (genreLinks.length > 0) r.genres = [...new Set(genreLinks)].slice(0, 8);

      // Age rating — look for text like "16+" or rating badge
      const ratingEls = document.querySelectorAll('[class*="rating"], [class*="Rating"], [data-testid*="rating"], [class*="age"], [class*="Age"]');
      for (const el of ratingEls) {
        const text = Utils.clean(el.textContent);
        const m = text.match(/(\d{1,2})\s*\+/);
        if (m) {
          r.ageRating = `${m[1]}+`;
          // Try to get content descriptor
          const descMatch = text.match(/\+?\s*[,\u00b7|:\-\u2014]\s*(.+)/);
          if (descMatch) r.ageRatingDesc = Utils.clean(descMatch[1]);
          break;
        }
      }
      // Fallback: scan body for rating pattern near known keywords
      if (!r.ageRating) {
        const allText = document.body?.innerText || '';
        const ratingMatch = allText.match(/(\d{1,2})\+\s*(?:Strong|Violence|Language|Mild|Blood|Sexual|Drug|Alcohol|Fantasy)/i);
        if (ratingMatch) r.ageRating = `${ratingMatch[1]}+`;
      }

      // System requirements section
      const sysReqSection = this._findSection(I18N_DICT.systemReq);
      if (sysReqSection) {
        const reqText = Utils.clean(sysReqSection.textContent);
        if (reqText.length > 20) {
          r.systemRequirements = reqText.length > 500 ? reqText.slice(0, 497) + '...' : reqText;
        }
      }

      // Achievements count
      const achSection = this._findSection(I18N_DICT.achievements);
      if (achSection) {
        const achText = Utils.clean(achSection.textContent);
        const achMatch = achText.match(/(\d+)\s*(?:achievements|available|\u6210\u5c31)/i);
        if (achMatch) r.achievementCount = achMatch[1];
      }

      // DLC / Add-ons
      const dlcSection = this._findSection(I18N_DICT.dlc);
      if (dlcSection) {
        const dlcCards = dlcSection.querySelectorAll('h3, [class*="title"], [class*="Title"]');
        const dlcItems = [];
        for (const card of dlcCards) {
          const name = Utils.clean(card.textContent);
          if (name && name.length > 2 && name.length < 100 && !I18N_DICT.dlc.some(k => name.toLowerCase().includes(k))) {
            dlcItems.push(name);
          }
        }
        if (dlcItems.length > 0) r.dlcItems = dlcItems.slice(0, CONFIG.MAX_DLC_ITEMS);
      }

      // Screenshots
      const screenshotImgs = [];
      const carouselImgs = document.querySelectorAll('[class*="carousel"] img, [class*="Carousel"] img, [class*="slider"] img, [class*="Slider"] img, [class*="gallery"] img, [class*="Gallery"] img');
      for (const img of carouselImgs) {
        const src = img.currentSrc || img.src || '';
        if (src && !src.includes('data:image') && !src.includes('/icons/') && src.includes('epicgames.com')) {
          screenshotImgs.push(src);
        }
      }
      if (screenshotImgs.length > 0) r.screenshots = [...new Set(screenshotImgs)].slice(0, CONFIG.MAX_SCREENSHOTS);

      // Social/follow links
      const socialLinks = [];
      const followSection = this._findSection(I18N_DICT.followUs);
      if (followSection) {
        const links = followSection.querySelectorAll('a[href]');
        for (const a of links) {
          if (a.href && !a.href.includes('epicgames.com')) {
            socialLinks.push(a.href);
          }
        }
      }
      if (socialLinks.length > 0) r.socialLinks = socialLinks;

      return r;
    },

    _findSection(dictKeys) {
      const headings = document.querySelectorAll('h2, h3, h4, [class*="heading"], [class*="Heading"]');
      for (const h of headings) {
        const text = Utils.clean(h.textContent).toLowerCase();
        if (dictKeys.some(k => text.includes(k.toLowerCase()))) {
          return h.closest('section') || h.parentElement?.parentElement;
        }
      }
      return null;
    },

    /* ========== Source 3: Epic GraphQL API ========== */
    _extractProductSlug() {
      try {
        const match = location.pathname.match(/\/p\/([^/?#]+)/);
        return match ? decodeURIComponent(match[1]) : '';
      } catch { return ''; }
    },

    _extractLocale() {
      try {
        const match = location.pathname.match(/^\/([a-z]{2}(?:-[A-Z]{2})?)\//);
        if (match) return match[1].replace(/-[A-Z]{2}/, (s) => s.toUpperCase());
        return document.documentElement.lang || 'en-US';
      } catch { return 'en-US'; }
    },

    async _fetchGraphQL(slug, locale) {
      if (!slug) return null;
      const query = `query ProductDetail {
        Catalog {
          catalogOffer(namespace: "fn", id: "${slug}") {
            title
            description
            longDescription
            seller { name }
            publisherDisplayName
            developerDisplayName
            effectiveDate
            creationDate
            categories { path }
            tags { name }
            price(country: "CN") {
              totalPrice { discountPrice originalPrice fmtPrice currencyInfo { code symbol } }
              lineOffers { appliedRules { discountSetting { discountPercentage } } }
            }
            keyImages { type url width height }
          }
        }
      }`;
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'POST',
          url: CONFIG.GRAPHQL_URL,
          headers: { 'Content-Type': 'application/json' },
          data: JSON.stringify({ query }),
          timeout: CONFIG.GRAPHQL_TIMEOUT,
          onload: (resp) => {
            try {
              const j = JSON.parse(resp.responseText);
              resolve(j?.data?.Catalog?.catalogOffer || null);
            } catch { resolve(null); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    /* ========== Public getters ========== */
    getName() { return this._d?.name || '\u2014'; },
    getDeveloper() { return this._d?.developer || '\u2014'; },
    getPublisher() { return this._d?.publisher || '\u2014'; },
    getPrice() { return this._d?.priceDisplay || '\u2014'; },
    getOriginalPrice() { return this._d?.originalPrice || ''; },
    getDiscount() { return this._d?.discount || ''; },
    getDescription() { return this._d?.description || ''; },
    getTagline() { return this._d?.tagline || ''; },
    getReleaseDate() { return this._d?.releaseDate || '\u2014'; },
    getGenres() { return this._d?.genres || []; },
    getAgeRating() { return this._d?.ageRating || '\u2014'; },
    getAgeRatingDesc() { return this._d?.ageRatingDesc || ''; },
    getPlatform() { return this._d?.platform || '\u2014'; },
    getAchievementCount() { return this._d?.achievementCount || ''; },
    getDlcItems() { return this._d?.dlcItems || []; },
    getIconUrl() { return this._d?.iconUrl || ''; },
    getHeaderImageUrl() { return this._d?.headerImageUrl || ''; },
    getPageUrl() { return this._d?.pageUrl || location.href.split('?')[0]; },
    getProductSlug() { return this._d?.productSlug || ''; },
    getIsFree() { return this._d?.isFree || false; },
    getOnSale() { return this._d?.onSale || false; },

    /* ========== Main entry ========== */
    async run() {
      // Step 1: Extract JSON-LD
      const jsonLd = this._extractJsonLd();

      // Step 2: Extract DOM data
      const domData = this._extractFromDom();

      // Step 3: Build merged data object
      const d = {};
      const slug = this._extractProductSlug();
      d.productSlug = slug;

      // Name: DOM H1 > JSON-LD > og:title
      d.name = domData.name
        || jsonLd?.name
        || document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.split('|')[0]?.trim()
        || '\u672a\u8bc6\u522b\u6e38\u620f';

      // Developer/Publisher: JSON-LD brand > JSON-LD seller > DOM
      const jsonLdBrand = jsonLd?.brand?.name || jsonLd?.publisher?.name || '';
      const jsonLdSeller = jsonLd?.seller?.name || '';
      d.developer = jsonLdBrand || jsonLdSeller || '';
      d.publisher = jsonLdSeller || jsonLdBrand || '';
      // DOM fallback for developer/publisher if JSON-LD didn't provide them
      if (!d.developer || !d.publisher) {
        const domInfoLabels = document.querySelectorAll('span');
        for (const label of domInfoLabels) {
          const labelText = Utils.clean(label.textContent);
          if (labelText === '\u5f00\u53d1\u5546' && !d.developer) {
            const parent = label.closest('[class*="css-"]');
            if (parent) {
              const valueEl = parent.querySelector('[class*="css-btns76"]');
              if (valueEl) d.developer = Utils.clean(valueEl.textContent);
            }
          }
          if (labelText === '\u53d1\u884c\u5546' && !d.publisher) {
            const parent = label.closest('[class*="css-"]');
            if (parent) {
              const valueEl = parent.querySelector('[class*="css-btns76"]');
              if (valueEl) d.publisher = Utils.clean(valueEl.textContent);
            }
          }
        }
      }
      if (!d.developer) d.developer = '\u672a\u5c55\u793a';
      if (!d.publisher) d.publisher = d.developer;

      // Tagline
      d.tagline = domData.tagline || '';

      // Price from JSON-LD + DOM fallback for discount
      if (jsonLd?.offers) {
        const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers : [jsonLd.offers];
        const mainOffer = offers[0];
        if (mainOffer) {
          const priceNum = parseFloat(mainOffer.priceSpecification?.price ?? mainOffer.price) || 0;
          const currency = mainOffer.priceSpecification?.priceCurrency || mainOffer.priceCurrency || '';
          if (priceNum === 0) {
            d.priceDisplay = '\u514d\u8d39';
            d.isFree = true;
          } else {
            d.priceDisplay = `${currency} ${priceNum.toFixed(2)}`;
            d.isFree = false;
          }
          // Check for sale (priceSpecification with higher original price)
          if (mainOffer.priceSpecification) {
            const origPrice = parseFloat(mainOffer.priceSpecification.originalPrice || mainOffer.priceSpecification.price) || 0;
            if (origPrice > 0 && origPrice > priceNum) {
              d.originalPrice = `${currency} ${origPrice.toFixed(2)}`;
              const pct = Math.round((1 - priceNum / origPrice) * 100);
              d.discount = `-${pct}%`;
              d.onSale = true;
            }
          }
        }
      }
      // DOM fallback for price/discount if JSON-LD didn't detect sale
      if (!d.onSale) {
        const priceArea = document.querySelector('[class*="css-169q7x3"]');
        if (priceArea) {
          const priceText = Utils.clean(priceArea.textContent);
          const discountMatch = priceText.match(/-(\d+)%/);
          if (discountMatch) {
            d.discount = `-${discountMatch[1]}%`;
            d.onSale = true;
            // Extract original price from text like "HK$125*" or "$9.99*"
            const origPriceMatch = priceText.match(/([A-Z$¥€£]{1,4}\s*[\d,.]+)/);
            if (origPriceMatch) {
              d.originalPrice = origPriceMatch[1];
            }
          }
          // Check if current price is free
          if (priceText.includes('\u514d\u8d39') || /\bfree\b/i.test(priceText)) {
            d.priceDisplay = '\u514d\u8d39';
            d.isFree = true;
          }
        }
      }
      if (!d.priceDisplay) {
        d.priceDisplay = '\u672a\u5c55\u793a';
        d.isFree = false;
      }

      // Description: DOM longest paragraph > JSON-LD offers.description > JSON-LD description
      // Epic's JSON-LD offers.description is often truncated (~150 chars), DOM may have longer text
      const genericPattern = /^\u7acb\u523b\u4e8eEpic\u6e38\u620f\u5546\u57ce|^Download and play.*Epic Games Store/i;
      // Step 1: Try DOM for longest descriptive paragraph (most reliable for Epic pages)
      const allParas = document.querySelectorAll('p, span');
      let bestPara = '';
      for (const el of allParas) {
        const t = Utils.clean(el.textContent);
        if (t.length > bestPara.length && t.length >= 50 && t.length < 3000 && !genericPattern.test(t)) {
          // Skip if it looks like UI text (contains common UI keywords)
          if (/\u6210\u5c31|\u9644\u52a0\u5185\u5bb9|\u7cfb\u7edf\u8981\u6c42|\u5173\u6ce8\u6211\u4eec|\u8bc4\u6d4b|DLC/.test(t) && t.length < 200) continue;
          bestPara = t;
        }
      }
      d.description = bestPara || '';
      // Step 2: Fallback to JSON-LD offers.description
      if (!d.description) {
        const offersDesc = jsonLd?.offers?.description || (Array.isArray(jsonLd?.offers) ? jsonLd.offers[0]?.description : '');
        if (offersDesc && !genericPattern.test(offersDesc)) d.description = offersDesc;
      }
      // Step 3: Fallback to JSON-LD top-level description
      if (!d.description && jsonLd?.description && !genericPattern.test(jsonLd.description)) {
        d.description = jsonLd.description;
      }
      // Step 4: Fallback to tagline
      if (!d.description && domData.tagline && domData.tagline.length > 10) {
        d.description = domData.tagline;
      }
      if (d.description && d.description.length > 200) {
        d.description = d.description.slice(0, 197) + '...';
      }

      // Release date: JSON-LD > DOM "发行日期" label
      d.releaseDate = jsonLd?.releaseDate || '';
      if (d.releaseDate && d.releaseDate.includes('T')) {
        d.releaseDate = d.releaseDate.split('T')[0];
      }
      if (!d.releaseDate) {
        // DOM fallback: find "发行日期" label and extract adjacent value
        const allLabels = document.querySelectorAll('span');
        for (const label of allLabels) {
          if (Utils.clean(label.textContent) === '\u53d1\u884c\u65e5\u671f') {
            const parent = label.closest('[class*="css-"]');
            if (parent) {
              const valueEl = parent.querySelector('[class*="css-btns76"]');
              if (valueEl) {
                const raw = Utils.clean(valueEl.textContent);
                // Convert YY/MM/DD to YYYY-MM-DD format
                const dateMatch = raw.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
                if (dateMatch) {
                  const year = parseInt(dateMatch[1]) > 50 ? `19${dateMatch[1]}` : `20${dateMatch[1]}`;
                  d.releaseDate = `${year}/${dateMatch[2]}/${dateMatch[3]}`;
                } else {
                  d.releaseDate = raw;
                }
              }
            }
            break;
          }
        }
      }

      // Genres
      const domGenres = domData.genres || [];
      const jsonLdCategories = [];
      if (jsonLd?.category) {
        const cats = Array.isArray(jsonLd.category) ? jsonLd.category : [jsonLd.category];
        for (const c of cats) {
          const translated = translateGenre(Utils.clean(c));
          if (translated) jsonLdCategories.push(translated);
        }
      }
      d.genres = [...new Set([...domGenres, ...jsonLdCategories])].slice(0, 6);

      // Age rating
      d.ageRating = domData.ageRating || '';
      d.ageRatingDesc = domData.ageRatingDesc || '';

      // Platform
      const platformFromJsonLd = jsonLd?.operatingSystem || jsonLd?.operatingSystemPlatform || '';
      d.platform = platformFromJsonLd || 'Windows';

      // Achievements
      d.achievementCount = domData.achievementCount || '';

      // DLC
      d.dlcItems = domData.dlcItems || [];
      // Also extract DLC from JSON-LD isRelatedTo
      if (jsonLd?.isRelatedTo && Array.isArray(jsonLd.isRelatedTo)) {
        const dlcFromJsonLd = jsonLd.isRelatedTo
          .filter(item => item['@type'] === 'Product' || item.name)
          .map(item => Utils.clean(item.name))
          .filter(Boolean);
        if (dlcFromJsonLd.length > 0 && d.dlcItems.length === 0) {
          d.dlcItems = dlcFromJsonLd.slice(0, CONFIG.MAX_DLC_ITEMS);
        }
      }

      // Screenshots
      d.screenshots = domData.screenshots || [];

      // Social links
      d.socialLinks = domData.socialLinks || [];

      // Icon: og:image > JSON-LD image > first screenshot
      const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
      d.headerImageUrl = ogImage || '';
      d.iconUrl = jsonLd?.image || ogImage || d.screenshots[0] || '';

      // Page URL
      const locale = this._extractLocale();
      d.pageUrl = `https://store.epicgames.com/${locale}/p/${slug}`;

      this._d = d;
      return d;
    },

    toOutputText(d) {
      const parts = [];
      const core = [
        `\u6e38\u620f\u540d\u79f0\uff1a${d.name}`,
        `\u5f00\u53d1\u8005\uff1a${d.developer}`,
        d.publisher !== d.developer ? `\u53d1\u884c\u5546\uff1a${d.publisher}` : '',
        `\u7c7b\u522b\uff1a${d.genres.length > 0 ? d.genres.join('\u3001') : '\u672a\u5c55\u793a'}`,
        `\u4ef7\u683c\uff1a${d.priceDisplay}${d.originalPrice ? ` (\u539f\u4ef7 ${d.originalPrice}${d.discount ? ` ${d.discount}` : ''})` : ''}`,
        `\u5e73\u53f0\uff1a${d.platform}`,
        d.ageRating ? `\u5e74\u9f84\u5206\u7ea7\uff1a${d.ageRating}${d.ageRatingDesc ? ` (${d.ageRatingDesc})` : ''}` : '',
        d.releaseDate ? `\u53d1\u5e03\u65e5\u671f\uff1a${d.releaseDate}` : '',
        d.achievementCount ? `\u6210\u5c31\u6570\u91cf\uff1a${d.achievementCount}` : ''
      ].filter(Boolean);
      parts.push(core.join('\n'));

      if (d.description) parts.push(`\u6e38\u620f\u7b80\u4ecb\uff1a${d.description}`);

      if (d.dlcItems.length > 0) {
        const dlcLines = d.dlcItems.map((item, i) => `${i + 1}. ${item}`);
        parts.push(`DLC / \u9644\u52a0\u5185\u5bb9\uff08${d.dlcItems.length} \u9879\uff09\n${dlcLines.join('\n')}`);
      }

      parts.push(`\u7cbe\u7b80\u94fe\u63a5\uff1a${d.pageUrl}`);

      return parts.join('\n\n');
    }
  };

  // ══════════════════════════════════════════════
  // Module 5: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return `
        :host { all: initial; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --epic-blue: #0078f2; --epic-blue-hover: #0062cc; --epic-green: #34c759; --epic-green-bg: rgba(52, 199, 89, 0.12);
          --epic-orange: #ff9500; --epic-orange-bg: rgba(255, 149, 0, 0.12);
          --epic-red: #ff3b30; --epic-red-bg: rgba(255, 59, 48, 0.12);
        }
        :host(.dark) {
          --bg-panel: rgba(22, 22, 23, 0.94); --bg-card: #2a2a2a; --text-main: #f5f5f7; --text-sub: #86868b;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #e3e3e8; --shadow-panel: 0 24px 64px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08);
          --epic-blue: #0078f2; --epic-blue-hover: #339af0; --epic-green: #30D158; --epic-green-bg: rgba(48, 209, 88, 0.15);
          --epic-orange: #ff9f0a; --epic-orange-bg: rgba(255, 159, 10, 0.15);
          --epic-red: #ff453a; --epic-red-bg: rgba(255, 69, 58, 0.15);
        }

        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff; background: linear-gradient(135deg, #0078f2, #004080);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.12);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: currentColor; }
        .launcher[hidden] { display: none; }

        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }

        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }

        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }

        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }

        .identity { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 64px; height: 64px; object-fit: cover; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

        h1 { margin: 0 0 2px; font-size: 17px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .developer { margin: 0; font-size: 12px; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }
        .genre-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
        .genre-chip { padding: 2px 7px; background: var(--epic-blue); color: #fff; border-radius: 4px; font-size: 9px; font-weight: 500; }

        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }

        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; word-break: break-word; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }

        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }

        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--epic-blue); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }

        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--epic-blue); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }

        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

        .apple-action-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
        .apple-action-btn.success, .mini-copy-btn.success {
          color: var(--epic-green) !important; background: var(--epic-green-bg) !important; transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        .dlc-list { margin: 0; padding: 0; list-style: none; background: var(--bg-card); border-radius: 12px; padding: 0 12px; border: 0.5px solid var(--border-inline); }
        .dlc-list li { display: grid; grid-template-columns: 22px minmax(0,1fr); align-items: center; gap: 4px; min-height: 36px; border-bottom: 1px solid var(--border-inline); font-size: 11px; }
        .dlc-list li:last-child { border-bottom: 0; }
        .dlc-list .index { color: var(--text-sub); font-family: monospace; }
        .dlc-list .dlc-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 4px; }

        .section { margin-top: 14px; }
        .section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
        h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text-sub); }

        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--epic-blue); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--epic-blue-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: var(--epic-green) !important; }
        .copy-button svg { width: 14px; height: 14px; }

        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--epic-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--epic-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--epic-green) !important; background: var(--epic-green-bg) !important; }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }

        .discount-badge { display: inline-flex; padding: 2px 6px; background: var(--epic-blue); color: #fff; border-radius: 4px; font-size: 11px; font-weight: 700; margin-right: 6px; }
        .original-price { text-decoration: line-through; color: var(--text-sub); font-size: 11px; font-weight: 400; }

        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },

    build(data) {
      const hasGenres = data.genres && data.genres.length > 0;
      const hasDesc = data.description && data.description.length > 0;
      const hasDlc = data.dlcItems && data.dlcItems.length > 0;
      const hasAchievements = !!data.achievementCount;
      const hasAgeRating = !!data.ageRating;

      const genreChipsHtml = hasGenres
        ? data.genres.slice(0, 4).map(g => `<span class="genre-chip">${Utils.escapeHtml(g)}</span>`).join('')
        : '';

      const priceDisplayHtml = data.onSale
        ? `<span class="discount-badge">${Utils.escapeHtml(data.discount)}</span>${Utils.escapeHtml(data.priceDisplay)}<br><span class="original-price">${Utils.escapeHtml(data.originalPrice)}</span>`
        : Utils.escapeHtml(data.priceDisplay);

      const dlcRows = hasDlc ? data.dlcItems.map((item, i) =>
        `<li><span class="index">${String(i + 1).padStart(2, '0')}</span><span class="dlc-name" title="${Utils.escapeHtml(item)}">${Utils.escapeHtml(item)}</span></li>`
      ).join('') : '';

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden><svg viewBox="0 0 24 24"><path d="M3.61 1.814L13.793 0 3.61 12.378V1.814zM3.61 14.555l11.826-5.476 4.17 2.898L3.61 22.186v-7.631zm16.686-1.814l-5.27-2.898 5.27-2.415v5.313z"/></svg></button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px;"><path d="M3.61 1.814L13.793 0 3.61 12.378V1.814zM3.61 14.555l11.826-5.476 4.17 2.898L3.61 22.186v-7.631zm16.686-1.814l-5.27-2.898 5.27-2.415v5.313z"/></svg> Epic Game Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.iconUrl ? `<img class="app-icon" src="${Utils.escapeHtml(data.iconUrl)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#0078f2,#004080);color:#fff;font-size:24px;font-weight:700;border-radius:8px;width:64px;height:64px;">${Utils.escapeHtml(data.name.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.name)}</h1>
                <p class="developer">${Utils.escapeHtml(data.developer)}</p>
                ${hasGenres ? `<div class="genre-chips">${genreChipsHtml}</div>` : ''}
                <button class="apple-action-btn name-copy-btn" type="button" title="\u590d\u5236\u6e38\u620f\u540d\u79f0">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            <div class="metrics">

              <div class="metric">
                <label>\u4ef7\u683c</label>
                <span class="content-span">${priceDisplayHtml}</span>
                <button class="apple-action-btn price-copy-btn" type="button" title="\u590d\u5236\u4ef7\u683c">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u5e73\u53f0</label>
                <span class="content-span">${Utils.escapeHtml(data.platform)}</span>
                <button class="apple-action-btn platform-copy-btn" type="button" title="\u590d\u5236\u5e73\u53f0\u4fe1\u606f">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u5f00\u53d1\u8005</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.developer)}</span>
                <button class="apple-action-btn dev-copy-btn" type="button" title="\u590d\u5236\u5f00\u53d1\u8005">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u53d1\u884c\u5546</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.publisher)}</span>
                <button class="apple-action-btn publisher-copy-btn" type="button" title="\u590d\u5236\u53d1\u884c\u5546">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>\u53d1\u5e03\u65e5\u671f</label>
                <span class="content-span">${Utils.escapeHtml(data.releaseDate)}</span>
                <button class="apple-action-btn date-copy-btn" type="button" title="\u590d\u5236\u53d1\u5e03\u65e5\u671f">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${hasAgeRating ? `
              <div class="metric">
                <label>\u5e74\u9f84\u5206\u7ea7</label>
                <span class="content-span">${Utils.escapeHtml(data.ageRating)}</span>
                ${data.ageRatingDesc ? `<span class="sub-span">${Utils.escapeHtml(data.ageRatingDesc)}</span>` : ''}
                <button class="apple-action-btn rating-copy-btn" type="button" title="\u590d\u5236\u5206\u7ea7">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasAchievements ? `
              <div class="metric">
                <label>\u6210\u5c31</label>
                <span class="content-span">${Utils.escapeHtml(data.achievementCount)} \u4e2a</span>
                <button class="apple-action-btn ach-copy-btn" type="button" title="\u590d\u5236\u6210\u5c31\u6570">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasDesc ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>\u6e38\u620f\u7b80\u4ecb</label>
                <p class="desc-text app-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>\u7cbe\u7b80\u94fe\u63a5 (\u60ac\u505c\u624b\u673a\u626b\u7801)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">\u624b\u673a\u76f8\u673a\u626b\u7801</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            ${hasDlc ? `<section class="section"><div class="section-head"><h2>DLC / \u9644\u52a0\u5185\u5bb9</h2></div><ol class="dlc-list">${dlcRows}</ol></section>` : ''}
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>\u590d\u5236\u4fe1\u606f</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="\u590d\u5236\u5206\u4eab\u56fe\u7247\u5230\u526a\u8d34\u677f">${Utils.getIcon('image')}<span>\u590d\u5236\u56fe\u7247</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="\u5bfc\u51fa\u5206\u4eab\u56fe\u7247">${Utils.getIcon('download')}<span>\u5bfc\u51fa</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="\u5207\u6362\u6df1\u6d45\u4e3b\u9898"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 7: ShareCard
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      const base = await this._render(data);
      return omniAppendNoteCard(base, STATE.customNote);
    },

    async _render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.iconUrl);
      const qrCvs = await genQR(data.pageUrl);

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = !!data.description;
      const hasDlc = data.dlcItems && data.dlcItems.length > 0;
      const hasGenres = data.genres && data.genres.length > 0;

      // Pre-calculate height
      const tmpC = document.createElement('canvas').getContext('2d');
      let estH = 44 + 110 + 28 + 1 + 20;
      // Metrics: rows (price+platform, developer+publisher, releaseDate+ageRating, achievements)
      const metricRows = 3 + (data.achievementCount ? 1 : 0);
      estH += 86 * metricRows + gap * metricRows + 28 + 1 + 20;
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 5) * 22 + (dLines.length > 5 ? 22 : 0) + 28;
      }
      if (hasDlc) estH += 28 + 24 + data.dlcItems.length * 34 + 16;
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', blue: '#0078f2', green: '#34c759',
        orange: '#ff9500', gradientStart: '#0078f2', gradientEnd: '#004080'
      };

      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR); ctx.fill();
      ctx.save(); rr(ctx, 0, 0, W, estH, cardR); ctx.clip();

      y = 44;

      // Identity
      const iconS = 110, iconR = 16, iconX = pad;
      if (iconImg) {
        ctx.save(); rr(ctx, iconX, y, iconS, iconS, iconR); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(iconX, y, iconX + iconS, y + iconS);
        grad.addColorStop(0, C.gradientStart); grad.addColorStop(1, C.gradientEnd);
        ctx.fillStyle = grad; rr(ctx, iconX, y, iconS, iconS, iconR); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.name).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;

      ctx.fillStyle = C.main; ctx.font = `bold 28px ${F}`; ctx.textBaseline = 'top';
      ctx.fillText(data.name.length > 18 ? data.name.slice(0, 17) + '\u2026' : data.name, tx, y + 6);
      ctx.fillStyle = C.sub; ctx.font = `500 16px ${F}`;
      ctx.fillText(data.developer, tx, y + 42);

      // Genre chips
      if (hasGenres) {
        const chipY = y + 68;
        ctx.font = `bold 10px ${F}`;
        let chipX = tx;
        for (const g of data.genres.slice(0, 3)) {
          const cw = ctx.measureText(g).width + 16;
          ctx.fillStyle = C.blue; rr(ctx, chipX, chipY, cw, 22, 5); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText(g, chipX + 8, chipY + 11);
          ctx.textBaseline = 'top';
          chipX += cw + 6;
        }
      }
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // Metric card helper
      const drawCard = (cx, cy, cw, ch, label, value, valueColor) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = valueColor || C.main; ctx.font = `bold ${valueColor ? '13' : '18'}px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 24 ? vTxt.slice(0, 23) + '\u2026' : vTxt, cx + 16, cy + (valueColor ? 38 : 36));
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;
      const hasAgeRating = !!data.ageRating;
      const hasAchievements = !!data.achievementCount;

      // Row 1: Price + Platform
      const priceVal = data.isFree ? '\u514d\u8d39' : data.priceDisplay;
      drawCard(pad, y, cardW, cardH, '\u4ef7\u683c', priceVal, data.isFree ? C.green : undefined);
      if (data.onSale && data.discount) {
        ctx.fillStyle = C.blue; ctx.font = `bold 12px ${F}`;
        ctx.fillText(data.discount, pad + 16, y + 62);
      }
      // Draw original price with strikethrough after "免费"
      if (data.isFree && data.originalPrice) {
        ctx.font = `13px ${F}`;
        const freeW = ctx.measureText('\u514d\u8d39').width;
        const origX = pad + 16 + freeW + 10;
        const origY = y + 38;
        ctx.fillStyle = C.sub;
        ctx.fillText(data.originalPrice, origX, origY);
        const origW = ctx.measureText(data.originalPrice).width;
        ctx.strokeStyle = C.sub; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(origX, origY + 7); ctx.lineTo(origX + origW, origY + 7); ctx.stroke();
      }
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u5e73\u53f0', data.platform || '\u2014');
      y += cardH + gap;

      // Row 2: Developer + Publisher
      const devVal = data.developer && data.developer.length > 20 ? data.developer.slice(0, 18) + '\u2026' : (data.developer || '\u2014');
      drawCard(pad, y, cardW, cardH, '\u5f00\u53d1\u8005', devVal);
      const pubVal = data.publisher && data.publisher.length > 20 ? data.publisher.slice(0, 18) + '\u2026' : (data.publisher || '\u2014');
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u53d1\u884c\u5546', pubVal);
      y += cardH + gap;

      // Row 3: Release Date + Age Rating (or Release Date alone, full-width for symmetry)
      drawCard(pad, y, hasAgeRating ? cardW : cardW * 2 + gap, cardH, '\u53d1\u5e03\u65e5\u671f', data.releaseDate || '\u2014');
      if (hasAgeRating) {
        drawCard(pad + cardW + gap, y, cardW, cardH, '\u5e74\u9f84\u5206\u7ea7', data.ageRating);
      }
      y += cardH + gap;

      // Row 4: Achievements (if available, full-width for symmetry)
      if (hasAchievements) {
        drawCard(pad, y, cardW * 2 + gap, cardH, '\u6210\u5c31', `${data.achievementCount} \u4e2a`);
        y += cardH + gap;
      }
      y += gap;

      ctx.strokeStyle = C.border;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      // Description
      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('\u6e38\u620f\u7b80\u4ecb', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 5;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('\u2026\u2026', pad, y); y += 22; }
        y += 10;
      }

      // DLC List
      if (hasDlc) {
        y += 14;
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('DLC / \u9644\u52a0\u5185\u5bb9', pad, y); y += 24;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.03)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
        ctx.fillStyle = C.card; rr(ctx, pad, y, W - pad * 2, data.dlcItems.length * 34 + 4, 12); ctx.fill();
        ctx.restore();
        data.dlcItems.forEach((item, i) => {
          const ry = y + 10 + i * 34;
          if (i > 0) { ctx.strokeStyle = C.border; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(pad + 12, ry - 4); ctx.lineTo(W - pad - 12, ry - 4); ctx.stroke(); }
          ctx.fillStyle = C.sub; ctx.font = `11px monospace`; ctx.textBaseline = 'middle';
          ctx.fillText(String(i + 1).padStart(2, '0'), pad + 14, ry + 12);
          ctx.fillStyle = C.main; ctx.font = `13px ${F}`;
          const n = item.length > 35 ? item.slice(0, 34) + '\u2026' : item;
          ctx.fillText(n, pad + 44, ry + 12);
        });
        y += data.dlcItems.length * 34 + 20;
      }

      // QR + Watermark
      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill();
        ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS);
        ctx.restore();
        y += qrS + 28;
      }

      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg; rr(octx, 0, 0, W, finalH, cardR); octx.fill();
      octx.save(); rr(octx, 0, 0, W, finalH, cardR); octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failed, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.name || 'EpicGame'}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  // ══════════════════════════════════════════════
  // Module 8: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');

      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // QR Code
      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──
      const qrLayer = (() => {
        const panelEl = shadow.querySelector('.panel');
        if (!panelEl) return null;
        const existing = shadow.querySelector('.qr-layer');
        if (existing) return existing;
        const layer = document.createElement('div');
        layer.className = 'qr-layer';
        panelEl.appendChild(layer);
        return layer;
      })();
      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));
      const openQr = (popup, force) => {
        if (!popup) return;
        const on = popup.classList.contains('qr-active');
        closeAllQr();
        if (force || !on) popup.classList.add('qr-active');
      };
      if (qrLayer) {
        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {
          const row = popup.closest('.metric') || popup.parentElement;
          qrLayer.appendChild(popup);
          if (!row) return;
          row.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('button, input, textarea, a')) return;
            openQr(popup);
          });
        });
        const panelEl = shadow.querySelector('.panel');
        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });
        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });
        g.closers.push(closeAllQr);
        if (!g.esc) {
          g.esc = true;
          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });
        }
      }

      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('\u590d\u5236\u51fa\u9519:', e); }
      };

      // Field copy buttons
      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      if (nameCopyBtn) nameCopyBtn.addEventListener('click', () => handleCopy(nameCopyBtn, data.name));

      const priceCopyBtn = shadow.querySelector('.price-copy-btn');
      if (priceCopyBtn) {
        const priceText = data.onSale ? `${data.priceDisplay} (\u539f\u4ef7 ${data.originalPrice}${data.discount ? ` ${data.discount}` : ''})` : data.priceDisplay;
        priceCopyBtn.addEventListener('click', () => handleCopy(priceCopyBtn, priceText));
      }

      const platformCopyBtn = shadow.querySelector('.platform-copy-btn');
      if (platformCopyBtn) platformCopyBtn.addEventListener('click', () => handleCopy(platformCopyBtn, data.platform));

      const publisherCopyBtn = shadow.querySelector('.publisher-copy-btn');
      if (publisherCopyBtn) publisherCopyBtn.addEventListener('click', () => handleCopy(publisherCopyBtn, data.publisher));

      const devCopyBtn = shadow.querySelector('.dev-copy-btn');
      if (devCopyBtn) devCopyBtn.addEventListener('click', () => handleCopy(devCopyBtn, data.developer));

      const dateCopyBtn = shadow.querySelector('.date-copy-btn');
      if (dateCopyBtn) dateCopyBtn.addEventListener('click', () => handleCopy(dateCopyBtn, data.releaseDate));

      const ratingCopyBtn = shadow.querySelector('.rating-copy-btn');
      if (ratingCopyBtn) {
        const ratingText = data.ageRating + (data.ageRatingDesc ? ` (${data.ageRatingDesc})` : '');
        ratingCopyBtn.addEventListener('click', () => handleCopy(ratingCopyBtn, ratingText));
      }

      const achCopyBtn = shadow.querySelector('.ach-copy-btn');
      if (achCopyBtn) achCopyBtn.addEventListener('click', () => handleCopy(achCopyBtn, `${data.achievementCount} \u4e2a\u6210\u5c31`));

      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');
      if (miniCopyBtn) miniCopyBtn.addEventListener('click', () => handleCopy(miniCopyBtn, data.pageUrl));

      // Main copy button
      OmniExporter.install(shadow, data, EpicExtractor.toOutputText);

      // Share Card buttons
      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '\u751f\u6210\u4e2d\u2026';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = ok === 'saved' ? '已下载' : (ok ? '\u5df2\u590d\u5236' : '\u4e0d\u652f\u6301');
            setTimeout(() => { sharecardCopyBtn.classList.remove('success'); if (span) span.textContent = '\u590d\u5236\u56fe\u7247'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8d25';
            setTimeout(() => { if (span) span.textContent = '\u590d\u5236\u56fe\u7247'; }, 2000);
          }
        });
      }

      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '\u751f\u6210\u4e2d\u2026';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (span) span.textContent = '\u5df2\u5bfc\u51fa';
            setTimeout(() => { sharecardExportBtn.classList.remove('success'); if (span) span.textContent = '\u5bfc\u51fa'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '\u5931\u8d25';
            setTimeout(() => { if (span) span.textContent = '\u5bfc\u51fa'; }, 2000);
          }
        });
      }
    }
  };

  // ══════════════════════════════════════════════
  // Module 9: CoreBridge
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        try {
          console.log('[EpicExtractor] Starting extraction...');
          const rawData = await EpicExtractor.run();
          console.log('[EpicExtractor] Data extracted:', rawData.name, '| Price:', rawData.priceDisplay, '| Date:', rawData.releaseDate, '| Desc:', rawData.description?.slice(0, 50));

          const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, platform: rawData.platform, slug: rawData.productSlug });
          if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) {
            console.log('[EpicExtractor] Data unchanged, skipping render');
            return;
          }

          STATE.lastDataHash = dataHash;
          const shadow = this.createHost();
          console.log('[EpicExtractor] Shadow DOM created');

          shadow.innerHTML = View.build(rawData);
          InteractionController.bind(shadow, rawData);

          const launcher = shadow.querySelector('.launcher');
          const panel = shadow.querySelector('.panel');
          console.log('[EpicExtractor] Launcher:', !!launcher, '| Panel:', !!panel);

          if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }
          console.log('[EpicExtractor] UI visible');

          // Async translation for English content
          (async () => {
            const update = async (key, selector) => {
              if (!rawData[key]) return;
              rawData[key] = await OmniTranslator.auto(rawData[key]);
              const el = selector && shadow.querySelector(selector);
              if (el) el.textContent = rawData[key];
            };
            await update('name', 'h1');
            await update('description', '.app-desc-text');
          })();
        } catch (err) {
          console.error('[EpicExtractor] Error during execution:', err);
          console.error('[EpicExtractor] Stack:', err.stack);
        }
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Module 10: PageObserver
  // ══════════════════════════════════════════════
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap
  // ══════════════════════════════════════════════
  console.log('[EpicExtractor] Script loaded on:', location.href);
  PageObserver.init();

})();


// ============================================================
// GitHub Repo Extractor
// ============================================================
(function () {
  'use strict';
  if (location.hostname !== 'github.com') return;
  console.log('[OmniExtractor] Running GitHub Repo Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'github-repo-extractor-host',
    STORAGE_THEME_KEY: 'github_repo_extractor_theme',
    DEBOUNCE_DELAY: 400,
    API_BASE: 'https://api.github.com',
    API_TIMEOUT: 8000
  };

  // ══════════════════════════════════════════════
  // Module 1b: I18N_DICT
  // ══════════════════════════════════════════════
  const I18N_DICT = {
    stars: ['stars', 'star', '星标', '星', 'スター', '스타'],
    forks: ['forks', 'fork', '复刻', 'フォーク', '포크'],
    watchers: ['watchers', 'watching', '关注', 'ウォッチ', '워칭'],
    issues: ['issues', 'issue', '议题', 'イシュー', '이슈'],
    language: ['language', 'languages', '语言', '言語', '언어'],
    license: ['license', 'licence', '许可证', '授權', 'ライセンス', '라이선스']
  };

  // ══════════════════════════════════════════════
  // Module 2: STATE
  // ══════════════════════════════════════════════
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null };

  // ══════════════════════════════════════════════
  // Module 3: Utils
  // ══════════════════════════════════════════════
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    stripHtml: (html) => {
      if (!html) return '';
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      return Utils.clean(tmp.textContent || tmp.innerText || '');
    },
    formatNumber: (n) => {
      if (n == null) return '0';
      if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
      return String(n);
    },
    parseCount: (text) => {
      if (!text) return 0;
      const cleaned = String(text).replace(/[,\s]/g, '').toLowerCase();
      const m = cleaned.match(/^([\d.]+)\s*([kmb])?/i);
      if (!m) return 0;
      const num = parseFloat(m[1]) || 0;
      const suffix = (m[2] || '').toLowerCase();
      if (suffix === 'k') return Math.round(num * 1000);
      if (suffix === 'm') return Math.round(num * 1000000);
      if (suffix === 'b') return Math.round(num * 1000000000);
      return Math.round(num);
    },
    formatDate: (dateStr) => {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '';
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    },
    icons: {
      copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="3.4"/><path d="M15.2 5.8H7.7a2.9 2.9 0 0 0-2.9 2.9v7.5"/>',
      close: '<path d="M6.6 6.6l10.8 10.8"/><path d="M17.4 6.6L6.6 17.4"/>',
      refresh: '<path d="M19.8 9.4A8.2 8.2 0 1 0 20.1 12"/><path d="M19.7 4.7v4.7h-4.7"/>',
      sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.3"/><path d="M12 19v2.3"/><path d="M2.7 12h2.3"/><path d="M19 12h2.3"/><path d="M5.2 5.2l1.6 1.6"/><path d="M17.2 17.2l1.6 1.6"/><path d="M18.8 5.2l-1.6 1.6"/><path d="M6.8 17.2l-1.6 1.6"/>',
      moon: '<path d="M20.4 14.9A8.7 8.7 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>',
      check: '<path d="M4.9 12.7l4.6 4.6L19.1 7.7"/>',
      external: '<path d="M13.6 4.7h5.7v5.7"/><path d="M19.3 4.7l-8.2 8.2"/><path d="M18.1 14.3v4a2.9 2.9 0 0 1-2.9 2.9H5.8a2.9 2.9 0 0 1-2.9-2.9V8.9a2.9 2.9 0 0 1 2.9-2.9h4"/>',
      download: '<path d="M12 3.7v10.9"/><path d="M7.3 10.3L12 15l4.7-4.7"/><path d="M4.7 20.2h14.6"/>',
      image: '<rect x="3.5" y="4.7" width="17" height="14.6" rx="3.5"/><circle cx="8.9" cy="10" r="1.6"/><path d="M4.3 17.4l4.5-4.3 3 2.8 3.2-3.5 4.3 4.8"/>',
      github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 3b: Translation helpers
  // ══════════════════════════════════════════════
  const LANGUAGE_MAP = {
    'javascript': 'JavaScript', 'typescript': 'TypeScript', 'python': 'Python',
    'java': 'Java', 'c': 'C', 'c++': 'C++', 'c#': 'C#',
    'go': 'Go', 'rust': 'Rust', 'swift': 'Swift', 'kotlin': 'Kotlin',
    'ruby': 'Ruby', 'php': 'PHP', 'dart': 'Dart', 'scala': 'Scala',
    'shell': 'Shell', 'html': 'HTML', 'css': 'CSS', 'scss': 'SCSS',
    'vue': 'Vue', 'lua': 'Lua', 'perl': 'Perl', 'r': 'R',
    'objective-c': 'Objective-C', 'haskell': 'Haskell', 'elixir': 'Elixir',
    'clojure': 'Clojure', 'julia': 'Julia', 'zig': 'Zig',
    'assembly': '汇编', 'makefile': 'Makefile', 'dockerfile': 'Dockerfile',
    'cmake': 'CMake', 'powershell': 'PowerShell', 'batchfile': '批处理',
    'nix': 'Nix', 'vim script': 'Vim Script', 'tex': 'TeX',
    'jupyter notebook': 'Jupyter Notebook', 'markdown': 'Markdown'
  };

  const translateLang = (text) => {
    if (!text) return text;
    const lower = text.toLowerCase().trim();
    return LANGUAGE_MAP[lower] || text;
  };



  // ══════════════════════════════════════════════
  // Module 4: GitHubExtractor (PlatformExtractor)
  // ══════════════════════════════════════════════
  // Dual-source extraction:
  //   Source 1 — GitHub REST API v3 (primary, comprehensive JSON)
  //   Source 2 — DOM scraping (contributors, topics, last commit as fallback)
  const GitHubExtractor = {
    _apiData: null,
    _langData: null,
    _d: null,
    // —— API 熔断状态（断路器模式：熔断 → 半开 → 恢复）——
    _circuit: { open: false, resetAt: 0, skipUntil: 0 },

    // 打开熔断：记录限流重置时间，限流期内跳过后续 API 请求
    _tripCircuit(resetAt) {
      const now = Date.now();
      const resetMs = resetAt ? resetAt * 1000 : now + 60 * 1000;
      this._circuit.open = true;
      this._circuit.resetAt = resetAt || 0;
      this._circuit.skipUntil = Math.max(resetMs + 2000, now + 5000);
      console.warn(`[GitHubExtractor] 熔断打开: 跳过 API 直到 ${new Date(this._circuit.skipUntil).toLocaleTimeString()}（限流 reset=${resetAt || '未知'}）`);
    },

    // 熔断检查：熔断期内返回 true（跳过请求）；到达恢复时间转半开放行一次
    _isCircuitOpen() {
      if (!this._circuit.open) return false;
      if (Date.now() >= this._circuit.skipUntil) {
        this._circuit.open = false;
        console.info('[GitHubExtractor] 熔断恢复: 放行请求探测（半开状态）');
        return false;
      }
      return true;
    },

    // 请求成功时关闭熔断
    _closeCircuit() {
      if (this._circuit.open) {
        this._circuit.open = false;
        this._circuit.resetAt = 0;
        this._circuit.skipUntil = 0;
        console.info('[GitHubExtractor] 熔断关闭: API 恢复正常');
      }
    },

    _getRepoPath() {
      try {
        const parts = location.pathname.split('/').filter(Boolean);
        if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
        return '';
      } catch { return ''; }
    },

    _isRepoPage() {
      try {
        const parts = location.pathname.split('/').filter(Boolean);
        if (parts.length < 2) return false;
        const sub = parts[2];
        if (!sub) return true;
        const skip = ['pulls', 'issues', 'actions', 'projects', 'packages', 'security', 'insights', 'pulse', 'graphs', 'network', 'settings', 'releases', 'tags', 'branches', 'commits', 'labels', 'milestones', 'discussions', 'wiki', 'deployments'];
        return !skip.includes(sub);
      } catch { return false; }
    },

    _headerValue(headers, name) {
      if (!headers) return '';
      const lines = headers.split(/\r?\n/);
      const target = name.toLowerCase();
      for (const line of lines) {
        const sep = line.indexOf(':');
        if (sep < 0) continue;
        if (line.slice(0, sep).trim().toLowerCase() === target) {
          return line.slice(sep + 1).trim();
        }
      }
      return '';
    },

    _sleep(ms) { return new Promise((r) => setTimeout(r, ms)); },

    _getCacheKey(url) { return `ghApiCache:${url}`; },

    _readCache(url) {
      try {
        const raw = sessionStorage.getItem(this._getCacheKey(url));
        if (!raw) return null;
        const entry = JSON.parse(raw);
        if (!entry || typeof entry.ts !== 'number') return null;
        if (Date.now() - entry.ts > 5 * 60 * 1000) return null;
        return entry;
      } catch { return null; }
    },

    _writeCache(url, data, etag) {
      try {
        sessionStorage.setItem(this._getCacheKey(url), JSON.stringify({
          ts: Date.now(), data, etag: etag || ''
        }));
      } catch { /* quota or disabled, ignore */ }
    },

    // Low-level single request — returns:
    //   null                  → unrecoverable (caller stops)
    //   { rateLimited, reset }→ API quota exceeded, don't retry
    //   { data, etag }        → success
    _doFetchOnce(url, { ifNoneMatch = '', timeout } = {}) {
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') {
          console.warn('[GitHubExtractor] GM_xmlhttpRequest not available');
          return resolve(null);
        }
        const headers = {
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'GitHub-Repo-Extractor/1.1'
        };
        // 配置了 Token 时携带鉴权头（限额 60/h → 5000/h）
        if (GITHUB_CONFIG.token) headers['Authorization'] = 'Bearer ' + GITHUB_CONFIG.token;
        if (ifNoneMatch) headers['If-None-Match'] = ifNoneMatch;

        GM_xmlhttpRequest({
          method: 'GET',
          url,
          headers,
          timeout: timeout || CONFIG.API_TIMEOUT,
          onload: (resp) => {
            // Rate limiting (anonymous: 60/h, auth: 5000/h)
            if (resp.status === 403 || resp.status === 429) {
              const remaining = this._headerValue(resp.responseHeaders, 'x-ratelimit-remaining');
              const reset = parseInt(this._headerValue(resp.responseHeaders, 'x-ratelimit-reset') || '0', 10);
              const remainingNum = remaining === '' ? -1 : parseInt(remaining, 10);
              if (remainingNum === 0 || resp.status === 429) {
                console.warn('[GitHubExtractor] Rate limited (status=' + resp.status + ', remaining=' + remaining + ', reset=' + reset + '):', url);
                this._tripCircuit(reset);
                return resolve({ __rateLimited: true, resetAt: reset });
              }
              // 403 without rate-limit headers — fall back to treating as error
              console.warn('[GitHubExtractor] HTTP 403:', url);
              return resolve(null);
            }
            // 304 Not Modified — serve cached body
            if (resp.status === 304) {
              const cached = this._readCache(url);
              if (cached && cached.data) {
                return resolve({ data: cached.data, etag: cached.etag, notModified: true });
              }
              return resolve(null);
            }
            if (resp.status !== 200 && resp.status !== 201) {
              console.warn('[GitHubExtractor] HTTP', resp.status, url);
              return resolve(null);
            }
            try {
              const data = JSON.parse(resp.responseText);
              const etag = this._headerValue(resp.responseHeaders, 'etag') || '';
              resolve({ data, etag });
            } catch (e) {
              console.warn('[GitHubExtractor] JSON parse error:', e.message, url);
              resolve(null);
            }
          },
          onerror: () => resolve({ __networkError: true }),
          ontimeout: () => resolve({ __networkError: true })
        });
      });
    },

    // Robust fetch: retries transient errors, handles rate limiting,
    // supports ETag revalidation via sessionStorage cache.
    async _fetchJson(url, opts = {}) {
      // 熔断检查：限流期内直接跳过 API，不再发请求（DOM 兜底接管）
      if (this._isCircuitOpen()) return null;
      const maxRetries = typeof opts.maxRetries === 'number' ? opts.maxRetries : 2;
      const retryDelay = typeof opts.retryDelay === 'number' ? opts.retryDelay : 700;
      const useCache = opts.useCache !== false;
      const cached = useCache ? this._readCache(url) : null;
      const ifNoneMatch = cached?.etag || '';

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const result = await this._doFetchOnce(url, { ifNoneMatch, timeout: opts.timeout });
        if (result === null) return null; // hard error, don't retry
        if (result.__rateLimited) return null; // quota exhausted
        if (result.__networkError) {
          if (attempt < maxRetries) {
            await this._sleep(retryDelay * Math.pow(2, attempt));
            continue;
          }
          return null;
        }
        if (result.data) {
          this._closeCircuit();
          if (useCache) this._writeCache(url, result.data, result.etag);
          return result.data;
        }
        return null;
      }
      return null;
    },

    async _fetchRepoApi() {
      const path = this._getRepoPath();
      if (!path) return null;
      return this._fetchJson(`${CONFIG.API_BASE}/repos/${path}`);
    },

    async _fetchLanguages() {
      const path = this._getRepoPath();
      if (!path) return null;
      return this._fetchJson(`${CONFIG.API_BASE}/repos/${path}/languages`);
    },

    async _fetchContributors() {
      const path = this._getRepoPath();
      if (!path) return null;
      // 熔断检查：限流期内跳过
      if (this._isCircuitOpen()) return null;
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'GET',
          url: `${CONFIG.API_BASE}/repos/${path}/contributors?per_page=1&anon=true`,
          headers: {
            'Accept': 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'GitHub-Repo-Extractor/1.1',
            ...(GITHUB_CONFIG.token ? { 'Authorization': 'Bearer ' + GITHUB_CONFIG.token } : {})
          },
          timeout: CONFIG.API_TIMEOUT,
          onload: (resp) => {
            if (resp.status === 403 || resp.status === 429) {
              const remaining = this._headerValue(resp.responseHeaders, 'x-ratelimit-remaining');
              const reset = parseInt(this._headerValue(resp.responseHeaders, 'x-ratelimit-reset') || '0', 10);
              if (remaining === '0' || resp.status === 429) this._tripCircuit(reset);
              console.warn('[GitHubExtractor] Contributors rate-limited:', resp.status);
              return resolve(null);
            }
            if (resp.status !== 200 && resp.status !== 201) {
              return resolve(null);
            }
            try {
              const link = resp.responseHeaders || '';
              const match = link.match(/page=(\d+)>;\s*rel="last"/);
              resolve(match ? parseInt(match[1], 10) : 1);
            } catch { resolve(1); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
    },

    async _fetchLatestRelease() {
      const path = this._getRepoPath();
      if (!path) return null;
      // 三级降级：① 正式最新 release → ② releases 列表(含 prerelease) → ③ tags(只有 tag 未发 release 的仓库)
      // 说明：/releases/latest 只返回正式 release，若仓库最新版本是 prerelease/draft 会 404
      const latest = await this._fetchJson(`${CONFIG.API_BASE}/repos/${path}/releases/latest`);
      if (latest && latest.tag_name) return latest;
      const list = await this._fetchJson(`${CONFIG.API_BASE}/repos/${path}/releases?per_page=1`);
      if (Array.isArray(list) && list.length > 0 && list[0].tag_name) return list[0];
      const tags = await this._fetchJson(`${CONFIG.API_BASE}/repos/${path}/tags?per_page=1`);
      if (Array.isArray(tags) && tags.length > 0 && tags[0].name) {
        return { tag_name: tags[0].name, name: tags[0].name };
      }
      return null;
    },

    _extractFromDom() {
      const r = {};

      // Topics
      const topicEls = document.querySelectorAll('a.topic-tag');
      if (topicEls.length > 0) {
        r.topics = [...topicEls].map(el => Utils.clean(el.textContent)).filter(Boolean);
      }

      // Description — modern GitHub uses .f4 class (f4 tmp-my-3 or f4 tmp-mb-3)
      const descEl = document.querySelector('.f4');
      if (descEl) r.description = Utils.clean(descEl.textContent);

      // Stars — multi-selector fallback (GitHub UI changes frequently)
      // Primary: legacy #repo-stars-counter-star / -unstar (still present in many repos).
      // Secondary: a[href$="/stargazers"] text/title/aria-label, .js-social-count, aria-label mentions.
      const _extractCountFromElement = (el) => {
        if (!el) return 0;
        const sources = [
          el.getAttribute('title'),
          el.getAttribute('aria-label'),
          el.textContent
        ];
        for (const s of sources) {
          if (!s) continue;
          if (!/\d/.test(s)) continue;
          const p = Utils.parseCount(s);
          if (p >= 0) return p;
        }
        return 0;
      };
      let starsVal = 0;
      const starSelectors = [
        '#repo-stars-counter-star',
        '#repo-stars-counter-unstar',
        'a[data-ga-click*="Star button"] .Counter',
        'a[href$="/stargazers"] .Counter',
        'a[href$="/stargazers"] .text-bold',
        'a[data-ga-click*="Star button"]',
        '.js-social-count[href*="stargazers"]',
        'button[aria-label*="starred"] .Counter',
        'button[aria-label*="stars"] .Counter'
      ];
      for (const sel of starSelectors) {
        const v = _extractCountFromElement(document.querySelector(sel));
        if (v > 0) { starsVal = v; break; }
      }
      // Final fallback: parse any anchor's full text content
      if (!starsVal) {
        const starLink = document.querySelector('a[href$="/stargazers"]');
        if (starLink) starsVal = Utils.parseCount(starLink.textContent || '');
      }
      r.stars = starsVal || 0;

      // Forks — multi-selector fallback
      let forksVal = 0;
      const forkSelectors = [
        '#repo-network-counter',
        'a[href$="/forks"] .Counter',
        'a[href$="/forks"] .text-bold',
        '.js-social-count[href*="forks"]',
        'a[href$="/network/members"]',
        'a[href$="/forks"]',
        'a[data-ga-click*="Fork button"]'
      ];
      for (const sel of forkSelectors) {
        const v = _extractCountFromElement(document.querySelector(sel));
        if (v > 0) { forksVal = v; break; }
      }
      r.forks = forksVal || 0;

      // Watchers — parse from a[href$="/watchers"] text "12 watching"
      const watchersLink = document.querySelector('a[href$="/watchers"]');
      if (watchersLink) {
        const m = watchersLink.textContent.match(/([\d,.]+[kmb]?)/i);
        if (m) r.watchers = Utils.parseCount(m[1]);
      }

      // Open Issues — #issues-repo-tab-count or parse from tab link
      const issuesEl = document.querySelector('#issues-repo-tab-count');
      if (issuesEl) r.openIssues = Utils.parseCount(issuesEl.textContent);

      // Avatar — img.avatar
      const avatarImg = document.querySelector('img.avatar');
      if (avatarImg) r.avatar = avatarImg.src || '';
      // Fallback: og:image meta
      if (!r.avatar) {
        const ogImg = document.querySelector('meta[property="og:image"]');
        if (ogImg) r.ogImage = ogImg.getAttribute('content') || '';
      }

      // Latest commit date
      const latestCommit = document.querySelector('relative-time[datetime]');
      if (latestCommit) r.lastCommitDate = latestCommit.getAttribute('datetime') || '';

      // Latest release (DOM 兜底: API 限流时从页面右栏 About 区块取)
      // GitHub 右栏 About 区块的 Releases 链接通常带 [data-hovercard-type="release"] 或 href 包含 /releases/tag/
      const releaseLink = document.querySelector('a[data-hovercard-type="release"]') || document.querySelector('a[href*="/releases/tag/"]');
      if (releaseLink) {
        const href = releaseLink.getAttribute('href') || '';
        const m = href.match(/\/releases\/tag\/(.+)$/);
        r.latestReleaseTag = m ? decodeURIComponent(m[1]) : Utils.clean(releaseLink.textContent);
        // 找同区块内的 relative-time 取发布日期
        const releaseContainer = releaseLink.closest('.BorderGrid-row, .release-entry, [data-test-selector="release-container"]') || releaseLink.parentElement;
        const releaseTime = releaseContainer ? releaseContainer.querySelector('relative-time[datetime]') : null;
        if (releaseTime) r.latestReleaseDate = releaseTime.getAttribute('datetime') || '';
      }

      // README — article.markdown-body or #readme article
      const readmeEl = document.querySelector('article.markdown-body') || document.querySelector('#readme article');
      if (readmeEl) {
        const readmeText = Utils.clean(readmeEl.textContent || '');
        r.readmeSummary = readmeText.length > 500 ? readmeText.slice(0, 497) + '...' : readmeText;
      }

      // Repo name — [itemprop="name"] a
      const nameEl = document.querySelector('[itemprop="name"] a, [itemprop="name"] strong');
      if (nameEl) r.repoName = Utils.clean(nameEl.textContent);

      // Owner — from URL path
      const pathParts = location.pathname.split('/').filter(Boolean);
      if (pathParts.length >= 2) {
        r.ownerFromPath = pathParts[0];
        r.repoFromPath = pathParts[1];
      }

      // Languages — a[data-ga-click*="language stats"]
      const langEls = document.querySelectorAll('a[data-ga-click*="language stats"]');
      if (langEls.length > 0) {
        r.languages = [...langEls].map(el => {
          const nameEl = el.querySelector('.color-fg-default.text-bold');
          const name = nameEl ? Utils.clean(nameEl.textContent) : '';
          const spans = el.querySelectorAll('span');
          const pct = spans.length > 1 ? Utils.clean(spans[1].textContent) : '';
          const svg = el.querySelector('svg');
          const color = svg ? svg.style.color : '';
          return { name, pct, color };
        }).filter(l => l.name);
      }

      // Issues — parse from navigation tab "Issues 37" or "Issues 37 (37)"
      const navLinks = document.querySelectorAll('a[href$="/issues"], a[href*="/issues"]');
      for (const link of navLinks) {
        if (link.closest('.UnderlineNav-body, [role="navigation"], nav, .AppHeader-globalBar-start')) {
          const text = link.textContent || '';
          const match = text.match(/Issues\s*([\d,.]+[kmb]?)/i) || text.match(/\(([\d,.]+[kmb]?)\)/);
          if (match) {
            r.openIssues = Utils.parseCount(match[1]);
            break;
          }
        }
      }

      return r;
    },

    getName() { return this._d?.name || '—'; },
    getOwner() { return this._d?.owner || '—'; },
    getDescription() { return this._d?.description || ''; },
    getStars() { return this._d?.stars ?? 0; },
    getForks() { return this._d?.forks ?? 0; },
    getWatchers() { return this._d?.watchers ?? 0; },
    getOpenIssues() { return this._d?.openIssues ?? 0; },
    getLanguage() { return this._d?.language || '—'; },
    getTopics() { return this._d?.topics || []; },
    getLicense() { return this._d?.license || ''; },
    getDefaultBranch() { return this._d?.defaultBranch || 'main'; },
    getCreatedAt() { return this._d?.createdAt || ''; },
    getUpdatedAt() { return this._d?.updatedAt || ''; },
    getPushedAt() { return this._d?.pushedAt || ''; },
    getSize() { return this._d?.size || ''; },
    getIsArchived() { return this._d?.isArchived || false; },
    getIsFork() { return this._d?.isFork || false; },
    getHomepage() { return this._d?.homepage || ''; },
    getContributors() { return this._d?.contributors || ''; },
    getPageUrl() { return this._d?.pageUrl || location.href.split('?')[0]; },
    getOwnerAvatar() { return this._d?.ownerAvatar || ''; },

    async run() {
      const repoPath = this._getRepoPath();
      const [apiData, langData, contribCount, releaseData] = await Promise.all([
        this._fetchRepoApi(),
        this._fetchLanguages(),
        this._fetchContributors(),
        this._fetchLatestRelease()
      ]);
      const domData = this._extractFromDom();

      this._apiData = apiData;
      this._langData = langData;

      const apiOk = apiData && typeof apiData === 'object' && apiData.name;
      console.log('[GitHubExtractor] API:', apiOk ? 'OK' : 'MISS/INVALID');
      console.log('[GitHubExtractor] Languages:', langData ? Object.keys(langData).length + ' langs (API)' : (domData.languages ? domData.languages.length + ' langs (DOM)' : 'MISS'));
      console.log('[GitHubExtractor] Contributors:', contribCount);
      console.log('[GitHubExtractor] DOM desc:', !!domData.description, '| stars:', domData.stars, '| forks:', domData.forks, '| watchers:', domData.watchers, '| issues:', domData.openIssues, '| avatar:', !!domData.avatar, '| readme:', !!domData.readmeSummary, '| langs:', domData.languages?.length || 0);

      const d = {};

      // Name: API > DOM > URL path
      d.name = apiData?.name
        || domData.repoName
        || domData.repoFromPath
        || repoPath.split('/')[1]
        || '未识别仓库';

      // Owner: API > DOM path
      d.owner = apiData?.owner?.login
        || domData.ownerFromPath
        || repoPath.split('/')[0]
        || '未识别';

      // Avatar: API > DOM img.avatar > og:image
      d.ownerAvatar = apiData?.owner?.avatar_url
        || domData.avatar
        || domData.ogImage
        || '';

      d.ownerType = apiData?.owner?.type || 'User';

      // Description: API > DOM .f4
      d.description = apiData?.description || domData.description || '';

      // Homepage: API only
      d.homepage = apiData?.homepage || '';

      // Stars: API primary numbers → DOM fallback
      // Prefer DOM only when API definitely failed for this field.
      if (apiOk && typeof apiData.stargazers_count === 'number') {
        d.stars = apiData.stargazers_count;
      } else if (domData.stars) {
        d.stars = domData.stars;
      } else {
        d.stars = 0;
      }

      // Forks: API primary numbers → DOM fallback
      if (apiOk && typeof apiData.forks_count === 'number') {
        d.forks = apiData.forks_count;
      } else if (domData.forks) {
        d.forks = domData.forks;
      } else {
        d.forks = 0;
      }

      // Watchers: API subscribers > API watchers > DOM
      if (apiOk && typeof apiData.subscribers_count === 'number') {
        d.watchers = apiData.subscribers_count;
      } else if (apiOk && typeof apiData.watchers_count === 'number') {
        d.watchers = apiData.watchers_count;
      } else if (domData.watchers) {
        d.watchers = domData.watchers;
      } else {
        d.watchers = 0;
      }

      // Open Issues: API > DOM tab
      d.openIssues = apiOk && typeof apiData.open_issues_count === 'number'
        ? apiData.open_issues_count
        : (domData.openIssues || 0);

      d.language = translateLang(apiData?.language) || apiData?.language || '';
      d.languages = {};
      if (langData && typeof langData === 'object') {
        const total = Object.values(langData).reduce((a, b) => a + b, 0);
        if (total > 0) {
          for (const [lang, bytes] of Object.entries(langData)) {
            const pct = (bytes / total * 100);
            if (pct >= 1) d.languages[translateLang(lang) || lang] = pct.toFixed(1);
          }
        }
      } else if (domData.languages && domData.languages.length > 0) {
        // DOM fallback: array of {name, pct, color}
        for (const lang of domData.languages) {
          const translatedName = translateLang(lang.name) || lang.name;
          const pctMatch = lang.pct.match(/([\d.]+)/);
          if (pctMatch) {
            d.languages[translatedName] = pctMatch[1];
          }
        }
      }

      d.topics = (apiData?.topics && apiData.topics.length > 0) ? apiData.topics : (domData.topics || []);
      d.license = apiData?.license?.spdx_id && apiData.license.spdx_id !== 'NOASSERTION' ? apiData.license.spdx_id : (apiData?.license?.name || '');

      d.defaultBranch = apiData?.default_branch || 'main';
      d.size = apiData?.size ? `${apiData.size} KB` : '';

      d.createdAt = Utils.formatDate(apiData?.created_at);
      d.updatedAt = Utils.formatDate(apiData?.updated_at);
      d.pushedAt = Utils.formatDate(apiData?.pushed_at);
      d.lastCommitDate = domData.lastCommitDate ? Utils.formatDate(domData.lastCommitDate) : d.pushedAt;

      d.isArchived = apiData?.archived === true;
      d.isFork = apiData?.fork === true;
      d.parentRepo = apiData?.parent?.full_name || '';

      d.contributors = contribCount != null ? String(contribCount) : '';
      d.readmeSummary = domData.readmeSummary || '';

      d.pageUrl = apiData?.html_url || `https://github.com/${repoPath}`;
      d.cloneUrl = apiData?.clone_url || `https://github.com/${repoPath}.git`;
      d.sshUrl = apiData?.ssh_url || `git@github.com:${repoPath}.git`;

      // Latest release: API 三级降级（releases/latest → 列表 → tags），仍失败则 DOM 兜底
      if (releaseData && releaseData.tag_name) {
        d.latestReleaseTag = releaseData.tag_name || '';
        d.latestReleaseDate = Utils.formatDate(releaseData.published_at || releaseData.created_at);
        d.latestReleaseName = releaseData.name || '';
      } else if (domData.latestReleaseTag) {
        d.latestReleaseTag = domData.latestReleaseTag;
        d.latestReleaseDate = Utils.formatDate(domData.latestReleaseDate);
        d.latestReleaseName = domData.latestReleaseTag;
      }

      console.log('[GitHubExtractor] API:', apiData ? 'OK' : 'MISS');
      console.log('[GitHubExtractor] Languages:', langData ? Object.keys(langData).length + ' langs' : 'MISS');
      console.log('[GitHubExtractor] Contributors:', contribCount);
      console.log('[GitHubExtractor] DOM topics:', domData.topics?.length || 0);

      this._d = d;
      return d;
    },

    toOutputText(d) {
      const parts = [];
      const core = [
        `仓库名称：${d.name}`,
        `所有者：${d.owner}${d.ownerType === 'Organization' ? ' (组织)' : ''}`,
        d.description ? `描述：${d.description}` : '',
        `星标：${Utils.formatNumber(d.stars)}`,
        `复刻：${Utils.formatNumber(d.forks)}`,
        `关注者：${Utils.formatNumber(d.watchers)}`,
        `开放议题：${d.openIssues}`,
        d.language ? `主要语言：${d.language}` : '',
        d.license ? `许可证：${d.license}` : '',
        d.size ? `大小：${d.size}` : '',
        d.defaultBranch ? `默认分支：${d.defaultBranch}` : '',
        d.contributors ? `贡献者：${d.contributors} 人` : '',
        d.createdAt ? `创建日期：${d.createdAt}` : '',
        d.pushedAt ? `最近推送：${d.pushedAt}` : '',
        d.latestReleaseTag ? `最新版本：${d.latestReleaseTag}${d.latestReleaseDate ? ` (${d.latestReleaseDate})` : ''}` : '',
        d.homepage ? `主页：${d.homepage}` : '',
        d.isArchived ? '状态：已归档' : '',
        d.isFork ? `状态：复刻自 ${d.parentRepo}` : ''
      ].filter(Boolean);
      parts.push(core.join('\n'));

      if (Object.keys(d.languages).length > 1) {
        const langStr = Object.entries(d.languages)
          .sort((a, b) => parseFloat(b[1]) - parseFloat(a[1]))
          .map(([lang, pct]) => `${lang} ${pct}%`)
          .join('、');
        parts.push(`语言构成：${langStr}`);
      }

      if (d.topics.length > 0) {
        parts.push(`主题标签：${d.topics.join('、')}`);
      }

      if (d.readmeSummary) {
        parts.push(`README 摘要：${d.readmeSummary.slice(0, 200)}${d.readmeSummary.length > 200 ? '...' : ''}`);
      }

      parts.push(`链接：${d.pageUrl}\n克隆：${d.cloneUrl}\nSSH：${d.sshUrl}`);

      return parts.join('\n\n');
    }
  };

  // ══════════════════════════════════════════════
  // Module 5: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = {
    init(hostElement) {
      if (STATE.isDarkMode === null) {
        const stored = GM_getValue(CONFIG.STORAGE_THEME_KEY, null);
        STATE.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.apply(hostElement);
      // 跟随系统深浅色：用户没手动切过时，系统主题一变就同步
      if (!ThemeManager._watching) {
        ThemeManager._watching = true;
        try {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const sync = (e) => {
            if (GM_getValue(CONFIG.STORAGE_THEME_KEY, null) !== null) return;
            STATE.isDarkMode = e.matches;
            ThemeManager.apply(hostElement);
          };
          if (mq.addEventListener) mq.addEventListener('change', sync);
          else if (mq.addListener) mq.addListener(sync);
        } catch (e) {}
      }
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return `
        :host { all: initial; }
        *, *::before, *::after { box-sizing: border-box; }
        .launcher, .panel, button { font-family: ${OMNI_FONT}; -webkit-font-smoothing: antialiased; }
        .svg-icon, .svg-icon * { stroke-linecap: round; stroke-linejoin: round; }
        .panel .svg-icon { stroke-width: 2.3; }
        .launcher svg { stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        button:focus-visible, [tabindex]:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; border-radius: 8px; }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .panel, .launcher { background: var(--bg-card); }
        }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }

        :host {
          --bg-panel: rgba(245, 245, 247, 0.94); --bg-card: #FFFFFF; --text-main: #1d1d1f; --text-sub: #86868b;
          --border-inline: rgba(0,0,0,0.06); --bg-btn-icon: rgba(0,0,0,0.04); --bg-btn-icon-hover: rgba(0,0,0,0.08);
          --chip-bg: rgba(0,0,0,0.04); --chip-text: #434344; --shadow-panel: 0 24px 64px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05);
          --gh-dark: #24292f; --gh-blue: #0969da; --gh-blue-hover: #0550ae; --gh-green: #1a7f37; --gh-green-bg: rgba(26, 127, 55, 0.12);
          --gh-orange: #bf8700; --gh-orange-bg: rgba(191, 135, 0, 0.12);
          --gh-purple: #8250df; --gh-purple-bg: rgba(130, 80, 223, 0.12);
          --gh-red: #cf222e; --gh-red-bg: rgba(207, 34, 46, 0.12);
        }
        :host(.dark) {
          --bg-panel: rgba(13, 17, 23, 0.94); --bg-card: #161b22; --text-main: #e6edf3; --text-sub: #8b949e;
          --border-inline: rgba(255,255,255,0.08); --bg-btn-icon: rgba(255,255,255,0.08); --bg-btn-icon-hover: rgba(255,255,255,0.15);
          --chip-bg: rgba(255,255,255,0.1); --chip-text: #e6edf3; --shadow-panel: 0 24px 64px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08);
          --gh-dark: #f0f6fc; --gh-blue: #58a6ff; --gh-blue-hover: #79c0ff; --gh-green: #3fb950; --gh-green-bg: rgba(63, 185, 80, 0.15);
          --gh-orange: #d29922; --gh-orange-bg: rgba(210, 153, 34, 0.15);
          --gh-purple: #bc8cff; --gh-purple-bg: rgba(188, 140, 255, 0.15);
          --gh-red: #f85149; --gh-red-bg: rgba(248, 81, 73, 0.15);
        }

        .launcher {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483646; width: 56px; height: 56px; border: 0; border-radius: 50%;
          display: grid; place-items: center; cursor: pointer; color: #fff; background: linear-gradient(135deg, #24292f, #57606a);
          box-shadow: 0 6px 20px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.12);
          transition: transform .25s cubic-bezier(0.16, 1, 0.3, 1), background-color .25s ease;
        }
        .launcher:hover { transform: scale(1.06); background: linear-gradient(135deg, #57606a, #8b949e); }
        .launcher:active { transform: scale(0.94); }
        .launcher svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .launcher[hidden] { display: none; }

        .panel {
          position: fixed; right: 28px; bottom: 40px; z-index: 2147483647; width: min(380px, calc(100vw - 32px)); height: min(640px, calc(100vh - 32px));
          display: flex; flex-direction: column; overflow: hidden; color: var(--text-main); background: var(--bg-panel); backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%); border-radius: 20px; box-shadow: var(--shadow-panel);
          animation: reveal .4s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .panel[hidden] { display: none; }
        @keyframes reveal { from { opacity: 0; transform: translateY(16px) scale(.95); } to { opacity: 1; transform: none; } }

        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; cursor: default; user-select: none; border-bottom: 1px solid var(--border-inline); flex-shrink: 0; }
        .eyebrow { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: var(--text-sub); text-transform: uppercase; letter-spacing: 0.5px; }
        .tools { display: flex; gap: 6px; }

        .icon-button {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer;
          color: var(--text-main); background: var(--bg-btn-icon); transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .icon-button:hover { background: var(--bg-btn-icon-hover); transform: scale(1.05); }
        .icon-button:active { transform: scale(0.92); }
        .icon-button svg { width: 12px; height: 12px; }

        .scroll { padding: 0 18px 16px; overflow-y: auto; overflow-x: hidden; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.12) transparent; }
        .scroll::-webkit-scrollbar { width: 5px; }
        .scroll::-webkit-scrollbar-track { background: transparent; }
        .scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }
        .scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
        :host(.dark) .scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }

        .identity { display: grid; grid-template-columns: 56px 1fr; gap: 12px; align-items: center; padding: 14px 0 10px; }
        .app-icon { width: 56px; height: 56px; object-fit: cover; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

        h1 { margin: 0 0 2px; font-size: 16px; font-weight: 700; line-height: 1.3; padding-right: 28px; letter-spacing: -0.2px; }
        .owner { margin: 0; font-size: 12px; color: var(--gh-blue); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }
        .id-chip { display: inline-flex; margin-top: 4px; padding: 2px 6px; background: var(--chip-bg); border-radius: 4px; color: var(--chip-text); font-size: 10px; font-weight: 500; font-family: ${OMNI_FONT_MONO}; }
        .topic-tag { display: inline-flex; padding: 2px 7px; background: var(--gh-blue); color: #fff; border-radius: 12px; font-size: 9px; font-weight: 500; margin-top: 4px; margin-right: 3px; }
        .badge-archived { display: inline-flex; padding: 2px 8px; background: var(--gh-orange); color: #fff; border-radius: 12px; font-size: 9px; font-weight: 600; margin-top: 4px; margin-left: 4px; }
        .badge-fork { display: inline-flex; padding: 2px 8px; background: var(--gh-purple); color: #fff; border-radius: 12px; font-size: 9px; font-weight: 600; margin-top: 4px; margin-left: 4px; }

        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
        /* 奇数个模块时让最后一项跨列，视觉对称（避免右侧空白） */
        .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }
        /* 「最近活动 + Releases」固定并排一对，Releases 无数据时显示占位 */
        .metric-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; grid-column: 1 / -1; }
        .metric-pair > .metric:only-child { grid-column: 1 / -1; }

        .metric {
          padding: 10px 12px; background: var(--bg-card); border-radius: 14px; border: 0.5px solid var(--border-inline);
          display: flex; flex-direction: column; justify-content: flex-start; position: relative; min-height: 72px;
          transition: box-shadow .2s ease;
        }
        .metric label { display: block; margin-bottom: 4px; color: var(--text-sub); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2px; }
        .metric .content-span { display: block; color: var(--text-main); font-size: 13px; font-weight: 700; line-height: 1.3; padding-right: 24px; word-break: break-word; }
        .metric .sub-span { display: block; color: var(--text-sub); font-size: 11px; font-weight: 400; margin-top: 2px; }

        .metric.full-width {
          grid-column: span 2; display: grid; grid-template-columns: 1fr 32px; align-items: center;
          min-height: auto; padding: 10px 12px; gap: 8px; position: relative;
        }

        .lang-bar { display: flex; height: 8px; border-radius: 4px; overflow: hidden; margin-top: 6px; grid-column: span 2; }
        .lang-bar-seg { height: 100%; }
        .lang-legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; grid-column: span 2; }
        .lang-legend-item { display: flex; align-items: center; gap: 4px; font-size: 10px; color: var(--text-sub); }
        .lang-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

        .apple-action-btn {
          position: absolute; right: 8px; top: 8px; width: 22px; height: 22px;
          display: grid; place-items: center; border: 0; border-radius: 6px; cursor: pointer;
          color: var(--text-sub); background: var(--bg-panel); transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .apple-action-btn:hover { background: var(--bg-btn-icon-hover); color: var(--gh-blue); }
        .apple-action-btn:active { transform: scale(0.90); }
        .apple-action-btn svg { width: 11px; height: 11px; transition: transform 0.2s; display: block; }

        .mini-copy-btn {
          width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 6px;
          cursor: pointer; color: var(--gh-blue); background: var(--bg-panel); margin-left: auto;
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .mini-copy-btn:hover { background: var(--bg-btn-icon-hover); }
        .mini-copy-btn:active { transform: scale(0.90); }
        .mini-copy-btn svg { width: 12px; height: 12px; display: block; }

        .qr-popup {
          position: absolute; right: 18px; bottom: 78px; z-index: 140; max-width: calc(100% - 36px);
          background: #fff; padding: 10px 10px 8px; border-radius: 14px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.16), 0 0 0 0.5px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(8px) scale(0.92); pointer-events: none;
          transition: opacity .22s cubic-bezier(0.16, 1, 0.3, 1), transform .22s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex; flex-direction: column; align-items: center; gap: 4px;
        }
        .qr-popup-tip { font-size: 9px; color: #86868b; font-weight: 500; margin-top: 4px; }
        .qr-canvas-holder { width: 110px; height: 110px; display: flex; justify-content: center; align-items: center; background: #fff; }
        .qr-canvas-holder canvas { max-width: 100%; max-height: 100%; }
        .qr-layer { position: absolute; inset: 0; pointer-events: none; z-index: 140; }
        .qr-popup.qr-active { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

        .apple-action-btn .svg-check, .mini-copy-btn .svg-check { display: none !important; }
        .apple-action-btn.success, .mini-copy-btn.success {
          color: var(--gh-green) !important; background: var(--gh-green-bg) !important; transform: scale(1.04);
        }
        .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy { display: none !important; }
        .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check { display: block !important; }

        .desc-card { grid-column: span 2; }
        .desc-text { margin: 4px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--text-sub); max-height: 132px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; padding-right: 4px; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.08) transparent; }
        .desc-text::-webkit-scrollbar { width: 3px; }
        .desc-text::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
        :host(.dark) .desc-text::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); }

        .section { margin-top: 14px; }
        .section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
        h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text-sub); }

        .footer { display: flex; gap: 8px; padding: 12px 18px 16px; border-top: 1px solid var(--border-inline); background: var(--bg-panel); flex-shrink: 0; }
        .copy-button {
          flex: 1; min-height: 40px; border: 0; border-radius: 10px; display: flex; justify-content: center; align-items: center; gap: 6px;
          cursor: pointer; color: #fff; background: var(--gh-blue); font-size: 13px; font-weight: 600;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.15);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .copy-button:hover { background: var(--gh-blue-hover); }
        .copy-button:active { transform: scale(0.96); }
        .copy-button.success { background: var(--gh-green) !important; }
        .copy-button svg { width: 14px; height: 14px; }

        .footer-action-btn {
          width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer;
          color: var(--gh-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .footer-action-btn:hover { background: var(--bg-btn-icon-hover); }
        .footer-action-btn:active { transform: scale(0.92); }
        .footer-action-btn svg { width: 16px; height: 16px; display: block; }

        .sharecard-btn {
          min-width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 4px;
          cursor: pointer; color: var(--gh-blue); background: var(--bg-card); border: 1px solid var(--border-inline);
          transition: all .25s cubic-bezier(0.16, 1, 0.3, 1); font-size: 11px; font-weight: 500; padding: 0 10px;
        }
        .sharecard-btn:hover { background: var(--bg-btn-icon-hover); }
        .sharecard-btn:active { transform: scale(0.92); }
        .sharecard-btn svg { width: 14px; height: 14px; display: block; }
        .sharecard-btn.success { color: var(--gh-green) !important; background: var(--gh-green-bg) !important; }

        :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
        :host(.dark) .footer-action-btn .icon-moon { display: none; }

        @media (max-width: 520px) { .panel { right: 16px; bottom: 16px; } .launcher { right: 16px; bottom: 16px; } }
      `;
    },

    build(data) {
      const hasDesc = data.description && data.description.length > 0;
      const hasTopics = data.topics && data.topics.length > 0;
      const hasLangs = Object.keys(data.languages).length > 0;
      const hasLicense = !!data.license;
      const hasHomepage = !!data.homepage;
      const hasContrib = !!data.contributors;
      const hasReadme = data.readmeSummary && data.readmeSummary.length > 20;

      const topicTagsHtml = hasTopics
        ? data.topics.slice(0, 4).map(t => `<span class="topic-tag">${Utils.escapeHtml(t)}</span>`).join('')
        : '';

      const langColors = ['#f1e05a', '#3178c6', '#3572A5', '#b07219', '#178600', '#c6538c', '#e34c26', '#563d7c', '#dea584', '#00ADD8', '#dea584', '#89e051'];
      const langBarHtml = hasLangs
        ? Object.entries(data.languages).sort((a, b) => parseFloat(b[1]) - parseFloat(a[1])).slice(0, 6)
            .map(([, pct], i) => `<div class="lang-bar-seg" style="width:${pct}%;background:${langColors[i % langColors.length]}"></div>`).join('')
        : '';
      const langLegendHtml = hasLangs
        ? Object.entries(data.languages).sort((a, b) => parseFloat(b[1]) - parseFloat(a[1])).slice(0, 6)
            .map(([lang, pct], i) => `<span class="lang-legend-item"><span class="lang-dot" style="background:${langColors[i % langColors.length]}"></span>${Utils.escapeHtml(lang)} ${pct}%</span>`).join('')
        : '';

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" hidden>${Utils.getIcon('github')}</button>
        <aside class="panel">
          <div class="topbar">
            <div class="eyebrow">${Utils.getIcon('github')} GitHub Repo Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.ownerAvatar ? `<img class="app-icon" src="${Utils.escapeHtml(data.ownerAvatar)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#24292f,#57606a);color:#fff;font-size:22px;font-weight:700;border-radius:50%;width:56px;height:56px;">${Utils.escapeHtml(data.owner.slice(0, 1).toUpperCase())}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(data.owner)}/${Utils.escapeHtml(data.name)}</h1>
                <p class="owner">${Utils.escapeHtml(data.ownerType === 'Organization' ? '组织' : '用户')} ${Utils.escapeHtml(data.owner)}</p>
                ${data.isArchived ? '<span class="badge-archived">已归档</span>' : ''}
                ${data.isFork ? `<span class="badge-fork">复刻自 ${Utils.escapeHtml(data.parentRepo || '')}</span>` : ''}
                <button class="apple-action-btn name-copy-btn" type="button" title="复制仓库名">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
            ${hasTopics ? `<div style="margin-bottom:6px;">${topicTagsHtml}</div>` : ''}
            <div class="metrics">

              <div class="metric">
                <label>星标 Stars</label>
                <span class="content-span" style="color:var(--gh-orange);">${Utils.formatNumber(data.stars)}</span>
                <button class="apple-action-btn stars-copy-btn" type="button" title="复制星标数">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>复刻 Forks</label>
                <span class="content-span">${Utils.formatNumber(data.forks)}</span>
                <button class="apple-action-btn forks-copy-btn" type="button" title="复制复刻数">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>关注 Watching</label>
                <span class="content-span">${Utils.formatNumber(data.watchers)}</span>
                <button class="apple-action-btn watchers-copy-btn" type="button" title="复制关注数">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              <div class="metric">
                <label>开放议题 Issues</label>
                <span class="content-span" style="color:var(--gh-green);">${data.openIssues}</span>
                <button class="apple-action-btn issues-copy-btn" type="button" title="复制议题数">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>

              ${hasLicense ? `
              <div class="metric">
                <label>许可证 License</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.license)}</span>
                <button class="apple-action-btn license-copy-btn" type="button" title="复制许可证">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${hasContrib ? `
              <div class="metric">
                <label>贡献者</label>
                <span class="content-span">${Utils.escapeHtml(data.contributors)} 人</span>
                <button class="apple-action-btn contrib-copy-btn" type="button" title="复制贡献者数">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${data.size ? `
              <div class="metric">
                <label>仓库大小</label>
                <span class="content-span" style="font-size:12px;">${Utils.escapeHtml(data.size)}</span>
                <button class="apple-action-btn size-copy-btn" type="button" title="复制大小">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              ${data.createdAt ? `
              <div class="metric">
                <label>创建日期</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.createdAt)}</span>
                <button class="apple-action-btn created-copy-btn" type="button" title="复制创建日期">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              <div class="metric-pair">
              ${data.lastCommitDate ? `
              <div class="metric">
                <label>最近活动</label>
                <span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.lastCommitDate)}</span>
                <button class="apple-action-btn pushed-copy-btn" type="button" title="复制最近活动">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

              <div class="metric">
                <label>Releases</label>
                ${data.latestReleaseTag
                  ? `<span class="content-span" style="font-size:11px;">${Utils.escapeHtml(data.latestReleaseTag)}</span>${data.latestReleaseDate ? `<span class="sub-span">${Utils.escapeHtml(data.latestReleaseDate)}</span>` : ''}`
                  : '<span class="content-span" style="font-size:11px;color:var(--text-sub);">暂无发布</span>'}
                <button class="apple-action-btn release-copy-btn" type="button" title="复制Release信息">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
              </div>

              ${hasHomepage ? `
              <div class="metric full-width" style="grid-template-columns:1fr;align-items:start;">
                <label>主页 Homepage</label>
                <p class="desc-text">${Utils.escapeHtml(data.homepage)}</p>
              </div>` : ''}

              ${hasLangs ? `<div class="lang-bar">${langBarHtml}</div><div class="lang-legend">${langLegendHtml}</div>` : ''}

              ${hasDesc ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>描述 Description</label>
                <p class="desc-text repo-desc-text">${Utils.escapeHtml(data.description)}</p>
              </div>` : ''}

              ${hasReadme ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>README 摘要</label>
                <p class="desc-text readme-text">${Utils.escapeHtml(data.readmeSummary)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>链接 (点击扫码)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.pageUrl)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">手机相机扫码</span>
                </div>
                <button class="mini-copy-btn" type="button">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>
            </div>
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>复制信息</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="复制分享图片到剪贴板">${Utils.getIcon('image')}<span>复制图片</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="导出分享图片">${Utils.getIcon('download')}<span>导出</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="切换深浅主题"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module 7: ShareCard
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      const base = await this._render(data);
      return omniAppendNoteCard(base, STATE.customNote);
    },

    async _render(data) {
      const W = 750, F = OMNI_FONT;

      const wrapText = (ctx, text, maxW) => omniWrapText(ctx, text, maxW);

      const rr = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      };

      const drawSpaced = (ctx, text, cx, cy, spacing) => {
        const chars = [...text];
        const widths = chars.map(c => ctx.measureText(c).width);
        const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
        let x = cx - totalW / 2;
        chars.forEach((c, i) => { ctx.fillText(c, x, cy); x += widths[i] + spacing; });
      };

      const loadIcon = (url) => new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
          GM_xmlhttpRequest({
            method: 'GET', url, responseType: 'blob',
            onload: (resp) => {
              if (resp.status !== 200 || !resp.response) return resolve(null);
              const u = URL.createObjectURL(resp.response);
              const i2 = new Image();
              i2.onload = () => { URL.revokeObjectURL(u); resolve(i2); };
              i2.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
              i2.src = u;
            },
            onerror: () => resolve(null)
          });
        };
        img.src = url;
      });

      const genQR = (url) => new Promise((resolve) => {
        if (typeof QRCode === 'undefined' || !url) return resolve(null);
        try {
          const h = document.createElement('div');
          new QRCode(h, { text: url, width: 200, height: 200, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M });
          setTimeout(() => {
            const c = h.querySelector('canvas');
            if (c) return resolve(c);
            const im = h.querySelector('img');
            if (im) { const nc = document.createElement('canvas'); nc.width = nc.height = 200; const x = nc.getContext('2d'); const ni = new Image(); ni.onload = () => { x.drawImage(ni, 0, 0, 200, 200); resolve(nc); }; ni.onerror = () => resolve(null); ni.src = im.src; }
            else resolve(null);
          }, 600);
        } catch { resolve(null); }
      });

      const iconImg = await loadIcon(data.ownerAvatar);
      const qrCvs = await genQR(data.pageUrl);

      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      const pad = 44, gap = 12, cardR = 28;
      let y = 0;

      const hasDesc = !!data.description;
      const hasReadme = data.readmeSummary && data.readmeSummary.length > 20;
      const hasLangs = Object.keys(data.languages).length > 0;
      const hasTopics = data.topics && data.topics.length > 0;
      const hasHomepage = !!data.homepage;

      const tmpC = document.createElement('canvas').getContext('2d');
      let estH = 44 + 110 + 28 + 1 + 20;
      const fixedRows = 2; // Stars+Forks, Watching+Issues
      const condCardCount = (data.license ? 1 : 0) + (data.contributors ? 1 : 0) + (data.size ? 1 : 0) + (data.createdAt ? 1 : 0) + (data.lastCommitDate ? 1 : 0) + (data.latestReleaseTag ? 1 : 0);
      const condRows = Math.ceil(condCardCount / 2);
      const totalRows = fixedRows + condRows;
      estH += 86 * totalRows + gap * Math.max(totalRows - 1, 0) + 28;
      if (hasLangs) estH += 40 + 30;
      if (hasTopics) estH += 40;
      if (hasHomepage) estH += 44;
      if (hasDesc) {
        tmpC.font = `14px ${F}`;
        const dLines = wrapText(tmpC, data.description, W - pad * 2);
        estH += 24 + Math.min(dLines.length, 4) * 22 + (dLines.length > 4 ? 22 : 0) + 28;
      }
      if (hasReadme) {
        tmpC.font = `13px ${F}`;
        const rLines = wrapText(tmpC, data.readmeSummary, W - pad * 2);
        estH += 24 + Math.min(rLines.length, 4) * 20 + (rLines.length > 4 ? 20 : 0) + 28;
      }
      estH += 40 + 140 + 30 + 140 + 50;
      cvs.width = W; cvs.height = estH;

      const C = {
        bg: '#F5F5F7', card: '#FFFFFF', main: '#1d1d1f', sub: '#86868b',
        border: 'rgba(0,0,0,0.06)', chip: '#E8E8ED', chipText: '#6e6e73',
        desc: '#3a3a3c', blue: '#0969da', green: '#1a7f37',
        orange: '#bf8700', purple: '#8250df',
        gradientStart: '#24292f', gradientEnd: '#57606a'
      };

      ctx.fillStyle = C.bg;
      rr(ctx, 0, 0, W, estH, cardR); ctx.fill();
      ctx.save(); rr(ctx, 0, 0, W, estH, cardR); ctx.clip();

      y = 44;

      const iconS = 110, iconR = 55, iconX = pad;
      if (iconImg) {
        ctx.save();
        ctx.beginPath(); ctx.arc(iconX + iconS / 2, y + iconS / 2, iconS / 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(iconImg, iconX, y, iconS, iconS); ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(iconX, y, iconX + iconS, y + iconS);
        grad.addColorStop(0, C.gradientStart); grad.addColorStop(1, C.gradientEnd);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(iconX + iconS / 2, y + iconS / 2, iconS / 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold 44px ${F}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(omniFirstChar(data.owner).toUpperCase(), iconX + iconS / 2, y + iconS / 2);
        ctx.textAlign = 'left';
      }
      const tx = pad + iconS + 20;
      const maxTextW = W - tx - pad;

      ctx.fillStyle = C.sub; ctx.font = `500 15px ${F}`; ctx.textBaseline = 'top';
      const ownerTxt = data.owner;
      ctx.fillText(ownerTxt.length > 24 ? ownerTxt.slice(0, 22) + '\u2026' : ownerTxt, tx, y + 18);
      const ownerBottom = y + 38;

      ctx.fillStyle = C.main; ctx.font = `bold 26px ${F}`;
      const repoTxt = data.name;
      if (ctx.measureText(repoTxt).width <= maxTextW) {
        ctx.fillText(repoTxt, tx, ownerBottom);
      } else {
        ctx.font = `bold 20px ${F}`;
        const r = repoTxt.length > 30 ? repoTxt.slice(0, 28) + '\u2026' : repoTxt;
        ctx.fillText(r, tx, ownerBottom);
      }
      const repoBottom = ownerBottom + 34;

      if (data.isArchived || data.isFork) {
        ctx.font = `bold 10px ${F}`;
        let badgeX = tx;
        if (data.isArchived) {
          const bw = ctx.measureText('已归档').width + 16;
          ctx.fillStyle = C.orange; rr(ctx, badgeX, repoBottom, bw, 22, 11); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText('已归档', badgeX + 8, repoBottom + 11);
          ctx.textBaseline = 'top';
          badgeX += bw + 6;
        }
        if (data.isFork) {
          const ft = '复刻';
          const bw = ctx.measureText(ft).width + 16;
          ctx.fillStyle = C.purple; rr(ctx, badgeX, repoBottom, bw, 22, 11); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText(ft, badgeX + 8, repoBottom + 11);
          ctx.textBaseline = 'top';
        }
      }
      y += iconS + 28;

      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
      y += 20;

      const drawCard = (cx, cy, cw, ch, label, value, valueColor) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, cw, ch, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(label, cx + 16, cy + 14);
        ctx.fillStyle = valueColor || C.main; ctx.font = `bold ${valueColor ? '15' : '18'}px ${F}`;
        const vTxt = String(value);
        ctx.fillText(vTxt.length > 20 ? vTxt.slice(0, 19) + '\u2026' : vTxt, cx + 16, cy + (valueColor ? 38 : 36));
      };

      const cardW = (W - pad * 2 - gap) / 2, cardH = 86;

      drawCard(pad, y, cardW, cardH, '\u661F\u6807 Stars', Utils.formatNumber(data.stars), C.orange);
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u590D\u523B Forks', Utils.formatNumber(data.forks));
      y += cardH + gap;

      drawCard(pad, y, cardW, cardH, '\u5173\u6CE8 Watching', Utils.formatNumber(data.watchers));
      drawCard(pad + cardW + gap, y, cardW, cardH, '\u5F00\u653E\u8BAE\u9898 Issues', String(data.openIssues), C.green);
      y += cardH + gap;

      // Conditional cards matching panel: 许可证 → 贡献者 → 仓库大小 → 创建日期 → 最近活动 → Releases
      // 前部条件卡片：许可证 → 贡献者 → 仓库大小 → 创建日期
      const condCards = [];
      if (data.license) condCards.push({ label: '\u8BB8\u53EF\u8BC1 License', val: data.license });
      if (data.contributors) condCards.push({ label: '\u8D21\u732E\u8005', val: data.contributors + ' \u4EBA' });
      if (data.size) condCards.push({ label: '\u4ED3\u5E93\u5927\u5C0F', val: data.size });
      if (data.createdAt) condCards.push({ label: '\u521B\u5EFA\u65E5\u671F', val: data.createdAt });
      // 尾部固定对：最近活动 | Releases（始终并排，Releases 无数据占位）
      const tailCards = [];
      if (data.lastCommitDate) tailCards.push({ label: '\u6700\u8FD1\u6D3B\u52A8', val: data.lastCommitDate });
      tailCards.push({ label: 'Releases', val: data.latestReleaseTag || '\u6682\u65E0\u53D1\u5E03', sub: data.latestReleaseDate || '' });
      const drawCondCard = (c, cx, cy, w) => {
        const valTxt = c.val.length > 20 ? c.val.slice(0, 19) + '\u2026' : c.val;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.04)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
        ctx.fillStyle = C.card; rr(ctx, cx, cy, w, cardH, 14); ctx.fill(); ctx.restore();
        ctx.fillStyle = C.sub; ctx.font = `600 11px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText(c.label, cx + 16, cy + 14);
        ctx.fillStyle = C.main; ctx.font = `bold 18px ${F}`;
        ctx.fillText(valTxt, cx + 16, cy + 36);
        if (c.sub) {
          ctx.fillStyle = C.sub; ctx.font = `12px ${F}`;
          ctx.fillText(c.sub, cx + 16, cy + 62);
        }
      };
      for (let ci = 0; ci < condCards.length; ci++) {
        const c = condCards[ci];
        drawCondCard(c, (ci % 2 === 0) ? pad : pad + cardW + gap, y + Math.floor(ci / 2) * (cardH + gap), cardW);
      }
      // 尾部固定对独占一行并排；仅剩 1 项时跨列居中
      if (condCards.length + tailCards.length > 0) {
        const tailRowY = y + Math.ceil(condCards.length / 2) * (cardH + gap);
        const tailW = (tailCards.length === 1) ? (cardW * 2 + gap) : cardW;
        for (let ti = 0; ti < tailCards.length; ti++) {
          drawCondCard(tailCards[ti], pad + ti * (cardW + gap), tailRowY, tailW);
        }
        y += (Math.ceil(condCards.length / 2) + 1) * (cardH + gap);
      }

      if (hasLangs) {
        const langColors = ['#f1e05a', '#3178c6', '#3572A5', '#b07219', '#178600', '#c6538c'];
        const sorted = Object.entries(data.languages).sort((a, b) => parseFloat(b[1]) - parseFloat(a[1])).slice(0, 6);
        const barY = y;
        let barX = pad;
        for (let i = 0; i < sorted.length; i++) {
          const segW = (W - pad * 2) * parseFloat(sorted[i][1]) / 100;
          ctx.fillStyle = langColors[i % langColors.length];
          if (i === 0) { rr(ctx, barX, barY, segW, 10, 5); ctx.fill(); }
          else if (i === sorted.length - 1) { rr(ctx, barX, barY, segW, 10, 5); ctx.fill(); }
          else { ctx.fillRect(barX, barY, segW, 10); }
          barX += segW;
        }
        y += 20;
        ctx.font = `11px ${F}`;
        let legendX = pad;
        for (let i = 0; i < sorted.length; i++) {
          ctx.fillStyle = langColors[i % langColors.length];
          ctx.beginPath(); ctx.arc(legendX + 5, y + 6, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.sub; ctx.textBaseline = 'middle';
          const lt = `${sorted[i][0]} ${sorted[i][1]}%`;
          ctx.fillText(lt, legendX + 14, y + 6);
          legendX += ctx.measureText(lt).width + 28;
          if (legendX > W - pad - 60) break;
        }
        ctx.textBaseline = 'top';
        y += 24;
      }

      if (hasTopics) {
        ctx.font = `bold 11px ${F}`;
        let chipX = pad;
        for (const t of data.topics.slice(0, 5)) {
          const cw = ctx.measureText(t).width + 20;
          if (chipX + cw > W - pad) break;
          ctx.fillStyle = C.blue; rr(ctx, chipX, y, cw, 24, 12); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
          ctx.fillText(t, chipX + 10, y + 12);
          ctx.textBaseline = 'top';
          chipX += cw + 6;
        }
        y += 36;
      }

      if (hasHomepage) {
        ctx.fillStyle = C.sub; ctx.font = `600 12px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('主页', pad, y); y += 20;
        ctx.fillStyle = C.blue; ctx.font = `13px ${F}`;
        const hp = data.homepage.length > 60 ? data.homepage.slice(0, 58) + '\u2026' : data.homepage;
        ctx.fillText(hp, pad, y); y += 24;
      }

      if (hasDesc) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('描述', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `14px ${F}`;
        const descLines = wrapText(ctx, data.description, W - pad * 2);
        const maxLines = 4;
        for (let i = 0; i < Math.min(descLines.length, maxLines); i++) {
          ctx.fillText(descLines[i], pad, y); y += 22;
        }
        if (descLines.length > maxLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('……', pad, y); y += 22; }
        y += 10;
      }

      if (hasReadme) {
        ctx.fillStyle = C.sub; ctx.font = `600 13px ${F}`; ctx.textBaseline = 'top';
        ctx.fillText('README 摘要', pad, y); y += 24;
        ctx.fillStyle = C.desc; ctx.font = `13px ${F}`;
        const rLines = wrapText(ctx, data.readmeSummary, W - pad * 2);
        const maxRLines = 4;
        for (let i = 0; i < Math.min(rLines.length, maxRLines); i++) {
          ctx.fillText(rLines[i], pad, y); y += 20;
        }
        if (rLines.length > maxRLines) { ctx.fillStyle = '#aeaeb2'; ctx.fillText('……', pad, y); y += 20; }
        y += 10;
      }

      y += 30;
      if (qrCvs) {
        const qrS = 140, qrX = (W - qrS) / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, qrX - 12, y - 12, qrS + 24, qrS + 24, 18); ctx.fill();
        ctx.restore();
        ctx.save(); rr(ctx, qrX, y, qrS, qrS, 12); ctx.clip();
        ctx.drawImage(qrCvs, qrX, y, qrS, qrS);
        ctx.restore();
        y += qrS + 28;
      }

      ctx.fillStyle = '#aeaeb2'; ctx.font = `400 13px ${F}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      { const wm = omniWatermark(); if (wm) drawSpaced(ctx, wm, W / 2, y, 2.5); }
      y += 44;

      ctx.restore();
      const finalH = y;
      const out = document.createElement('canvas');
      out.width = W; out.height = finalH;
      const octx = out.getContext('2d');
      octx.fillStyle = C.bg; rr(octx, 0, 0, W, finalH, cardR); octx.fill();
      octx.save(); rr(octx, 0, 0, W, finalH, cardR); octx.clip();
      octx.drawImage(cvs, 0, 0, W, finalH, 0, 0, W, finalH);
      octx.restore();
      return out;
    },

    async copyToClipboard(data, shadow) {
      const cvs = await this.render(data);
      try {
        const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          return true;
        }
      } catch (e) { console.warn('Clipboard API failed, saving instead:', e); }
      try {
        const png = await new Promise((res) => cvs.toBlob(res, 'image/png'));
        if (omniSaveBlob(png, omniSafeFilename(data.name, 'OmniCard') + '_ShareCard.png')) return 'saved';
      } catch (err) { console.warn('Download fallback failed:', err); }
      return false;
    },

    async exportImage(data, shadow) {
      const cvs = await this.render(data);
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = omniSafeFilename(`${data.owner}_${data.name}_ShareCard.png`);
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  // ══════════════════════════════════════════════
  // Module 8: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const host = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');

      ThemeManager.init(host);
      omniInjectNoteField(shadow, STATE);
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // ── QR 弹层：移出滚动容器（避免 overflow 裁剪）+ 点击切换（触屏可用）──

      const qrLayer = (() => {

        const panelEl = shadow.querySelector('.panel');

        if (!panelEl) return null;

        const existing = shadow.querySelector('.qr-layer');

        if (existing) return existing;

        const layer = document.createElement('div');

        layer.className = 'qr-layer';

        panelEl.appendChild(layer);

        return layer;

      })();

      const closeAllQr = () => shadow.querySelectorAll('.qr-popup.qr-active').forEach((p) => p.classList.remove('qr-active'));

      const openQr = (popup, force) => {

        if (!popup) return;

        const on = popup.classList.contains('qr-active');

        closeAllQr();

        if (force || !on) popup.classList.add('qr-active');

      };

      if (qrLayer) {

        Array.from(shadow.querySelectorAll('.qr-popup')).forEach((popup) => {

          const row = popup.closest('.metric') || popup.parentElement;

          qrLayer.appendChild(popup);

          if (!row) return;

          row.addEventListener('click', (e) => {

            e.stopPropagation();

            if (e.target.closest('button, input, textarea, a')) return;

            openQr(popup);

          });

        });

        const panelEl = shadow.querySelector('.panel');

        if (panelEl) panelEl.addEventListener('click', (e) => { if (!e.target.closest('.qr-popup')) closeAllQr(); });

        const g = (window.__omniQr = window.__omniQr || { closers: [], esc: false });

        g.closers.push(closeAllQr);

        if (!g.esc) {

          g.esc = true;

          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') g.closers.forEach((fn) => fn()); });

        }

      }


      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
        }
      } else if (qrCanvasHolder) {
        omniRenderQrFallback(qrCanvasHolder, data.pageUrl);
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('复制出错:', e); }
      };

      const nameCopyBtn = shadow.querySelector('.name-copy-btn');
      if (nameCopyBtn) nameCopyBtn.addEventListener('click', () => handleCopy(nameCopyBtn, `${data.owner}/${data.name}`));

      const starsCopyBtn = shadow.querySelector('.stars-copy-btn');
      if (starsCopyBtn) starsCopyBtn.addEventListener('click', () => handleCopy(starsCopyBtn, `${Utils.formatNumber(data.stars)} Stars`));

      const forksCopyBtn = shadow.querySelector('.forks-copy-btn');
      if (forksCopyBtn) forksCopyBtn.addEventListener('click', () => handleCopy(forksCopyBtn, `${Utils.formatNumber(data.forks)} Forks`));

      const watchersCopyBtn = shadow.querySelector('.watchers-copy-btn');
      if (watchersCopyBtn) watchersCopyBtn.addEventListener('click', () => handleCopy(watchersCopyBtn, `${Utils.formatNumber(data.watchers)} Watching`));

      const issuesCopyBtn = shadow.querySelector('.issues-copy-btn');
      if (issuesCopyBtn) issuesCopyBtn.addEventListener('click', () => handleCopy(issuesCopyBtn, `${data.openIssues} Open Issues`));

      const langCopyBtn = shadow.querySelector('.lang-copy-btn');
      if (langCopyBtn) {
        const langText = Object.entries(data.languages).sort((a, b) => parseFloat(b[1]) - parseFloat(a[1])).map(([l, p]) => `${l} ${p}%`).join(', ') || data.language;
        langCopyBtn.addEventListener('click', () => handleCopy(langCopyBtn, langText));
      }

      const licenseCopyBtn = shadow.querySelector('.license-copy-btn');
      if (licenseCopyBtn) licenseCopyBtn.addEventListener('click', () => handleCopy(licenseCopyBtn, data.license));

      const contribCopyBtn = shadow.querySelector('.contrib-copy-btn');
      if (contribCopyBtn) contribCopyBtn.addEventListener('click', () => handleCopy(contribCopyBtn, `${data.contributors} 位贡献者`));

      const sizeCopyBtn = shadow.querySelector('.size-copy-btn');
      if (sizeCopyBtn) sizeCopyBtn.addEventListener('click', () => handleCopy(sizeCopyBtn, data.size));

      const createdCopyBtn = shadow.querySelector('.created-copy-btn');
      if (createdCopyBtn) createdCopyBtn.addEventListener('click', () => handleCopy(createdCopyBtn, data.createdAt));

      const pushedCopyBtn = shadow.querySelector('.pushed-copy-btn');
      if (pushedCopyBtn) pushedCopyBtn.addEventListener('click', () => handleCopy(pushedCopyBtn, data.lastCommitDate));

      const releaseCopyBtn = shadow.querySelector('.release-copy-btn');
      if (releaseCopyBtn) {
        const releaseText = data.latestReleaseDate
          ? `${data.latestReleaseTag} (${data.latestReleaseDate})`
          : data.latestReleaseTag;
        releaseCopyBtn.addEventListener('click', () => handleCopy(releaseCopyBtn, releaseText));
      }

      const miniCopyBtn = shadow.querySelector('.mini-copy-btn');
      if (miniCopyBtn) miniCopyBtn.addEventListener('click', () => handleCopy(miniCopyBtn, data.pageUrl));

      OmniExporter.install(shadow, data, GitHubExtractor.toOutputText);

      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = ok === 'saved' ? '已下载' : (ok ? '已复制' : '不支持');
            setTimeout(() => { sharecardCopyBtn.classList.remove('success'); if (span) span.textContent = '复制图片'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '失败';
            setTimeout(() => { if (span) span.textContent = '复制图片'; }, 2000);
          }
        });
      }

      const sharecardExportBtn = shadow.querySelector('.sharecard-export-btn');
      if (sharecardExportBtn) {
        sharecardExportBtn.addEventListener('click', async () => {
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            await ShareCard.exportImage(data, shadow);
            sharecardExportBtn.classList.add('success');
            if (span) span.textContent = '已导出';
            setTimeout(() => { sharecardExportBtn.classList.remove('success'); if (span) span.textContent = '导出'; }, 2000);
          } catch (e) {
            if (span) span.textContent = '失败';
            setTimeout(() => { if (span) span.textContent = '导出'; }, 2000);
          }
        });
      }
    }
  };

  // ══════════════════════════════════════════════
  // Module 9: CoreBridge
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let host = document.getElementById(CONFIG.HOST_ID);
      if (!host) {
        host = document.createElement('div');
        host.id = CONFIG.HOST_ID;
        document.documentElement.appendChild(host);
      }
      return host.shadowRoot || host.attachShadow({ mode: 'open' });
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        const rawData = await GitHubExtractor.run();
        const dataHash = JSON.stringify({ name: rawData.name, owner: rawData.owner, stars: rawData.stars });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        shadow.innerHTML = View.build(rawData);
        InteractionController.bind(shadow, rawData);

        const launcher = shadow.querySelector('.launcher');
        const panel = shadow.querySelector('.panel');
        if (launcher && panel) { launcher.hidden = true; panel.hidden = false; }

        (async () => {
          const update = async (key, selector) => {
            if (!rawData[key]) return;
            rawData[key] = await OmniTranslator.auto(rawData[key]);
            const el = selector && shadow.querySelector(selector);
            if (el) el.textContent = rawData[key];
          };
          await update('description', '.repo-desc-text');
          await update('readmeSummary', '.readme-text');
        })();
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Module 10: PageObserver
  // ══════════════════════════════════════════════
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          STATE.currentUrl = location.href;
          STATE.lastDataHash = null;
          CoreBridge.execute(CONFIG.DEBOUNCE_DELAY);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap
  // ══════════════════════════════════════════════
  PageObserver.init();

})();
