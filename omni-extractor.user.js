// ==UserScript==
// @name               Omni Extractor
// @name:en            Omni Extractor
// @name:zh-CN         Omni Extractor
// @name:zh-TW         Omni Extractor
// @name:ja            Omni Extractor
// @name:ko            Omni Extractor
// @namespace          shanye
// @version            2026.12.3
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
    /* 导出器：玻璃分段控件，与面板同一套圆角与材质 */
    .footer { gap: 8px; }
    /* 让格式切换与复制按钮直接参与页脚弹性布局：上面一排次操作，下面一整条主操作 */
    .copy-group { display: contents; }
    /* 格式切换：一颗玻璃胶囊，选中的那格是染色玻璃（prominent） */
    .fmt-toggle {
      display: inline-flex; flex-shrink: 0; align-items: center; gap: 2px;
      padding: 3px; border: 0;
      border-radius: var(--r-btn); background: var(--glass-2);
      box-shadow: var(--rim-2);
      backdrop-filter: var(--glass-blur-sm); -webkit-backdrop-filter: var(--glass-blur-sm);
    }
    .fmt-btn {
      border: 0; background: transparent; color: var(--ink-sub);
      height: 38px; padding: 0 10px; border-radius: var(--r-btn); cursor: pointer;
      font-family: var(--sans); font-size: 10.5px; font-weight: 600; letter-spacing: .01em; line-height: 1;
      transition: color .18s ease, background-color .18s ease, box-shadow .18s ease;
    }
    .fmt-btn + .fmt-btn { margin-left: 0; border-left: 0; }
    .fmt-btn.active {
      background: linear-gradient(180deg, var(--accent), var(--accent-2));
      color: var(--accent-on);
      box-shadow: 0 6px 14px -8px var(--accent), inset 0 1px 0 rgba(255,255,255,.50), inset 0 -1px 0 rgba(0,0,0,.08);
    }
    .fmt-btn:not(.active):hover { background: var(--glass-3); color: var(--ink); box-shadow: inset 0 1px 0 rgba(255,255,255,.55); }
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
          :host {
            --sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
            --mono: "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
            --ink: #1D1D1F; --ink-sub: #6E6E73; --ink-faint: #A1A1A6;
            --panel-bg: linear-gradient(180deg, rgba(255,255,255,.82), rgba(255,255,255,.70));
            --card-bg: rgba(255,255,255,.58);
            --field: rgba(120,120,128,.10);
            --line: rgba(0,0,0,.07); --line-strong: rgba(0,0,0,.12);
            --paper: #FFFFFF; --paper-2: #F5F5F7;
            --accent: #007AFF; --accent-2: #5AC8FA; --accent-on: #FFFFFF; --accent-soft: rgba(0,122,255,.12);
            --pos: #248A3D; --pos-soft: rgba(52,199,89,.14);
          }
          @media (prefers-color-scheme: dark) {
            :host {
              --ink: #F5F5F7; --ink-sub: #A1A1A6; --ink-faint: #6E6E73;
              --panel-bg: linear-gradient(180deg, rgba(44,44,48,.84), rgba(24,24,26,.80));
              --card-bg: rgba(255,255,255,.06);
              --field: rgba(255,255,255,.08);
              --line: rgba(255,255,255,.09); --line-strong: rgba(255,255,255,.16);
              --paper: #1C1C1E; --paper-2: #2C2C2E;
              --accent: #0A84FF; --accent-2: #64D2FF; --accent-on: #1D1D1F; --accent-soft: rgba(10,132,255,.18);
              --pos: #30D158; --pos-soft: rgba(48,209,88,.18);
            }
          }
          * { box-sizing: border-box; font-family: var(--sans); -webkit-font-smoothing: antialiased; }

          /* 齿轮：一颗小玻璃珠，强调色图标 + 镜面边，任何底色上都立得住 */
          .fab {
            position: fixed; left: 24px; bottom: 22px; width: 50px; height: 50px; padding: 0;
            border: 0; border-radius: 50%; cursor: pointer; display: grid; place-items: center;
            background: linear-gradient(168deg, rgba(255,255,255,.66) 0%, rgba(255,255,255,.34) 52%, rgba(255,255,255,.48) 100%);
            color: var(--accent); font-size: 19px; line-height: 1;
            box-shadow: 0 18px 38px -14px rgba(10,16,30,.52), 0 3px 10px -4px rgba(10,16,30,.26),
                        inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.34),
                        inset 1px 0 0 rgba(255,255,255,.55), inset -1px 0 0 rgba(255,255,255,.42);
            backdrop-filter: blur(20px) saturate(190%) brightness(1.04);
            -webkit-backdrop-filter: blur(20px) saturate(190%) brightness(1.04);
            transition: transform .22s cubic-bezier(.2,.8,.3,1), box-shadow .22s ease, color .22s ease;
            z-index: 2147483647;
          }
          @media (prefers-color-scheme: dark) {
            .fab {
              background: linear-gradient(168deg, rgba(72,74,84,.72) 0%, rgba(32,33,39,.62) 52%, rgba(48,50,58,.68) 100%);
              box-shadow: 0 18px 38px -14px rgba(0,0,0,.78), inset 0 1px 0 rgba(255,255,255,.24),
                          inset 0 -1px 0 rgba(0,0,0,.42), inset 1px 0 0 rgba(255,255,255,.10);
            }
          }
          .fab::after {
            content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
            background: linear-gradient(150deg, rgba(255,255,255,.98), rgba(255,255,255,.18) 40%, rgba(255,255,255,.06) 66%, rgba(255,255,255,.66));
            -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            -webkit-mask-composite: xor; mask-composite: exclude;
          }
          .fab:hover { color: var(--accent); transform: translateY(-2px) scale(1.045); box-shadow: 0 22px 44px -14px rgba(10,16,30,.58), 0 0 0 4px var(--accent-soft), inset 0 1px 0 rgba(255,255,255,.95); }
          .fab:active { transform: scale(.955); }

          .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.32); backdrop-filter: blur(2px); z-index: 2147483646; }

          .panel {
            position: fixed; left: 24px; bottom: 78px; width: 340px; max-height: 78vh; overflow: auto;
            background: var(--panel-bg); color: var(--ink);
            border: 0; border-radius: 24px;
            box-shadow: 0 40px 84px -28px rgba(10,16,30,.52), 0 10px 26px -16px rgba(10,16,30,.30),
                        inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.30),
                        inset 1px 0 0 rgba(255,255,255,.55), inset -1px 0 0 rgba(255,255,255,.40);
            backdrop-filter: blur(44px) saturate(200%) brightness(1.04);
            -webkit-backdrop-filter: blur(44px) saturate(200%) brightness(1.04);
            font-size: 12.5px; z-index: 2147483647;
            animation: cfg-reveal .3s cubic-bezier(.2,.8,.3,1) both;
          }
          @keyframes cfg-reveal { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: none; } }

          .head {
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
            padding: 14px 14px 12px;
            border-bottom: 1px solid var(--line);
            font-size: 13px; font-weight: 650; letter-spacing: -.01em;
          }
          .close {
            width: 24px; height: 24px; display: grid; place-items: center; cursor: pointer;
            border-radius: 8px; color: var(--ink-sub); background: var(--field);
            font-size: 14px; line-height: 1; text-decoration: none;
            transition: color .2s, background-color .2s, transform .15s;
          }
          .close:hover { color: var(--accent); background: var(--accent-soft); }
          .close:active { transform: scale(.92); }

          .body { padding: 14px; }
          section { margin-bottom: 18px; }
          section:last-child { margin-bottom: 0; }
          h4 {
            margin: 0 0 10px; padding-bottom: 7px; border-bottom: 1px solid var(--line);
            font-size: 10px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--ink-faint);
          }
          label { display: block; margin: 10px 0 5px; color: var(--ink-sub); font-size: 11.5px; font-weight: 500; }
          input[type=text], input[type=password] {
            width: 100%; height: 32px; padding: 0 10px;
            border: 1px solid var(--line); border-radius: 10px;
            background: var(--field); color: var(--ink);
            font-family: var(--mono); font-size: 11.5px; letter-spacing: .01em; outline: none;
            transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
          }
          input::placeholder { color: var(--ink-faint); }
          input:focus { border-color: var(--accent); background: var(--card-bg); box-shadow: 0 0 0 3px var(--accent-soft); }

          .engines { display: flex; gap: 8px; flex-wrap: wrap; margin: 2px 0 4px; }
          .chk {
            display: inline-flex; align-items: center; gap: 6px; margin: 0;
            padding: 4px 10px 4px 8px; border-radius: 999px;
            background: var(--card-bg); border: 1px solid var(--line);
            color: var(--ink); font-size: 11.5px; font-weight: 500; cursor: pointer;
            transition: border-color .18s ease, background-color .18s ease;
          }
          .chk:hover { border-color: var(--line-strong); }
          .chk input { accent-color: var(--accent); margin: 0; }

          .hint { margin: 8px 0 0; color: var(--ink-faint); font-size: 10.5px; line-height: 1.6; letter-spacing: .01em; }

          .foot { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 14px 14px; border-top: 1px solid var(--line); }
          .btn-save, .btn-reset {
            height: 34px; padding: 0 16px; border-radius: 11px; cursor: pointer;
            font-size: 12px; font-weight: 600; letter-spacing: .01em;
            transition: filter .2s ease, color .2s ease, border-color .2s ease, background-color .2s ease, transform .15s ease;
          }
          .btn-save {
            background: linear-gradient(180deg, var(--accent), var(--accent-2)); border: 0; color: var(--accent-on);
            box-shadow: 0 10px 24px -12px var(--accent), inset 0 1px 0 rgba(255,255,255,.28);
          }
          .btn-save:hover { filter: brightness(1.06); }
          .btn-save:active { transform: translateY(1px); }
          .btn-reset { background: var(--card-bg); border: 1px solid var(--line-strong); color: var(--ink-sub); }
          .btn-reset:hover { color: var(--ink); border-color: var(--ink-faint); }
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
    const open = () => { panel.classList.remove('hidden'); backdrop.classList.remove('hidden'); };
    const close = () => { panel.classList.add('hidden'); backdrop.classList.add('hidden'); };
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
      applyToRuntime(g, t);
      const btn = shadow.querySelector('.btn-save');
      btn.textContent = '已保存 ✓';
      setTimeout(() => { btn.textContent = '保存'; }, 1500);
      console.info('[OmniConfig] 配置已保存并即时生效');
    });

    shadow.querySelector('.btn-reset').addEventListener('click', () => {
      set(GH_KEY, { token: '' });
      set(TR_KEY, null);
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


// ═══════════════════════════════════════════════════════════
// OmniDesign · Liquid Glass 主题（iOS 26 玻璃：折射边、镜面高光、胶囊控件）
// 六个平台共用一份内核，各平台只声明强调色与专有组件
// 用法：View.getStyles() { return OmniDesign.css({ accent, accent2, accentDark, accentDark2, extra }); }
//
// 对应 SwiftUI 的几件事：
//   .glassEffect(.regular, in: .rect(cornerRadius:))  → .panel / .metric / .desc-card 的玻璃层 + 镜面边
//   GlassEffectContainer(spacing:)                   → .metrics 容器统一的内间距与同族圆角
//   .glassEffect(.regular.tint(accent))              → .sharecard-copy-btn（prominent）
//   .interactive()                                   → :hover / :active 的镜面移动与轻微形变
// ═══════════════════════════════════════════════════════════
const OmniDesign = (function () {
  const CORE = `
    :host { all: initial; }

    :host {
      --sans: "SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont,
              "Segoe UI", "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif;
      --mono: "SF Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --serif: var(--sans);

      --ink: #12131A;
      --ink-sub: #565B66;
      --ink-faint: #8A909C;

      /* 三层玻璃：面板（大面积、强模糊）、小卡（中等）、胶囊（轻） */
      /* 玻璃是一层均匀的材质，不做渐变：透底交给 blur，边界交给镜面边和内缘折射带 */
      --glass-1: rgba(255,255,255,.50);
      --glass-2: rgba(255,255,255,.42);
      --glass-3: rgba(255,255,255,.56);
      /* 内缘折射带：玻璃侧面把四周压暗一圈，边界才显得「厚」 */
      --glass-thick: inset 0 0 30px -12px rgba(16,24,40,.16), inset 0 0 3px rgba(16,24,40,.06);
      --glass-blur: blur(44px) saturate(200%) brightness(1.04);
      --glass-blur-sm: blur(20px) saturate(190%) brightness(1.03);

      /* 镜面边：上亮、下暗、两侧次亮——模拟厚玻璃的边缘折射 */
      --rim-1: inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.34),
               inset 1px 0 0 rgba(255,255,255,.55), inset -1px 0 0 rgba(255,255,255,.42);
      --rim-2: inset 0 1px 0 rgba(255,255,255,.80), inset 0 -1px 0 rgba(255,255,255,.22),
               inset 1px 0 0 rgba(255,255,255,.42), inset -1px 0 0 rgba(255,255,255,.32);

      --panel-bg: var(--glass-1);
      --card-bg: var(--glass-2);
      --card-bg-hi: var(--glass-3);
      --wash: rgba(120,120,128,.08);
      --field: rgba(120,120,128,.10);

      --line: rgba(18,19,26,.10);
      --rule: var(--line);
      --line-strong: rgba(18,19,26,.18);
      --rule-strong: var(--line-strong);

      --paper: #FFFFFF;
      --paper-2: #F5F5F7;

      --pos: #1E8E3E; --pos-soft: rgba(52,199,89,.16);
      --warn: #A75B00; --warn-soft: rgba(255,159,10,.18);
      --neg: #C4211B; --neg-soft: rgba(255,59,48,.16);
      --info: #0040DD; --info-soft: rgba(0,122,255,.16);

      --r-panel: 28px;
      --r-card: 20px;
      --r-btn: 999px;
      --r-chip: 999px;

      /* 最后那道 1px 极淡墨线是为了「白底页面」：纯白镜面边在白底上看不见，需要一条极弱的轮廓 */
      --sh-panel: 0 34px 74px -26px rgba(10,16,30,.46), 0 10px 26px -16px rgba(10,16,30,.30),
                  0 1px 1px rgba(10,16,30,.10), 0 0 0 1px rgba(18,19,26,.06), var(--rim-1);
      --sh-card: 0 4px 12px -8px rgba(10,16,30,.34), var(--rim-2);
      --accent-glow: 0 12px 26px -14px var(--accent);

      --accent: #0A84FF; --accent-2: #5AC8FA; --accent-on: #FFFFFF;
      --accent-soft: rgba(10,132,255,.14);
    }

    :host(.dark) {
      --ink: #F5F5F7;
      --ink-sub: #B4B9C4;
      --ink-faint: #7C8290;

      --glass-1: rgba(38,40,46,.64);
      --glass-2: rgba(50,52,60,.52);
      --glass-3: rgba(56,58,66,.60);
      --glass-thick: inset 0 0 30px -12px rgba(0,0,0,.48), inset 0 0 3px rgba(0,0,0,.26);

      --rim-1: inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1px 0 rgba(0,0,0,.42),
               inset 1px 0 0 rgba(255,255,255,.10), inset -1px 0 0 rgba(255,255,255,.08);
      --rim-2: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -1px 0 rgba(0,0,0,.32),
               inset 1px 0 0 rgba(255,255,255,.07), inset -1px 0 0 rgba(255,255,255,.06);

      --line: rgba(255,255,255,.10);
      --line-strong: rgba(255,255,255,.20);

      --paper: #1C1C1E;
      --paper-2: #2C2C2E;

      --pos: #30D158; --pos-soft: rgba(48,209,88,.20);
      --warn: #FFD60A; --warn-soft: rgba(255,214,10,.18);
      --neg: #FF6961; --neg-soft: rgba(255,105,97,.18);
      --info: #64D2FF; --info-soft: rgba(100,210,255,.18);

      --sh-panel: 0 34px 80px -26px rgba(0,0,0,.80), 0 2px 10px rgba(0,0,0,.50), 0 0 0 1px rgba(255,255,255,.08), var(--rim-1);
      --sh-card: 0 4px 12px -8px rgba(0,0,0,.55), var(--rim-2);
    }

    *, *::before, *::after { box-sizing: border-box; }
    .launcher, .panel, button, input, textarea {
      font-family: var(--sans); -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }

    /* ── 启动器：玻璃圆钮 ────────────────────────────── */
    .launcher {
      position: fixed; right: 26px; bottom: 26px; z-index: 2147483646;
      width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%;
      display: grid; place-items: center; cursor: pointer;
      color: var(--ink);
      background: var(--glass-3);
      box-shadow: var(--sh-panel);
      backdrop-filter: var(--glass-blur-sm);
      -webkit-backdrop-filter: var(--glass-blur-sm);
      transition: transform .3s cubic-bezier(.2,.8,.3,1), box-shadow .3s ease, background .3s ease;
      isolation: isolate;
    }
    /* 镜面边（真正的 1px 渐变描边，圆角处不会断开） */
    .launcher::before {
      content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
      background: linear-gradient(150deg, rgba(255,255,255,.98), rgba(255,255,255,.18) 38%, rgba(255,255,255,.06) 64%, rgba(255,255,255,.72));
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor; mask-composite: exclude;
    }
    .launcher::after {
      content: ''; position: absolute; right: 8px; bottom: 8px; width: 8px; height: 8px;
      border-radius: 50%; background: var(--accent);
      box-shadow: 0 0 0 2px rgba(255,255,255,.55), 0 0 10px var(--accent);
      transition: transform .3s ease;
    }
    .launcher:hover { transform: translateY(-2px) scale(1.035); box-shadow: 0 40px 80px -26px rgba(10,16,30,.50), var(--rim-1), 0 0 0 4px var(--accent-soft); }
    .launcher:hover::after { transform: scale(1.2); }
    .launcher:active { transform: scale(.955); }
    .launcher svg { width: 21px; height: 21px; display: block; }
    .launcher[hidden] { display: none !important; }

    /* ── 面板：一整块厚玻璃 ──────────────────────────── */
    .panel {
      position: fixed; right: 26px; bottom: 26px; z-index: 2147483647;
      width: min(392px, calc(100vw - 32px));
      height: auto; max-height: min(720px, calc(100vh - 32px)); min-height: min(420px, calc(100vh - 32px));
      display: flex; flex-direction: column; overflow: hidden;
      color: var(--ink);
      background: var(--glass-1);
      border: 0;
      border-radius: var(--r-panel);
      box-shadow: var(--sh-panel), var(--glass-thick);
      backdrop-filter: var(--glass-blur);
      -webkit-backdrop-filter: var(--glass-blur);
      animation: reveal .36s cubic-bezier(.2,.8,.3,1) both;
      isolation: isolate;
    }
    /* 镜面反光：只有白光斜掠，不带任何颜色 —— 避免看起来像「渐变背景」 */
    .panel::before {
      content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background:
        linear-gradient(150deg, rgba(255,255,255,.62) 0%, rgba(255,255,255,.12) 22%, rgba(255,255,255,0) 42%),
        linear-gradient(330deg, rgba(255,255,255,.30) 0%, rgba(255,255,255,0) 34%);
    }
    :host(.dark) .panel::before {
      background:
        linear-gradient(150deg, rgba(255,255,255,.18) 0%, rgba(255,255,255,.04) 22%, rgba(255,255,255,0) 42%),
        linear-gradient(330deg, rgba(255,255,255,.08) 0%, rgba(255,255,255,0) 34%);
    }
    /* 镜面边 */
    .panel::after {
      content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; z-index: 2;
      background: linear-gradient(150deg, rgba(255,255,255,1), rgba(255,255,255,.20) 32%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.62) 92%);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor; mask-composite: exclude;
    }
    :host(.dark) .panel::after {
      background: linear-gradient(150deg, rgba(255,255,255,.46), rgba(255,255,255,.08) 34%, rgba(255,255,255,.02) 60%, rgba(255,255,255,.28) 94%);
    }
    .panel > * { position: relative; z-index: 1; }
    .panel[hidden] { display: none !important; }
    @keyframes reveal {
      from { opacity: 0; transform: translateY(16px) scale(.982); backdrop-filter: blur(0px) saturate(120%); }
      to { opacity: 1; transform: none; }
    }

    /* ── 顶栏 ────────────────────────────────────────── */
    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 15px 14px 12px 16px;
      border-bottom: 1px solid var(--line);
    }
    .eyebrow {
      display: flex; align-items: center; gap: 7px; min-width: 0;
      font-size: 11px; font-weight: 650; letter-spacing: .07em; text-transform: uppercase;
      color: var(--ink-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .eyebrow svg { width: 14px; height: 14px; flex: 0 0 auto; color: var(--accent); }
    .tools { display: flex; gap: 6px; flex: 0 0 auto; }
    .icon-button {
      width: 32px; height: 32px; padding: 0; display: grid; place-items: center; cursor: pointer;
      color: var(--ink-sub);
      background: var(--glass-2); border: 0; border-radius: 50%;
      box-shadow: var(--sh-card);
      backdrop-filter: var(--glass-blur-sm);
      -webkit-backdrop-filter: var(--glass-blur-sm);
      transition: color .2s ease, transform .16s ease, box-shadow .2s ease;
    }
    .icon-button:hover { color: var(--accent); box-shadow: var(--sh-card), 0 0 0 3px var(--accent-soft); }
    .icon-button:active { transform: scale(.92); }
    .icon-button svg { width: 14px; height: 14px; display: block; }

    /* ── 滚动区 ──────────────────────────────────────── */
    .scroll { padding: 0 14px 12px; overflow-y: auto; overflow-x: hidden; flex: 1; min-height: 0; scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; }
    .scroll::-webkit-scrollbar { width: 6px; }
    .scroll::-webkit-scrollbar-track { background: transparent; }
    .scroll::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 99px; }
    .scroll::-webkit-scrollbar-thumb:hover { background: var(--ink-faint); }

    /* ── 书名区 ──────────────────────────────────────── */
    .identity { display: flex; align-items: flex-start; gap: 14px; padding: 16px 2px 14px; }
    .app-icon {
      width: 62px; height: 62px; flex: 0 0 auto; object-fit: cover;
      border-radius: 18px;
      box-shadow: 0 10px 24px -14px rgba(10,16,30,.60), inset 0 1px 0 rgba(255,255,255,.55), inset 0 0 0 1px rgba(255,255,255,.30);
      background: var(--glass-3);
    }
    .app-icon[style] {
      width: 62px !important; height: 62px !important; border-radius: 18px !important;
      background: linear-gradient(160deg, var(--accent-soft), rgba(255,255,255,.42)) !important;
      color: var(--accent) !important;
      font-family: var(--sans) !important; font-size: 25px !important; font-weight: 700 !important;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.65) !important;
    }
    h1 {
      margin: 0; font-family: var(--sans); font-size: 21px; font-weight: 700;
      line-height: 1.26; letter-spacing: -0.015em; color: var(--ink);
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .developer, .owner { margin-top: 3px; font-size: 12.5px; font-weight: 500; color: var(--ink-sub); }
    .owner { color: var(--ink-sub); }
    .id-chip {
      display: inline-flex; align-items: center; margin-top: 7px; padding: 4px 10px;
      background: var(--accent-soft); color: var(--accent);
      border-radius: var(--r-chip);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.45);
      font-family: var(--mono); font-size: 10.5px; font-weight: 600; letter-spacing: .04em;
    }
    .genre-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
    .genre-chip {
      padding: 4px 10px; border-radius: var(--r-chip);
      background: var(--glass-2); border: 0;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(0,0,0,.05);
      color: var(--ink-sub); font-size: 10.5px; font-weight: 550; letter-spacing: .01em;
    }

    /* ── 指标网格：一组玻璃小卡（GlassEffectContainer 的间距与同族圆角） ── */
    .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 2px 2px 12px; }
    .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .metric {
      position: relative; padding: 12px 14px 13px; border-radius: var(--r-card);
      background: var(--glass-2); border: 0;
      box-shadow: var(--sh-card);
      backdrop-filter: var(--glass-blur-sm);
      -webkit-backdrop-filter: var(--glass-blur-sm);
      transition: transform .24s cubic-bezier(.2,.8,.3,1), box-shadow .24s ease;
    }
    .metric:hover { transform: translateY(-1px); box-shadow: 0 10px 24px -14px rgba(10,16,30,.45), var(--rim-2); }
    .metric label {
      display: block; margin-bottom: 5px;
      font-size: 10px; font-weight: 650; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-faint);
    }
    .metric .content-span {
      display: block; font-size: 19px; font-weight: 650; line-height: 1.3; letter-spacing: -0.01em;
      color: var(--ink); font-variant-numeric: tabular-nums;
      padding-right: 30px; word-break: break-word;
    }
    .metric .content-span[style*="font-size:12px"],
    .metric .content-span[style*="font-size:11px"] {
      font-size: 13px !important; line-height: 1.42; font-weight: 500; color: var(--ink-sub);
    }
    .metric .sub-span { display: block; margin-top: 3px; font-size: 11px; font-weight: 500; color: var(--ink-faint); font-variant-numeric: tabular-nums; }
    .metric.full-width { grid-column: 1 / -1; }

    /* ── 行内复制钮（胶囊玻璃） ──────────────────────── */
    .apple-action-btn, .mini-copy-btn, .iap-item-copy-btn {
      position: absolute; right: 8px; top: 9px;
      display: grid; place-items: center; cursor: pointer;
      color: var(--ink-faint);
      background: rgba(255,255,255,.40); border: 0; border-radius: 50%;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.70);
      transition: color .18s ease, background-color .18s ease, transform .15s ease, box-shadow .18s ease;
    }
    :host(.dark) .apple-action-btn, :host(.dark) .mini-copy-btn, :host(.dark) .iap-item-copy-btn { background: rgba(255,255,255,.10); }
    .apple-action-btn { width: 26px; height: 26px; }
    .mini-copy-btn { width: 22px; height: 22px; }
    .iap-item-copy-btn { position: static; width: 22px; height: 22px; flex: 0 0 auto; }
    .apple-action-btn:hover, .mini-copy-btn:hover, .iap-item-copy-btn:hover { color: var(--accent); background: var(--accent-soft); box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 0 0 3px var(--accent-soft); }
    .apple-action-btn:active, .mini-copy-btn:active, .iap-item-copy-btn:active { transform: scale(.88); }
    .apple-action-btn svg, .mini-copy-btn svg, .iap-item-copy-btn svg { display: block; }
    .apple-action-btn svg { width: 14px; height: 14px; }
    .mini-copy-btn svg, .iap-item-copy-btn svg { width: 12.5px; height: 12.5px; }
    .apple-action-btn .svg-check, .mini-copy-btn .svg-check, .iap-item-copy-btn .svg-check { display: none; }
    .apple-action-btn.success, .mini-copy-btn.success, .iap-item-copy-btn.success { color: var(--pos); background: var(--pos-soft); }
    .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy, .iap-item-copy-btn.success .svg-copy { display: none; }
    .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check, .iap-item-copy-btn.success .svg-check { display: block; }

    /* ── 二维码浮层：浮起来的一块玻璃 ────────────────── */
    .qr-popup {
      position: absolute; left: 14px; bottom: calc(100% + 10px); z-index: 30;
      width: 158px; padding: 10px 10px 8px;
      background: var(--paper-2); border-radius: 22px;
      border: 0;
      box-shadow: 0 28px 56px -22px rgba(10,16,30,.50), 0 2px 10px rgba(10,16,30,.14), var(--rim-2);
      opacity: 0; transform: translateY(8px) scale(.96); pointer-events: none;
      transition: opacity .24s ease, transform .24s cubic-bezier(.2,.8,.3,1);
    }
    .qr-popup-tip { margin-top: 5px; text-align: center; font-size: 9.5px; font-weight: 500; color: var(--ink-faint); letter-spacing: .02em; }
    .qr-canvas-holder, .custom-qr-canvas-holder {
      display: grid; place-items: center; width: 100%; aspect-ratio: 1 / 1;
      background: #FFFFFF; border-radius: 14px; overflow: hidden; padding: 6px;
    }
    .qr-canvas-holder canvas, .custom-qr-canvas-holder canvas { width: 100% !important; height: 100% !important; image-rendering: pixelated; }
    .metric.full-width:hover .qr-popup { opacity: 1; transform: none; pointer-events: auto; }

    /* ── 描述卡 ──────────────────────────────────────── */
    .desc-card {
      margin-bottom: 12px; padding: 13px 14px 14px; border-radius: var(--r-card);
      background: var(--glass-2); border: 0; box-shadow: var(--sh-card);
      backdrop-filter: var(--glass-blur-sm); -webkit-backdrop-filter: var(--glass-blur-sm);
    }
    .desc-text {
      max-height: 116px; overflow-y: auto; padding-right: 4px;
      font-size: 12.5px; line-height: 1.72; color: var(--ink-sub);
      scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
    }
    .desc-text::-webkit-scrollbar { width: 5px; }
    .desc-text::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 99px; }

    /* ── 分区 ────────────────────────────────────────── */
    .section { margin: 0 0 12px; }
    .section-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .section-head::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, var(--line), transparent); border-radius: 1px; }
    h2 {
      margin: 0; font-size: 10px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase;
      color: var(--ink-faint); white-space: nowrap;
    }

    /* ── 页脚 ────────────────────────────────────────── */
    .footer {
      margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
      padding: 10px 12px 11px; border-top: 1px solid var(--line);
    }
    .footer .fmt-toggle { order: 1; }
    .footer > .footer-action-btn { order: 2; margin-left: auto; }
    .footer > .sharecard-export-btn { order: 2; }
    /* 复制图片：tinted prominent glass，独占一整行 */
    .footer > .sharecard-copy-btn {
      position: relative; overflow: hidden;
      flex: 1 0 100%; order: 3; min-height: 48px; border: 0; border-radius: var(--r-btn);
      color: var(--accent-on);
      background: linear-gradient(180deg, var(--accent), var(--accent-2));
      box-shadow: 0 14px 30px -14px var(--accent), inset 0 1px 0 rgba(255,255,255,.50), inset 0 -1px 0 rgba(0,0,0,.10);
      font-size: 13px; font-weight: 600; letter-spacing: .01em;
      transition: filter .22s ease, transform .16s ease, box-shadow .22s ease;
    }
    /* 掠过的镜面高光 */
    .footer > .sharecard-copy-btn::after {
      content: ''; position: absolute; top: -60%; left: -30%; width: 42%; height: 220%; pointer-events: none;
      background: linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,.42), rgba(255,255,255,0));
      transform: rotate(8deg); transition: left .6s cubic-bezier(.2,.8,.3,1);
    }
    .footer > .sharecard-copy-btn:hover { filter: brightness(1.05); box-shadow: 0 18px 36px -14px var(--accent), inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(0,0,0,.10); }
    .footer > .sharecard-copy-btn:hover::after { left: 96%; }
    .footer > .sharecard-copy-btn:active { transform: translateY(1px) scale(.995); }
    .footer > .sharecard-copy-btn.success { background: linear-gradient(180deg, var(--pos), var(--pos)) !important; box-shadow: 0 12px 26px -14px var(--pos) !important; color: #FFFFFF !important; }
    .copy-button {
      flex: 0 0 auto; order: 2; min-height: 44px; padding: 0 16px; border: 0;
      border-radius: var(--r-btn); display: flex; justify-content: center; align-items: center; gap: 6px; cursor: pointer;
      color: var(--ink); background: var(--glass-2);
      box-shadow: var(--sh-card);
      backdrop-filter: var(--glass-blur-sm); -webkit-backdrop-filter: var(--glass-blur-sm);
      font-size: 12.5px; font-weight: 600; letter-spacing: .01em;
      transition: color .2s ease, transform .16s ease, box-shadow .2s ease;
    }
    .copy-button:hover { color: var(--accent); box-shadow: var(--sh-card), 0 0 0 3px var(--accent-soft); }
    .copy-button:active { transform: scale(.975); }
    .copy-button.success { background: var(--pos-soft) !important; color: var(--pos) !important; box-shadow: inset 0 0 0 1px var(--pos) !important; }
    .copy-button svg { width: 14px; height: 14px; }

    .footer-action-btn, .sharecard-btn {
      min-width: 44px; height: 44px; border-radius: var(--r-btn);
      display: flex; align-items: center; justify-content: center;
      gap: 4px; padding: 0 9px; cursor: pointer;
      color: var(--ink-sub); background: var(--glass-2); border: 0;
      box-shadow: var(--sh-card);
      backdrop-filter: var(--glass-blur-sm); -webkit-backdrop-filter: var(--glass-blur-sm);
      font-size: 10.5px; font-weight: 600; letter-spacing: .01em;
      transition: color .2s ease, transform .16s ease, box-shadow .2s ease;
    }
    .footer-action-btn { padding: 0; width: 44px; }
    .footer-action-btn:hover, .sharecard-btn:hover { color: var(--accent); box-shadow: var(--sh-card), 0 0 0 3px var(--accent-soft); }
    .footer-action-btn:active, .sharecard-btn:active { transform: scale(.92); }
    .footer-action-btn svg, .sharecard-btn svg { width: 15px; height: 15px; display: block; }
    .sharecard-btn.success { color: var(--pos) !important; box-shadow: inset 0 0 0 1px var(--pos) !important; background: var(--pos-soft) !important; }

    :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
    :host(.dark) .footer-action-btn .icon-moon { display: none; }

    /* ── 徽标 ────────────────────────────────────────── */
    .discount-badge {
      display: inline-flex; align-items: center; padding: 3px 9px; margin-right: 6px;
      background: var(--accent-soft); color: var(--accent); border-radius: var(--r-chip);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.45);
      font-size: 10.5px; font-weight: 700; letter-spacing: .02em; vertical-align: 2px;
    }
    .original-price {
      text-decoration: line-through; color: var(--ink-faint);
      font-family: var(--sans); font-size: 12px; font-weight: 500;
      letter-spacing: 0; font-variant-numeric: tabular-nums;
    }
    .early-access-badge {
      display: inline-flex; align-items: center; margin-top: 6px; padding: 3px 9px;
      background: var(--warn-soft); color: var(--warn); border-radius: var(--r-chip);
      font-size: 9.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
    }

    /* ── 可访问性 ────────────────────────────────────── */
    button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .panel, .launcher { animation: none; transition: none; } }

    /* 老 Firefox 没有 backdrop-filter 时的降级：把玻璃调厚一点 */
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      :host { --glass-1: rgba(255,255,255,.90); --glass-2: rgba(255,255,255,.80); --glass-3: rgba(255,255,255,.86); }
      :host(.dark) { --glass-1: rgba(38,40,46,.95); --glass-2: rgba(44,46,53,.90); --glass-3: rgba(52,54,62,.92); }
    }

    @media (max-width: 520px) {
      .panel { right: 12px; bottom: 12px; width: calc(100vw - 24px); height: calc(100vh - 24px); max-height: none; }
      .launcher { right: 12px; bottom: 12px; }
    }
  `;

  // hex → rgba，用于派生强调色薄雾
  const rgba = function (hex, a) {
    const h = String(hex || '#007AFF').replace('#', '');
    const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  };

  // 生成某平台的面板样式：共享核心 + 该平台强调色 + 专有组件
  const css = function (opt) {
    const o = opt || {};
    const a1 = o.accent || '#007AFF';
    const a2 = o.accent2 || a1;
    const d1 = o.accentDark || a1;
    const d2 = o.accentDark2 || d1;
    const on = o.accentOn || '#FFFFFF';
    const onDark = o.accentOnDark || '#1D1D1F';
    const soft = o.accentSoft || rgba(a1, 0.14);
    return CORE + '\\n'
      + ':host { --accent: ' + a1 + '; --accent-2: ' + a2 + '; --accent-on: ' + on + '; --accent-soft: ' + soft + '; }\\n'
      + ':host(.dark) { --accent: ' + d1 + '; --accent-2: ' + d2 + '; --accent-on: ' + onDark + '; --accent-soft: ' + rgba(d1, 0.20) + '; }\\n'
      + (o.extra || '');
  };

  return { css: css, CORE: CORE };
})();

// ═══════════════════════════════════════════════════════════
// OmniCard · 750px 分享图渲染内核
// 与面板同一套 Apple 科技感：毛玻璃小卡、圆角、强调色渐变、SF 字体
// 用法：const cvs = await OmniCard.render(model)
// model = {
//   badge, id, icon, title, subtitle, chips: [], accent, accent2,
//   kpis: [{ label, value, sub, tone }],
//   blocks: [{ type:'text'|'chips'|'bars'|'list', label, text?, items?, maxLines? }],
//   qr: url, brand: 'OMNI EXTRACTOR · STEAM'
// }
// ═══════════════════════════════════════════════════════════
const OmniCard = (function () {
  'use strict';

  // 顺序很重要：macOS 命中 SF Pro，Windows 命中 Segoe UI + 微软雅黑做中文回退。
  // 以前 -apple-system 打头且没列 Segoe UI，Windows 上整段拉丁字母会掉进微软雅黑，字重和字宽都不对。
  const F = '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  const MN = '"SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  const W = 750, PAD = 40, R = 36;
  const INK = '#1D1D1F', SUB = '#6E6E73', FAINT = '#A1A1A6';
  const LINE = 'rgba(0,0,0,0.08)', CARD = 'rgba(255,255,255,0.72)';

  // ── Liquid Glass：真玻璃层 ────────────────────────────────
  // 画布没有 backdrop-filter，纯色底上也没有东西可「折」，所以玻璃靠四件事立起来：
  //   ① 抬升投影（玻璃浮在底面上）
  //   ② 乳白透光体（半透明白，四角略透出底色）
  //   ③ 边缘折射带（沿内缘压暗一圈，制造玻璃侧面的厚度）
  //   ④ 顶部镜面高光 + 1px 亮边（左上强、右下弱）
  let _wall = null, _wallH = 0;

  const glassRect = (ctx, x, y, w, h, r, o) => {
    const opt = o || {};
    const op = opt.alpha == null ? 1 : opt.alpha;
    const rad = Math.min(r, w / 2, h / 2);
    const f = (v) => v.toFixed(3);

    // ① 抬升：投影由轮廓本身投出去，不能垫一层白底（垫了就不是玻璃了）
    if (opt.shadow !== false) {
      ctx.save();
      ctx.shadowColor = 'rgba(18,26,42,' + f(0.20 * op) + ')';
      ctx.shadowBlur = opt.shadowBlur == null ? 22 : opt.shadowBlur;
      ctx.shadowOffsetY = opt.shadowY == null ? 8 : opt.shadowY;
      ctx.strokeStyle = 'rgba(255,255,255,' + f(0.9 * op) + ')';
      ctx.lineWidth = 2;
      rr(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(rad - 1, 1));
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    rr(ctx, x, y, w, h, rad); ctx.clip();

    // ② 透光体：半透明乳白，让底面从玻璃里透出来
    const milk = ctx.createLinearGradient(x, y, x + w * 0.34, y + h);
    milk.addColorStop(0, 'rgba(255,255,255,' + f(0.46 * op) + ')');
    milk.addColorStop(0.52, 'rgba(255,255,255,' + f(0.26 * op) + ')');
    milk.addColorStop(1, 'rgba(255,255,255,' + f(0.40 * op) + ')');
    ctx.fillStyle = milk; ctx.fillRect(x, y, w, h);

    // ③ 边缘折射带：玻璃侧面把四周压暗一圈，边界才「厚」
    ctx.save();
    ctx.lineWidth = 30;
    ctx.strokeStyle = 'rgba(22,30,46,' + f(0.075 * op) + ')';
    rr(ctx, x - 15, y - 15, w + 30, h + 30, rad + 15);
    ctx.stroke();
    ctx.restore();

    // ④ 顶部镜面高光
    const specH = Math.min(30, h * 0.48);
    const spec = ctx.createLinearGradient(x, y, x, y + specH);
    spec.addColorStop(0, 'rgba(255,255,255,' + f(0.90 * op) + ')');
    spec.addColorStop(0.40, 'rgba(255,255,255,' + f(0.24 * op) + ')');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec; ctx.fillRect(x, y, w, specH);

    // ⑤ 底缘接触阴影
    const botH = Math.min(16, h * 0.28);
    const bot = ctx.createLinearGradient(x, y + h - botH, x, y + h);
    bot.addColorStop(0, 'rgba(16,24,40,0)');
    bot.addColorStop(1, 'rgba(16,24,40,' + f(0.09 * op) + ')');
    ctx.fillStyle = bot; ctx.fillRect(x, y + h - botH, w, botH);
    ctx.restore();

    // ⑥ 镜面边（左上最强）
    const rim = ctx.createLinearGradient(x, y, x + w, y + h);
    rim.addColorStop(0, 'rgba(255,255,255,1)');
    rim.addColorStop(0.34, 'rgba(255,255,255,0.55)');
    rim.addColorStop(0.68, 'rgba(255,255,255,0.30)');
    rim.addColorStop(1, 'rgba(255,255,255,0.80)');
    ctx.strokeStyle = rim; ctx.lineWidth = 1;
    rr(ctx, x + 0.5, y + 0.5, Math.max(w - 1, 1), Math.max(h - 1, 1), Math.max(rad - 0.5, 0.5));
    ctx.stroke();

    // ⑦ 外沿极淡墨线：白底上镜面边会看不见，用这道线保住轮廓
    ctx.strokeStyle = 'rgba(18,19,26,' + f(0.085 * op) + ')';
    rr(ctx, x + 0.5, y + 0.5, Math.max(w - 1, 1), Math.max(h - 1, 1), Math.max(rad - 0.5, 0.5));
    ctx.stroke();
  };

  // ── 平台标记（24×24 路径，随强调色填充）──
  const LOGOS = {
    steam: 'M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z',
    gplay: 'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
    apple: 'M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z',
    testflight: 'M22 1.6L2.1 9.4c-.9.35-.9 1.62.02 1.94l6.6 2.3 2.32 6.6c.32.9 1.6.9 1.94 0L22 1.6zM22 1.6L10.2 13.2l1.9 6.1L22 1.6z',
    epic: 'M4 2.4h16a1 1 0 0 1 1 1v17.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.4a1 1 0 0 1 1-1zm3.3 3.9v11.4h9.4v-2.8H10.2v-1.7h5.7V9.9h-5.7V8.1h6.5V6.3H7.3z',
    github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
  };
  const _pathCache = {};
  const drawLogo = (ctx, key, x, y, size, color) => {
    const d = LOGOS[key];
    if (!d) return;
    const p = _pathCache[key] || (_pathCache[key] = new Path2D(d));
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
    ctx.fillStyle = color; ctx.fill(p); ctx.restore();
  };

  // ── 微信标记（品牌行用）───────────────────
  const wechatMark = (ctx, x, y, s) => {
    const GREEN = '#07C160', HOLE = '#F2F2F7';
    ctx.save();
    ctx.fillStyle = GREEN;
    ctx.beginPath(); ctx.ellipse(x + s * 0.38, y + s * 0.54, s * 0.34, s * 0.30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.17, y + s * 0.74); ctx.lineTo(x + s * 0.13, y + s * 0.97);
    ctx.lineTo(x + s * 0.37, y + s * 0.84); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.72, y + s * 0.40, s * 0.28, s * 0.25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.90, y + s * 0.56); ctx.lineTo(x + s * 0.98, y + s * 0.74);
    ctx.lineTo(x + s * 0.80, y + s * 0.66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HOLE;
    const dot = (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); };
    dot(x + s * 0.30, y + s * 0.50, s * 0.045);
    dot(x + s * 0.46, y + s * 0.50, s * 0.045);
    dot(x + s * 0.66, y + s * 0.36, s * 0.038);
    dot(x + s * 0.78, y + s * 0.36, s * 0.038);
    ctx.restore();
  };

  // ── 基础绘制 ────────────────────────────────────────────
  const rr = (ctx, x, y, w, h, r) => {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad); ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h); ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  };

  const hex = (c) => String(c || '#007AFF').replace('#', '');
  const rgba = (c, a) => {
    const h = hex(c);
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return 'rgba(' + parseInt(n.slice(0, 2), 16) + ',' + parseInt(n.slice(2, 4), 16) + ',' + parseInt(n.slice(4, 6), 16) + ',' + a + ')';
  };

  const setFont = (ctx, font, color, spacing) => {
    ctx.font = font;
    ctx.fillStyle = color;
    if ('letterSpacing' in ctx) ctx.letterSpacing = (spacing || 0) + 'px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };

  // 逐字符测宽换行：优先在空格/标点处断开，CJK 直接断；保留原文换行
  const wrap = (ctx, text, maxW) => {
    const out = [];
    for (const para of String(text || '').split(/\r?\n/)) {
      if (!para) { out.push(''); continue; }
      let line = '';
      let lastSpace = -1;
      for (const ch of para) {
        const t = line + ch;
        if (ctx.measureText(t).width > maxW && line) {
          if (/[a-zA-Z0-9]/.test(ch) && lastSpace > 0) {
            out.push(line.slice(0, lastSpace));
            line = line.slice(lastSpace + 1) + ch;
          } else {
            out.push(line);
            line = ch === ' ' ? '' : ch;
          }
          lastSpace = -1;
        } else {
          line = t;
          if (ch === ' ') lastSpace = line.length - 1;
        }
      }
      out.push(line);
    }
    return out;
  };

  const clip = (s, n) => (String(s || '').length > n ? String(s).slice(0, n - 1) + '\u2026' : String(s || ''));

  // 按可用宽度裁切（数字、日期这类不能按字数衡量）
  const clipW = (ctx, text, maxW) => {
    let t = String(text == null ? '' : text);
    if (ctx.measureText(t).width <= maxW) return t;
    while (t.length > 1 && ctx.measureText(t + '\u2026').width > maxW) t = t.slice(0, -1);
    return t + '\u2026';
  };

  // 字号自适应：从 size 逐级缩到 minSize，仍放不下再交给 clipW
  const fitFont = (ctx, text, maxW, size, minSize, weight, color, spacing) => {
    let s = size;
    for (; s > minSize; s -= 1) {
      setFont(ctx, weight + ' ' + s + 'px ' + F, color, spacing);
      if (ctx.measureText(String(text == null ? '' : text)).width <= maxW) return s;
    }
    setFont(ctx, weight + ' ' + s + 'px ' + F, color, spacing);
    return s;
  };

  const dashedDot = (ctx, x, cy, color, size) => {
    ctx.beginPath(); ctx.arc(x + size / 2, cy, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  };

  // ── 图像与二维码 ────────────────────────────────────────
  const loadImage = (url) => new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
      GM_xmlhttpRequest({
        method: 'GET', url: url, responseType: 'blob',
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
      const holder = document.createElement('div');
      new QRCode(holder, { text: url, width: 220, height: 220, colorDark: '#1D1D1F', colorLight: '#FFFFFF', correctLevel: QRCode.CorrectLevel.M });
      setTimeout(() => {
        const c = holder.querySelector('canvas');
        if (c) return resolve(c);
        const im = holder.querySelector('img');
        if (im) {
          const nc = document.createElement('canvas');
          nc.width = nc.height = 220;
          const x = nc.getContext('2d');
          const ni = new Image();
          ni.onload = () => { x.drawImage(ni, 0, 0, 220, 220); resolve(nc); };
          ni.onerror = () => resolve(null);
          ni.src = im.src;
        } else resolve(null);
      }, 600);
    } catch (e) { resolve(null); }
  });

  const cover = (ctx, img, x, y, s, r) => {
    ctx.save();
    rr(ctx, x, y, s, s, r); ctx.clip();
    const sc = Math.max(s / img.width, s / img.height);
    const w = img.width * sc, h = img.height * sc;
    ctx.drawImage(img, x + (s - w) / 2, y + (s - h) / 2, w, h);
    ctx.restore();
  };

  // ── 版块：每个函数返回占用高度，draw=false 时只测量 ──
  const bHeader = (ctx, y, m, draw) => {
    const h = 32, padX = 14, fh = 30, gh = 13, gap = 7;
    const label = String(m.badge || 'OMNI').toUpperCase();
    setFont(ctx, '700 12px ' + MN, rgba(m.accent, 1), 1.5);
    const tw = ctx.measureText(label).width;
    const hasLogo = !!(m.logo && LOGOS[m.logo]);
    const gw = hasLogo ? gh + gap : 0;
    if (draw) {
      ctx.textAlign = 'left';
      ctx.fillStyle = rgba(m.accent, 0.12);
      rr(ctx, PAD, y, tw + gw + padX * 2, fh, fh / 2); ctx.fill();
      ctx.strokeStyle = rgba(m.accent, 0.18); ctx.lineWidth = 1; ctx.stroke();
      if (hasLogo) drawLogo(ctx, m.logo, PAD + padX, y + fh / 2 - gh / 2, gh, m.accent);
      ctx.fillStyle = m.accent;
      ctx.fillText(label, PAD + padX + gw, y + fh / 2 + 4.4);
    }
    if (m.id) {
      setFont(ctx, '500 12px ' + MN, FAINT, 0);
      const idText = clip(m.id, 34);
      if (draw) {
        ctx.textAlign = 'right';
        ctx.fillText(idText, W - PAD, y + fh / 2 + 4.4);
        ctx.textAlign = 'left';
      }
    }
    return h;
  };

  const bHero = (ctx, y, m, draw) => {
    const iconS = 96, tx = PAD + iconS + 22, maxW = W - PAD - tx;
    const titleFont = '700 33px ' + F;
    setFont(ctx, titleFont, INK, -0.4);
    const titleLines = wrap(ctx, m.title || '', maxW).slice(0, 2);
    setFont(ctx, '500 16px ' + F, SUB, 0);
    const subLine = clip(m.subtitle || '', 40);
    const chips = (m.chips || []).filter(Boolean).slice(0, 4);
    const chipsH = chips.length ? 30 : 0;
    const textH = titleLines.length * 41 + (m.subtitle ? 24 : 0) + (chipsH ? 10 + chipsH : 0);
    const h = Math.max(iconS, textH);

    if (draw) {
      if (m._icon) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
        ctx.fillStyle = '#FFFFFF'; rr(ctx, PAD, y, iconS, iconS, 24); ctx.fill();
        ctx.restore();
        cover(ctx, m._icon, PAD, y, iconS, 24);
      } else {
        const g = ctx.createLinearGradient(PAD, y, PAD + iconS, y + iconS);
        g.addColorStop(0, rgba(m.accent, 0.22)); g.addColorStop(1, rgba(m.accent2 || m.accent, 0.10));
        ctx.fillStyle = g; rr(ctx, PAD, y, iconS, iconS, 24); ctx.fill();
        ctx.strokeStyle = rgba(m.accent, 0.22); ctx.lineWidth = 1; ctx.stroke();
        setFont(ctx, '700 40px ' + F, m.accent, 0);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((m.title || '#').trim().charAt(0).toUpperCase(), PAD + iconS / 2, y + iconS / 2 + 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      }

      let ty = y + 30;
      setFont(ctx, titleFont, INK, -0.4);
      titleLines.forEach((ln, i) => { ctx.fillText(ln, tx, ty + i * 41); });
      if (m.subtitle) {
        setFont(ctx, '500 16px ' + F, SUB, 0);
        ctx.fillText(subLine, tx, ty + (titleLines.length - 1) * 41 + 30);
      }
      if (chips.length) {
        let cx = tx;
        const cy = y + textH - chipsH;
        chips.forEach((c) => {
          setFont(ctx, '500 12.5px ' + F, SUB, 0);
          const w = ctx.measureText(c).width + 24;
          if (cx + w > W - PAD) return;
          glassRect(ctx, cx, cy, w, chipsH, chipsH / 2, { m: m, alpha: 0.92, blur: 10, zoom: 1.1 });
          cx += w + 8;
        });
      }
    }
    return h;
  };

  const bKpis = (ctx, y, m, draw) => {
    const list = (m.kpis || []).filter((k) => k && k.value !== undefined && k.value !== null && k.value !== '');
    if (!list.length) return 0;
    const gap = 14, rows = Math.ceil(list.length / 2), tileH = 104;
    const tw = (W - PAD * 2 - gap) / 2;
    if (draw) {
      list.forEach((k, i) => {
        const full = list.length % 2 === 1 && i === list.length - 1;
        const x = PAD + (full ? 0 : (i % 2) * (tw + gap));
        const ty = y + Math.floor(i / 2) * (tileH + gap);
        const w = full ? W - PAD * 2 : tw;
        glassRect(ctx, x, ty, w, tileH, 20, { m: m });

        setFont(ctx, '600 10.5px ' + MN, FAINT, 1.5);
        ctx.fillText(String(k.label || '').toUpperCase(), x + 18, ty + 24);
        const innerW = w - 36;
        const tone = k.tone === 'accent' ? m.accent : INK;
        fitFont(ctx, k.value, innerW, 30, 20, '700', tone, -0.6);
        ctx.fillText(clipW(ctx, k.value, innerW), x + 18, ty + 62);
        if (k.sub) {
          fitFont(ctx, k.sub, innerW, 11.5, 10, '500', FAINT, 0);
          ctx.fillText(clipW(ctx, k.sub, innerW), x + 18, ty + 84);
        }
      });
    }
    return rows * tileH + (rows - 1) * gap;
  };

  const bSection = (ctx, y, label, draw, accent) => {
    if (draw && label) {
      dashedDot(ctx, PAD, y + 8, accent, 6);
      setFont(ctx, '700 11px ' + MN, SUB, 1.7);
      ctx.fillText(String(label).toUpperCase(), PAD + 14, y + 12);
    }
    return 18;
  };

  const bText = (ctx, y, blk, draw, m) => {
    const yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    const lh = 26, padX = 18, padY = 16;
    setFont(ctx, '400 14.5px ' + F, SUB, 0);
    const innerW = W - PAD * 2 - padX * 2;
    const maxLines = blk.maxLines || 5;
    let lines = wrap(ctx, blk.text, innerW);
    const over = lines.length > maxLines;
    if (over) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = clip(lines[maxLines - 1] + '\u2026', lines[maxLines - 1].length + 1);
    }
    const boxH = lines.length * lh + padY * 2 - 8;
    if (draw) {
      glassRect(ctx, PAD, yy - 4, W - PAD * 2, boxH, 22, { m: m });
      setFont(ctx, '400 14.5px ' + F, SUB, 0);
      lines.forEach((ln, i) => ctx.fillText(ln, PAD + padX, yy + padY + 4 + i * lh));
    }
    return yy - y + boxH + 2;
  };

  const bChips = (ctx, y, blk, draw, m) => {
    let yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    const items = (blk.items || []).filter(Boolean).slice(0, blk.max || 14);
    const h = 30, gap = 8;
    let cx = PAD, row = 0;
    if (draw) {
      items.forEach((it) => {
        setFont(ctx, '500 12.5px ' + F, SUB, 0);
        const w = ctx.measureText(it).width + 26;
        if (cx + w > W - PAD) { cx = PAD; row += 1; }
        const cy = yy + row * (h + gap);
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        rr(ctx, cx, cy, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = SUB; ctx.fillText(it, cx + 13, cy + 19.5);
        cx += w + gap;
      });
    } else {
      items.forEach((it) => {
        setFont(ctx, '500 12.5px ' + F, SUB, 0);
        const w = ctx.measureText(it).width + 26;
        if (cx + w > W - PAD) { cx = PAD; row += 1; }
        cx += w + gap;
      });
    }
    return yy - y + (row + 1) * h + row * gap + 2;
  };

  const bBars = (ctx, y, blk, draw, m) => {
    let yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    const items = (blk.items || []).filter((i) => i && i.pct !== undefined).slice(0, 6);
    if (!items.length) return yy - y;
    const barH = 10, barW = W - PAD * 2;
    if (draw) {
      let bx = PAD;
      items.forEach((it) => {
        const w = Math.max(barW * (parseFloat(it.pct) / 100), 6);
        ctx.fillStyle = it.color || m.accent;
        ctx.fillRect(bx, yy, w, barH);
        bx += w;
      });
      ctx.save();
      rr(ctx, PAD, yy, barW, barH, barH / 2); ctx.clip();
      ctx.restore();
      // 圆角遮罩：重绘一次带裁剪的版本
      ctx.save();
      rr(ctx, PAD, yy, barW, barH, barH / 2); ctx.clip();
      ctx.clearRect(PAD, yy, barW, barH);
      let bx2 = PAD;
      items.forEach((it) => {
        const w = Math.max(barW * (parseFloat(it.pct) / 100), 6);
        ctx.fillStyle = it.color || m.accent;
        ctx.fillRect(bx2, yy, w, barH);
        bx2 += w;
      });
      ctx.restore();
    }
    let ly = yy + barH + 24;
    let lx = PAD;
    if (draw) {
      items.forEach((it) => {
        setFont(ctx, '500 12px ' + F, SUB, 0);
        const nameW = ctx.measureText(it.name).width;
        setFont(ctx, '500 11.5px ' + MN, FAINT, 0);
        const pctW = ctx.measureText(it.pct + '%').width;
        const need = 8 + 6 + nameW + 6 + pctW;
        if (lx + need > W - PAD) { lx = PAD; ly += 24; }
        dashedDot(ctx, lx, ly - 4, it.color || m.accent, 9);
        setFont(ctx, '500 12px ' + F, SUB, 0);
        ctx.fillText(it.name, lx + 15, ly);
        setFont(ctx, '500 11.5px ' + MN, FAINT, 0);
        ctx.fillText(it.pct + '%', lx + 15 + nameW + 6, ly);
        lx += need + 18;
      });
    } else {
      items.forEach((it) => {
        setFont(ctx, '500 12px ' + F, SUB, 0);
        const nameW = ctx.measureText(it.name).width;
        setFont(ctx, '500 11.5px ' + MN, FAINT, 0);
        const pctW = ctx.measureText(it.pct + '%').width;
        const need = 8 + 6 + nameW + 6 + pctW;
        if (lx + need > W - PAD) { lx = PAD; ly += 24; }
        lx += need + 18;
      });
    }
    return ly - y + 6;
  };

  const bList = (ctx, y, blk, draw, m) => {
    let yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    const items = (blk.items || []).filter(Boolean);
    const max = blk.max || 6;
    const show = items.slice(0, max);
    const rowH = 44;
    if (draw && show.length) {
      glassRect(ctx, PAD, yy, W - PAD * 2, show.length * rowH, 22, { m: m });
      show.forEach((it, i) => {
        const ry = yy + i * rowH;
        if (i > 0) {
          ctx.strokeStyle = LINE; ctx.beginPath();
          ctx.moveTo(PAD + 18, ry); ctx.lineTo(W - PAD - 18, ry); ctx.stroke();
        }
        setFont(ctx, '600 11px ' + MN, FAINT, 0.5);
        ctx.fillText(String(i + 1).padStart(2, '0'), PAD + 18, ry + 27);
        setFont(ctx, '500 13.5px ' + F, INK, 0);
        ctx.fillText(clip(it.name, blk.nameMax || 34), PAD + 54, ry + 27);
        if (it.value) {
          setFont(ctx, '600 13px ' + MN, it.tone === 'accent' ? m.accent : SUB, 0);
          ctx.textAlign = 'right';
          ctx.fillText(clip(it.value, 18), W - PAD - 18, ry + 27);
          ctx.textAlign = 'left';
        }
      });
    }
    let h = yy - y + show.length * rowH;
    if (items.length > show.length) {
      if (draw) {
        setFont(ctx, '500 11.5px ' + F, FAINT, 0);
        ctx.fillText('+ ' + (items.length - show.length) + ' more', PAD + 4, yy + show.length * rowH + 20);
      }
      h += 22;
    }
    return h + 2;
  };

  const bQr = (ctx, y, m, draw) => {
    if (!m._qr) return 0;
    const tile = 172, inner = 140, tx = (W - tile) / 2;
    if (draw) {
      ctx.save();
      ctx.shadowColor = 'rgba(16,24,40,0.12)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#FFFFFF'; rr(ctx, tx, y, tile, tile, 24); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = LINE; ctx.lineWidth = 1; rr(ctx, tx, y, tile, tile, 24); ctx.stroke();
      ctx.save();
      rr(ctx, tx + (tile - inner) / 2, y + (tile - inner) / 2, inner, inner, 12); ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(m._qr, tx + (tile - inner) / 2, y + (tile - inner) / 2, inner, inner);
      ctx.restore();
    }
    let h = tile;
    if (m.qrLabel) {
      if (draw) {
        setFont(ctx, '500 11px ' + MN, FAINT, 0.6);
        ctx.textAlign = 'center';
        ctx.fillText(clip(m.qrLabel, 54), W / 2, y + tile + 22);
        ctx.textAlign = 'left';
      }
      h += 30;
    }
    return h;
  };

  const bFooter = (ctx, y, m, draw) => {
    const h = 46;
    if (draw) {
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(PAD, y + 0.5); ctx.lineTo(W - PAD, y + 0.5); ctx.stroke();
      wechatMark(ctx, PAD, y + 17, 16);
      setFont(ctx, '650 12.5px ' + F, INK, 0.2);
      ctx.fillText(m.brand || 'MiniiOS', PAD + 24, y + 30);
      setFont(ctx, '500 11px ' + MN, FAINT, 0.4);
      ctx.textAlign = 'right';
      ctx.fillText(m.stamp || '', W - PAD, y + 30);
      ctx.textAlign = 'left';
    }
    return h;
  };

  // ── 背景 ────────────────────────────────────────────────
  // ── 壁纸：玻璃身后要真的有色可折 ────────────────────────
  const wallpaper = (ctx, H, m) => {
    // 纯色底面：不要渐变，玻璃的「透」靠后面玻璃层自己的乳白与边缘折射带表达
    ctx.save();
    ctx.fillStyle = '#EDEEF3';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  };

  // ── 主流程 ──────────────────────────────────────────────
  const render = async (model) => {
    const m = Object.assign({}, model);
    m.accent = m.accent || '#007AFF';
    m.accent2 = m.accent2 || m.accent;

    const [icon, qr] = await Promise.all([
      loadImage(m.icon),
      m.qr ? genQR(m.qr) : Promise.resolve(null)
    ]);
    m._icon = icon; m._qr = qr;

    // 量高
    const probe = document.createElement('canvas').getContext('2d');
    let y = PAD;
    const steps = [];
    const push = (name, fn, gap) => { steps.push({ name: name, fn: fn, gap: gap }); };

    push('header', (c, yy, d) => bHeader(c, yy, m, d), 26);
    push('hero', (c, yy, d) => bHero(c, yy, m, d), 26);
    push('rule', (c, yy, d) => { if (d) { c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(PAD, yy); c.lineTo(W - PAD, yy); c.stroke(); } return 0; }, 22);
    push('kpis', (c, yy, d) => bKpis(c, yy, m, d), (m.kpis && m.kpis.length ? 26 : 0));

    (m.blocks || []).forEach((blk, bi) => {
      if (!blk || (!blk.text && (!blk.items || !blk.items.length))) return;
      const nm = (blk.type || 'text') + ':' + (blk.label || bi);
      if (blk.type === 'chips') push(nm, (c, yy, d) => bChips(c, yy, blk, d, m), 18);
      else if (blk.type === 'bars') push(nm, (c, yy, d) => bBars(c, yy, blk, d, m), 18);
      else if (blk.type === 'list') push(nm, (c, yy, d) => bList(c, yy, blk, d, m), 18);
      else push(nm, (c, yy, d) => bText(c, yy, blk, d, m), 18);
    });

    if (m._qr) push('qr', (c, yy, d) => bQr(c, yy, m, d), 24);
    push('footer', (c, yy, d) => bFooter(c, yy, m, d), 0);

    const plan = [];
    for (const s of steps) {
      const h = s.fn(probe, y, false);
      plan.push({ name: s.name, y: Math.round(y), h: Math.round(h), gap: s.gap });
      y += h + s.gap;
    }
    const H = Math.max(Math.ceil(y + PAD - 12), 420);
    OmniCard._plan = plan;
    OmniCard._height = H;

    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = H;
    const ctx = cvs.getContext('2d');
    const wallCvs = document.createElement('canvas');
    wallCvs.width = W; wallCvs.height = H;
    wallpaper(wallCvs.getContext('2d'), H, m);
    _wall = wallCvs; _wallH = H;
    ctx.drawImage(_wall, 0, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
    rr(ctx, 0.5, 0.5, W - 1, H - 1, R); ctx.stroke();

    ctx.save();
    rr(ctx, 0, 0, W, H, R); ctx.clip();
    y = PAD;
    for (const s of steps) { y += s.fn(ctx, y, true) + s.gap; }
    ctx.restore();

    return cvs;
  };

  const save = (cvs, filename) => new Promise((resolve) => {
    cvs.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename || 'ShareCard.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve(true);
    }, 'image/png');
  });

  const copy = async (cvs) => {
    try {
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        return true;
      }
    } catch (e) { console.warn('[OmniCard] clipboard failed:', e); }
    return false;
  };

  return { render: render, save: save, copy: copy, loadImage: loadImage, genQR: genQR, W: W };
})();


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
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#2C7BE5',
        accent2: '#6FB1FC',
        accentDark: '#5AA9FF',
        accentDark2: '#8FD0FF',
        extra: `
        /* Steam：折扣行与抢先体验标签的圆角化 */
        .metric .content-span .discount-badge { vertical-align: 3px; }
        .metric .content-span .original-price { margin-left: 4px; }
        `
      });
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
      const split = (v) => String(v || '').split(/[,，、/|]/).map((s) => s.trim()).filter(Boolean);
      const chips = split(data.genres).slice(0, 3);
      const blocks = [];
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 4 });
      if (data.languages) blocks.push({ type: 'chips', label: '支持语言', items: split(data.languages), max: 10 });
      if (data.publisher || data.releaseDate || data.platforms) {
        blocks.push({ type: 'text', label: '发行信息', text: [data.publisher, data.releaseDate, data.platforms].filter(Boolean).join(' · '), maxLines: 2 });
      }
      return OmniCard.render({
        badge: 'Steam',
        id: data.appId ? 'APPID ' + data.appId : '',
        icon: data.headerImageUrl,
        title: data.name,
        subtitle: data.developer,
        chips: chips,
        accent: '#2C7BE5',
        accent2: '#6FB1FC',
        kpis: [
          { label: '玩家评价', value: data.reviewScoreDisplay || '—', sub: data.reviewCount ? data.reviewCount + ' 条评测' : '', tone: 'accent' },
          { label: '价格', value: data.isFree ? '免费' : (data.priceDisplay || '—'), sub: data.onSale && data.originalPrice ? '原价 ' + data.originalPrice : '' },
          { label: '成就', value: data.achievementCount != null ? String(data.achievementCount) : '—' },
          { label: 'DLC', value: data.dlcCount != null ? String(data.dlcCount) : '—' }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'steam',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${data.name || 'SteamGame'}_ShareCard.png`);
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
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u751f\u6210\u5931\u8d25</span>`;
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u5e93\u52a0\u8f7d\u4e2d...</span>`;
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
            if (span) span.textContent = ok ? '\u5df2\u590d\u5236' : '\u4e0d\u652f\u6301';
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
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#12A150',
        accent2: '#34C759',
        accentDark: '#34C759',
        accentDark2: '#7EE787',
        extra: `
        /* Google Play：星级、促销价签 */
        .metric .star-rating { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
        .metric .star-rating .star { color: #FF9F0A; font-size: 13px; letter-spacing: 1.5px; line-height: 1; }
        :host(.dark) .metric .star-rating .star { color: #FFD60A; }
        .sale-badge {
          display: inline-flex; align-items: center; padding: 2px 8px; margin-right: 6px;
          background: var(--pos-soft); color: var(--pos);
          border-radius: var(--r-chip);
          font-size: 10.5px; font-weight: 700; letter-spacing: .02em; vertical-align: 2px;
        }
        `
      });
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
                  <label>链接 (悬停手机扫码)</label>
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
      const blocks = [];
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 4 });
      if (data.whatsNew) blocks.push({ type: 'text', label: '新功能', text: data.whatsNew, maxLines: 3 });
      if (data.iapInfo) blocks.push({ type: 'text', label: '应用内购买', text: data.iapInfo, maxLines: 2 });
      return OmniCard.render({
        badge: 'Google Play',
        id: data.appId ? 'PKG ' + data.appId : '',
        icon: data.iconUrl,
        title: data.name,
        subtitle: data.developer,
        chips: [data.category, data.contentRating].filter(Boolean),
        accent: '#12A150',
        accent2: '#34C759',
        kpis: [
          { label: '评分', value: data.ratingDisplay || '—', sub: data.ratingCount ? data.ratingCount + ' 条评价' : '', tone: 'accent' },
          { label: '安装量', value: data.installs || '—' },
          { label: '版本', value: data.version || '—', sub: data.lastUpdated ? '更新 ' + data.lastUpdated : '' },
          { label: '价格', value: data.isFree ? '免费' : (data.priceDisplay || '—'), sub: data.onSale && data.originalPrice ? '原价 ' + data.originalPrice : '' }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'gplay',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${data.name || 'GooglePlayApp'}_ShareCard.png`);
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
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          qrCanvasHolder.innerHTML = ttPolicy ? ttPolicy.createHTML('<span style="font-size:10px;color:#ff3b30;">生成失败</span>') : '<span style="font-size:10px;color:#ff3b30;">生成失败</span>';
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = ttPolicy ? ttPolicy.createHTML('<span style="font-size:10px;color:#ff3b30;">库加载中...</span>') : '<span style="font-size:10px;color:#ff3b30;">库加载中...</span>';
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
            if (span) span.textContent = ok ? '已复制' : '不支持';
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
 
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null, customLink: null };
 
  const Utils = {
    clean: (val) => String(val || '').replace(/\s+/g, ' ').trim(),
    escapeHtml: (val) => String(val ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]),
    copy: async (text) => { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; } await navigator.clipboard.writeText(text); },
    icons: {
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      rantbase: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M10 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm7 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm-7 5.5s1.5 1.5 4 1.5 4-1.5 4-1.5"/>',
      telegram: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2L11 13"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'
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
        // 新版 App Store 用 Svelte 渲染：简介放在无标题的 section.shelf 里，
        // 正文由 .multiline-clamp__text 承载（视觉上折叠，textContent 仍是全文）
        const junkHead = /privacy|accessib|information|隐私|辅助功能|信息/i;
        const main = document.querySelector('main') || document.body;
        for (const sec of main.querySelectorAll('section, .shelf')) {
          const head = Utils.clean(sec.querySelector('h1, h2, h3')?.textContent);
          if (head && (skipRe.test(head) || junkHead.test(head))) continue;
          const node = sec.querySelector('.multiline-clamp__text, .we-clamp__text, p');
          const txt = Utils.clean(node?.textContent);
          if (txt.length >= 80 && !isReviewContent(txt)) return txt.length > 300 ? txt.slice(0, 297) + '...' : txt;
        }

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

        // 部分区域仍会内嵌 ld+json / shoebox 缓存，作为第二来源
        const fromJson = () => {
          const pick = (obj) => {
            if (!obj || typeof obj !== 'object') return '';
            const d = obj.description;
            if (typeof d === 'string' && Utils.clean(d).length > 20) return d;
            if (d && typeof d === 'object' && typeof d.standard === 'string') return d.standard;
            return '';
          };
          for (const sc of document.querySelectorAll('script[type="application/ld+json"]')) {
            try {
              const j = JSON.parse(sc.textContent || '');
              const roots = Array.isArray(j) ? j : [j];
              for (const node of roots) {
                const pool = [node].concat(Array.isArray(node['@graph']) ? node['@graph'] : []);
                for (const item of pool) {
                  const t = pick(item);
                  if (t) return t;
                }
              }
            } catch (e) { /* 单个脚本解析失败不影响其它来源 */ }
          }
          for (const sc of document.querySelectorAll('script[id^="shoebox-media-api-cache"]')) {
            const m = (sc.textContent || '').match(/"description"\s*:\s*"((?:[^"\\]|\\.){40,})"/);
            if (m) { try { return JSON.parse('"' + m[1] + '"'); } catch (e) {} }
          }
          return '';
        };
        const jsonDesc = Utils.clean(fromJson());
        if (jsonDesc.length > 20) return jsonDesc.length > 300 ? jsonDesc.slice(0, 297) + '...' : jsonDesc;

        // 最后兜底：全页找最长的正文段落（不再限制 3000 字上限）
        let best = '';
        for (const el of main.querySelectorAll('p, span')) {
          const sec = el.closest('section');
          const head = Utils.clean(sec?.querySelector('h1, h2, h3')?.textContent);
          if (head && (skipRe.test(head) || junkHead.test(head))) continue;
          const t = Utils.clean(el.textContent);
          if (t.length > best.length && t.length >= 120 && !isReviewContent(t)) best = t;
        }
        if (best) return best.length > 300 ? best.slice(0, 297) + '...' : best;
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };
 
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#007AFF',
        accent2: '#5AC8FA',
        accentDark: '#0A84FF',
        accentDark2: '#64D2FF',
        extra: `
        /* App Store：最低价、比价入口、自定义链接、内购清单 */
        .metric .lowest-display-box {
          display: block; margin-top: 6px; padding-top: 6px;
          border-top: 1px dashed var(--line-strong);
          font-size: 11px; font-weight: 500; line-height: 1.45; color: var(--warn);
          padding-right: 26px;
        }
        .price-smart-link {
          right: 8px; top: 8px; width: 24px; height: 24px; border-radius: 8px;
          color: var(--accent); background: var(--accent-soft);
        }
        .price-smart-link:hover { background: var(--accent); color: var(--accent-on); }

        .metric.full-width.custom-link-card { padding-right: 0; }
        .custom-link-card { display: flex; gap: 8px; align-items: center; }
        .custom-link-card > div { min-width: 0; flex: 1 1 auto; }
        .custom-link-input {
          display: block; width: 100%; min-width: 0; height: 34px; padding: 0 12px;
          border: 1px solid var(--line); border-radius: 10px;
          background: var(--field); color: var(--ink);
          font-family: var(--mono); font-size: 11.5px; letter-spacing: .01em; outline: none;
          transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
        }
        .custom-link-input:focus { border-color: var(--accent); background: var(--card-bg-hi); box-shadow: 0 0 0 3px var(--accent-soft); }
        .custom-link-input::placeholder { color: var(--ink-faint); }
        .custom-link-btn {
          flex: 0 0 auto; width: 34px; height: 34px; padding: 0; display: grid; place-items: center;
          color: var(--accent); background: var(--accent-soft); border: 0; border-radius: 10px; cursor: pointer;
          transition: background-color .18s ease, color .18s ease, transform .15s ease;
        }
        .custom-link-btn:hover { background: var(--accent); color: var(--accent-on); }
        .custom-link-btn:active { transform: scale(.94); }
        .custom-link-btn svg { width: 13px; height: 13px; display: block; }

        .memo-card { display: flex; flex-direction: column; gap: 8px; padding: 12px 13px 13px !important; }
        .memo-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
        .memo-count { font-family: var(--mono); font-size: 9px; letter-spacing: .04em; color: var(--ink-faint); font-variant-numeric: tabular-nums; }
        .memo-input {
          display: block; width: 100%; min-width: 0; min-height: 68px; max-height: 150px; padding: 9px 12px;
          border: 1px solid var(--line); border-radius: 10px; resize: vertical;
          background: var(--field); color: var(--ink);
          font-family: var(--sans); font-size: 12.5px; line-height: 1.55; outline: none;
          transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
        }
        .memo-input:focus { border-color: var(--accent); background: var(--card-bg-hi); box-shadow: 0 0 0 3px var(--accent-soft); }
        .memo-input::placeholder { color: var(--ink-faint); }

        .custom-link-card:hover .custom-qr-popup { opacity: 1; transform: none; pointer-events: auto; }
        .custom-qr-popup {
          position: absolute; right: 0; bottom: calc(100% + 10px); z-index: 30;
          width: 148px; padding: 9px; background: var(--paper-2);
          border: 1px solid var(--line); border-radius: 16px;
          box-shadow: 0 24px 48px -20px rgba(0,0,0,.45), 0 2px 8px rgba(0,0,0,.12);
          opacity: 0; transform: translateY(6px) scale(.97); pointer-events: none;
          transition: opacity .2s ease, transform .2s ease;
        }
        .custom-qr-popup.qr-active { opacity: 1; transform: none; pointer-events: auto; }

        .iap-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
        .iap-list li {
          display: grid; grid-template-columns: 20px 1fr auto 22px; align-items: center; gap: 8px;
          padding: 9px 10px; border-radius: 11px;
          background: var(--card-bg); border: 1px solid var(--line);
          transition: border-color .18s ease, background-color .18s ease;
        }
        .iap-list li:hover { border-color: var(--line-strong); background: var(--card-bg-hi); }
        .iap-list li:last-child { margin-bottom: 0; }
        .iap-list .index { font-family: var(--mono); font-size: 10px; font-weight: 600; color: var(--ink-faint); }
        .iap-list .iap-name { font-size: 11.5px; font-weight: 500; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .iap-list .iap-price { font-size: 11.5px; font-weight: 650; color: var(--ink); font-variant-numeric: tabular-nums; }
        `
      });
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
                  <label>精简链接 (悬停手机扫码)</label>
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
              <div class="metric full-width memo-card">
                <div class="memo-head">
                  <label>备注</label>
                  <span class="memo-count" data-memo-count>0 / 200</span>
                </div>
                <textarea class="memo-input" rows="3" maxlength="200" placeholder="写一句备注，会同步到导出的卡片"></textarea>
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
      const iap = (data.iapItems || []).map((it) => ({ name: it.name, value: it.price }));
      const blocks = [];
      if (iap.length) blocks.push({ type: 'list', label: 'App 内购买项目', items: iap, max: 6 });
      if (data.compatibility) blocks.push({ type: 'text', label: '兼容性', text: data.compatibility, maxLines: 2 });
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 3 });
      const memo = (typeof STATE !== 'undefined' && STATE.memo) || data.memo || '';
      if (memo) blocks.push({ type: 'text', label: '备注', text: memo, maxLines: 5 });
      return OmniCard.render({
        badge: 'App Store',
        id: data.appId ? 'ID ' + data.appId : '',
        icon: data.iconUrl,
        title: data.name,
        subtitle: data.developer,
        chips: [data.category, data.size].filter(Boolean),
        accent: '#007AFF',
        accent2: '#5AC8FA',
        kpis: [
          { label: '评分', value: data.ratingScore || '—', sub: data.ratingCount ? data.ratingCount + ' 个评分' : '', tone: 'accent' },
          { label: '价格', value: data.price || '—' },
          { label: '内购', value: data.hasIap ? (iap.length ? iap.length + ' 项' : '有') : '无' },
          { label: '语言', value: (String(data.languages || '').split(/[,，、]/).filter(Boolean).length || '—') + (String(data.languages || '').trim() ? ' 种' : '') }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'apple',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${data.name || 'App'}_ShareCard.png`);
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
      themeBtn.addEventListener('click', () => ThemeManager.toggle(host));
 
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));
 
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
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">生成失败</span>`;
          console.error("本地二维码渲染失败: ", e);
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">库加载中...</span>`;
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
            if (spanEl) spanEl.textContent = ok ? '已复制' : '不支持';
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
            customQrPopup?.classList.add('qr-active');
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

      // ── 备注：写进卡片「简介」下方的自定义文本框 ──
      const memoInput = shadow.querySelector('.memo-input');
      const memoCounter = shadow.querySelector('[data-memo-count]');
      if (memoInput) {
        STATE.memo = STATE.memo || '';
        memoInput.value = STATE.memo;
        const syncMemo = () => {
          STATE.memo = memoInput.value.trim().slice(0, 200);
          if (memoCounter) memoCounter.textContent = memoInput.value.length + ' / 200';
        };
        memoInput.addEventListener('input', syncMemo);
        syncMemo();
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
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#FF9500',
        accent2: '#FFCC00',
        accentDark: '#FFB340',
        accentDark2: '#FFD60A',
        extra: `
        /* TestFlight：邀请状态徽标 */
        .beta-badge {
          display: inline-flex; align-items: center; margin-top: 6px; padding: 2px 9px;
          border-radius: var(--r-chip); background: var(--accent-soft); color: var(--accent);
          font-size: 9.5px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase;
        }
        .beta-badge.active { background: var(--pos-soft); color: var(--pos); }
        .beta-badge.full, .beta-badge.not-accepting { background: var(--warn-soft); color: var(--warn); }
        .beta-badge.expired, .beta-badge.ended { background: var(--neg-soft); color: var(--neg); }
        `
      });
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
      const blocks = [];
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 3 });
      if (data.whatToTest) blocks.push({ type: 'text', label: '测试要点', text: data.whatToTest, maxLines: 4 });
      return OmniCard.render({
        badge: 'TestFlight',
        id: data.bundleId || '',
        icon: data.iconUrl,
        title: data.name,
        subtitle: data.developer,
        chips: [data.betaStatus, data.category, data.platforms].filter(Boolean),
        accent: '#FF9500',
        accent2: '#FFCC00',
        kpis: [
          { label: '版本', value: data.version || '—', sub: data.build ? 'Build ' + data.build : '', tone: 'accent' },
          { label: '邀请码', value: data.joinCode || '—' },
          { label: '最低系统', value: data.minimumOS || '—', sub: data.appSize || '' },
          { label: '最近更新', value: data.lastUpdated || '—' }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'testflight',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${data.name || 'TestFlight'}_ShareCard.png`);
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
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // QR Code
      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u751F\u6210\u5931\u8D25</span>`;
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u5E93\u52A0\u8F7D\u4E2D...</span>`;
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
            if (span) span.textContent = ok ? '\u5DF2\u590D\u5236' : '\u4E0D\u652F\u6301';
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
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#5B5CF0',
        accent2: '#8E7CFF',
        accentDark: '#8E8BFF',
        accentDark2: '#B7B0FF',
        extra: `
        /* Epic：追加内容清单 */
        .dlc-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
        .dlc-list li {
          display: grid; grid-template-columns: 20px 1fr; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: 10px;
          background: var(--card-bg); border: 1px solid var(--line);
        }
        .dlc-list li:last-child { margin-bottom: 0; }
        .dlc-list .index { font-family: var(--mono); font-size: 10px; font-weight: 600; color: var(--ink-faint); }
        .dlc-list .dlc-name { font-size: 11.5px; font-weight: 500; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        `
      });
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
      const split = (v) => String(v || '').split(/[,，、/|]/).map((s) => s.trim()).filter(Boolean);
      const dlc = (data.dlcItems || []).map((it) => ({ name: typeof it === 'string' ? it : it.name }));
      const blocks = [];
      if (dlc.length) blocks.push({ type: 'list', label: '追加内容', items: dlc, max: 5 });
      if (data.genres) blocks.push({ type: 'chips', label: '类型', items: split(data.genres), max: 8 });
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 3 });
      return OmniCard.render({
        badge: 'Epic Games',
        id: data.platform || '',
        icon: data.iconUrl,
        title: data.name,
        subtitle: data.developer,
        chips: [data.ageRating, data.publisher].filter(Boolean),
        accent: '#5B5CF0',
        accent2: '#8E7CFF',
        kpis: [
          { label: '价格', value: data.isFree ? '免费' : (data.priceDisplay || '—'), sub: data.onSale && data.originalPrice ? '原价 ' + data.originalPrice : '', tone: 'accent' },
          { label: '折扣', value: data.onSale ? (data.discount || '促销中') : '—' },
          { label: '成就', value: data.achievementCount != null ? String(data.achievementCount) : '—' },
          { label: '发行', value: data.releaseDate || '—' }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'epic',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${data.name || 'EpicGame'}_ShareCard.png`);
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
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      // QR Code
      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u751f\u6210\u5931\u8d25</span>`;
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">\u5e93\u52a0\u8f7d\u4e2d...</span>`;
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
            if (span) span.textContent = ok ? '\u5df2\u590d\u5236' : '\u4e0d\u652f\u6301';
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
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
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
    },
    toggle(hostElement) { STATE.isDarkMode = !STATE.isDarkMode; GM_setValue(CONFIG.STORAGE_THEME_KEY, STATE.isDarkMode); this.apply(hostElement); },
    apply(hostElement) { if (STATE.isDarkMode) hostElement.classList.add('dark'); else hostElement.classList.remove('dark'); }
  };

  // ══════════════════════════════════════════════
  // Module 6: View
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#7C5CE6',
        accent2: '#A78BFA',
        accentDark: '#B39CFF',
        accentDark2: '#D4C4FF',
        extra: `
        /* GitHub：主题标签、状态徽标、并排指标、语言构成条 */
        .topic-tag {
          display: inline-flex; align-items: center; padding: 2px 9px;
          border-radius: var(--r-chip); background: var(--accent-soft); color: var(--accent);
          font-size: 10px; font-weight: 600; letter-spacing: .01em;
        }
        .badge-archived, .badge-fork {
          display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--r-chip);
          font-size: 9.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
        }
        .badge-archived { background: var(--warn-soft); color: var(--warn); }
        .badge-fork { background: var(--info-soft); color: var(--info); }

        .metric-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
        .metric-pair > .metric { background: transparent; border: 0; box-shadow: none; padding: 0; }
        .metric-pair > .metric + .metric { padding-left: 12px; border-left: 1px solid var(--line); margin-left: 10px; }
        .metric-pair > .metric:only-child { padding-left: 0; border-left: 0; margin-left: 0; }

        .lang-bar {
          display: flex; height: 8px; width: 100%; border-radius: 99px; overflow: hidden;
          background: var(--field); margin: 2px 0 8px;
        }
        .lang-bar-seg { height: 100%; }
        .lang-legend { display: flex; flex-wrap: wrap; gap: 6px 10px; }
        .lang-legend-item {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10.5px; font-weight: 500; color: var(--ink-sub); letter-spacing: .01em;
        }
        .lang-dot { width: 8px; height: 8px; border-radius: 3px; flex: 0 0 auto; }
        `
      });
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
                  <label>链接 (悬停手机扫码)</label>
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
      const COLORS = { 'JavaScript': '#F1E05A', 'TypeScript': '#3178C6', 'HTML': '#E34C26', 'CSS': '#563D7C', 'Python': '#3572A5', 'Shell': '#89E051', 'Go': '#00ADD8', 'Rust': '#DEA584', 'Java': '#B07219', 'C++': '#F34B7D', 'C': '#8E8E93', 'Ruby': '#701516', 'PHP': '#4F5D95', 'Swift': '#F05138', 'Kotlin': '#A97BFF', 'Dart': '#00B4AB', 'Vue': '#41B883' };
      const langs = Object.entries(data.languages || {})
        .sort((a, b) => parseFloat(b[1]) - parseFloat(a[1]))
        .slice(0, 5)
        .map(([name, pct]) => ({ name: name, pct: parseFloat(pct).toFixed(1), color: COLORS[name] || '#A1A1A6' }));
      const blocks = [];
      if (langs.length) blocks.push({ type: 'bars', label: '语言构成', items: langs });
      if (data.topics && data.topics.length) blocks.push({ type: 'chips', label: '主题', items: data.topics, max: 8 });
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 3 });
      const meta = [data.latestReleaseTag ? 'Release ' + data.latestReleaseTag : '', data.lastCommitDate ? '最近提交 ' + data.lastCommitDate : ''].filter(Boolean).join(' · ');
      if (meta) blocks.push({ type: 'text', label: '仓库动态', text: meta, maxLines: 2 });
      return OmniCard.render({
        badge: 'GitHub',
        id: (data.owner ? data.owner + '/' : '') + (data.name || ''),
        icon: data.ownerAvatar,
        title: data.name || data.owner,
        subtitle: data.owner,
        chips: [data.license, data.isArchived ? 'Archived' : '', data.isFork ? 'Fork' : ''].filter(Boolean),
        accent: '#7C5CE6',
        accent2: '#A78BFA',
        kpis: [
          { label: 'Stars', value: data.stars != null ? String(data.stars) : '—', sub: data.watchers ? 'Watch ' + data.watchers : '', tone: 'accent' },
          { label: 'Forks', value: data.forks != null ? String(data.forks) : '—', sub: data.size || '' },
          { label: 'Issues', value: data.openIssues != null ? String(data.openIssues) : '—' },
          { label: 'Created', value: data.createdAt || '—' }
        ],
        blocks: blocks,
        qr: data.pageUrl,
        qrLabel: data.pageUrl,
        brand: 'MiniiOS',
        logo: 'github',
        stamp: new Date().toISOString().slice(0, 10)
      });
    },

    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },

    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, `${(data.owner || 'repo')}_${(data.name || '')}_ShareCard.png`);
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
      shadow.querySelector('.theme-toggle').addEventListener('click', () => ThemeManager.toggle(host));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => { launcher.hidden = true; panel.hidden = false; });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0));

      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrCanvasHolder, { text: data.pageUrl, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        } catch (e) {
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#cf222e;">生成失败</span>`;
        }
      } else if (qrCanvasHolder) {
        qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#cf222e;">库加载中...</span>`;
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
            if (span) span.textContent = ok ? '已复制' : '不支持';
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

