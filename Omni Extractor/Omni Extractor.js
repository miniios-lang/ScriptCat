// ==UserScript==
// @name               Omni Extractor
// @name:en            Omni Extractor
// @name:zh-CN         Omni Extractor
// @name:zh-TW         Omni Extractor
// @name:ja            Omni Extractor
// @name:ko            Omni Extractor
// @namespace          shanye
// @version            2026.12.23
// @description        【脚本分类：工具 / 网页信息提取】七合一元数据提取器 —— Steam · Google Play · App Store · TestFlight · Epic Games · GitHub + 任意网页一键成卡。自动识别页面并提取完整元数据（名称、开发者、发行商、价格、折扣、优惠截止、评分、截图、语言、成就、DLC、发行日期等），生成 Apple 风格浮动面板与 Canvas 分享卡片（含二维码），支持文本/JSON 一键复制、图片复制与导出、中英自动翻译、深浅主题切换、备注与自定义链接；各平台独立 IIFE 作用域按域名自动路由，互不干扰。版本 2026.12.15 · 许可 MIT。
// @description:en     [Category: Utility / Web Metadata Extraction] 7-in-1 metadata extractor — Steam, Google Play, App Store, TestFlight, Epic Games, GitHub + one-click card for any web page. Auto-detects the page and extracts full metadata (name, developer, publisher, price, discount, sale end date, ratings, screenshots, languages, achievements, DLC, release date, etc.), renders an Apple-style floating panel and a Canvas share card with QR code; supports text/JSON copy, image copy & export, automatic EN→ZH translation, dark/light theme, memo and custom link; each platform runs in its own isolated IIFE scope with hostname-based routing. Version 2026.12.15 · License MIT.
// @description:zh-TW  【腳本分類：工具 / 網頁資訊擷取】七合一元數據提取器 —— Steam · Google Play · App Store · TestFlight · Epic Games · GitHub + 任意網頁一鍵成卡。自動識別頁面並提取完整元數據（名稱、開發者、發行商、價格、折扣、優惠截止、評分、截圖、語言、成就、DLC、發行日期等），生成 Apple 風格浮動面板與 Canvas 分享卡片（含二維碼），支援文字/JSON 一鍵複製、圖片複製與匯出、中英自動翻譯、深淺主題切換、備註與自訂連結；各平台獨立 IIFE 作用域按網域自動路由，互不干擾。版本 2026.12.15 · 授權 MIT。
// @description:ja     【カテゴリ：ツール / Web 情報抽出】7-in-1 メタデータ抽出ツール —— Steam · Google Play · App Store · TestFlight · Epic Games · GitHub + 任意ページをワンクリックでカード化。ページを自動検出し、名前・開発者・出版社・価格・割引・セール終了日・評価・スクリーンショット・言語・実績・DLC・リリース日などの完全なメタデータを抽出。Apple スタイルのフローティングパネルと QR コード付き Canvas 共有カードを生成し、テキスト/JSON コピー、画像のコピーと書き出し、日英自動翻訳、ダーク/ライトテーマ、メモとカスタムリンクに対応。各プラットフォームはホスト名ベースのルーティングで独立した IIFE スコープで動作。バージョン 2026.12.15 · ライセンス MIT。
// @description:ko     [분류: 도구 / 웹 정보 추출] 7-in-1 메타데이터 추출기 —— Steam · Google Play · App Store · TestFlight · Epic Games · GitHub + 모든 웹 페이지 원클릭 카드. 페이지를 자동 감지하여 이름, 개발자, 퍼블리셔, 가격, 할인, 할인 종료일, 평점, 스크린샷, 언어, 업적, DLC, 출시일 등 전체 메타데이터를 추출하고, Apple 스타일 플로팅 패널과 QR 코드가 포함된 Canvas 공유 카드를 생성합니다. 텍스트/JSON 복사, 이미지 복사 및 내보내기, 한중 자동 번역, 다크/라이트 테마, 메모 및 사용자 지정 링크를 지원하며, 각 플랫폼은 호스트명 기반 라우팅으로 독립 IIFE 스코프에서 실행됩니다. 버전 2026.12.15 · 라이선스 MIT.
// @author             shanye
// @category           工具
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
// @match        *://*/*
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
// @connect      cdn.jsdelivr.net
// @connect      avatars.githubusercontent.com
// @connect      *
// @connect      fanyi-api.baidu.com
// @connect      tmt.tencentcloudapi.com
// @connect      transmart.qq.com
// @connect      edge.microsoft.com
// @connect      api-edge.cognitive.microsofttranslator.com
// @run-at       document-idle
// @noframes
// @license      MIT
// ==/UserScript==

// ════════════════════════════════════════════════════════════════════════════
//  Omni Extractor — 内置说明文档（随脚本分发；完整版见同目录「Omni Extractor 说明.md」）
// ════════════════════════════════════════════════════════════════════════════
//  脚本分类：工具 / 网页信息提取（用户脚本 · Tampermonkey / ScriptCat / Violentmonkey）
//  版本号  ：2026.12.15
//  许可协议：MIT
//  作者    ：shanye
//  运行时机：document-idle
//
//  【一句话】在 Steam / Google Play / App Store / TestFlight / Epic Games / GitHub 的
//            商品/仓库页自动提取完整元数据，生成 Apple 风格浮动面板与可导出的分享卡片
//            （含二维码）；在其它任意 http(s) 网页提供「一键成卡」。
//
//  【支持站点与提取内容】
//    · Steam        store.steampowered.com/app/*          评分、价格与折扣、开发者、发行商、平台、
//                                                       发布日期、成就、DLC、类型、支持语言、
//                                                       简介、详细介绍、精简链接
//    · Google Play  play.google.com/store/{apps,games}/details*
//                                                       评分、价格、安装量、开发者、版本、内容分级、
//                                                       系统要求、最近更新、应用内购买、简介、更新内容
//    · App Store    apps.apple.com/*/app/*                评分、价格、全球最低价、最低兼容系统、
//                                                       App 内购买列表、类别、大小、语言、介绍、
//                                                       RantBase 真实口碑
//    · TestFlight   testflight.apple.com/join/*           平台、版本、类别、名额状态、大小、发布日期、
//                                                       介绍、测试内容、内测链接
//    · Epic Games   store.epicgames.com/*/p/*            价格、折扣、优惠截止、平台、开发者、发行商、
//                                                       发布日期、年龄分级、成就、简介、DLC 列表
//                                                       （购买/结算/账号页与 iframe 内不弹面板）
//    · GitHub       github.com/*/*                        Stars、Forks、Watching、Issues、许可证、贡献者、
//                                                       大小、创建与最近活动、Release、语言构成、
//                                                       描述、README 摘要、克隆链接
//    · 任意网页      其余 http(s) 页面                     OG / JSON-LD / 正文 → 标题、摘要、正文摘录、
//                                                       作者、发布与更新时间、语言、阅读时长、
//                                                       页面元素统计（图片/链接数）
//
//  【面板与交互】
//    · 右下角悬浮按钮（launcher）展开/收起面板；面板顶部「刷新」「关闭」；Esc 全局收起。
//    · 底部按钮：文本/JSON 格式切换 + 复制信息、复制图片、导出图片、切换深浅主题。
//    · 每个指标右侧的复制按钮可单独复制该字段；「精简链接」悬停（移动端点击）显示二维码。
//    · 备注（≤200 字）与自定义链接：填写后导出的分享卡片会附带备注文本，二维码指向自定义链接。
//    · 通用网页卡片默认只显示悬浮按钮，点击后才提取并展开；平台面板抽取完成后自动展开。
//
//  【分享卡片】1125×2436 PNG（iPhone X @3x），含品牌头、图标标题、指标卡、文本/键值/标签/
//            列表/语言条区块、二维码与日期戳；复制走「剪贴板 → 系统分享面板 → 长按保存」降级链。
//
//  【字体】面板、分享卡片与兜底提示统一走 Apple 字体栈 OMNI_FONT_SANS / OMNI_FONT_MONO：
//          SF Pro Display（拉丁 / 数字）→ SF Pro SC、PingFang SC（中文）→ SF Mono（等宽）；
//          非 Apple 设备由 OmniFont 从 jsDelivr 预取 Apple 官方 woff2（ArrayBuffer + FontFace，
//          macOS / iOS 自带 PingFang SC 故跳过中文下载，首屏最多等待 4 秒），面板与导出 PNG 的字形、字重完全一致。
//
//  【翻译】英文内容自动译为中文；引擎顺序 百度 → 腾讯云 TMT → 腾讯交互翻译 → 微软 Edge → Google，
//          其中 腾讯交互翻译 / 微软 Edge / Google 免密钥恒可用，未配密钥的引擎自动跳过；
//          失败自动降级、每引擎重试 1 次、连续失败 2 次熔断 60 秒、结果缓存 300 条；
//          中文占比过高或文本过短自动跳过，译文与原文相同则回退原文。
//
//  【配置】左下角齿轮打开配置面板（保存后即时生效，无需刷新）：
//    · GitHub Personal Access Token（仅 public_repo）→ API 限额 60 次/小时 提升到 5000 次/小时
//    · 百度翻译 appid/secret、腾讯云 TMT SecretId/SecretKey、引擎启用顺序、超时与重试
//      （腾讯交互翻译 / 微软 Edge / Google 免密钥，无需填写）
//    · GM 存储键：omni_github_config / omni_translate_config / omni_export_format /
//                 <平台>_extractor_theme（深浅主题）/ appstore_lowest_<appId>（30 分钟缓存）
//    · sessionStorage：ghApiCache:*（5 分钟）、ghHtmlStats:*（10 分钟）、
//                      omni_memo:<url>、omni_link:<url>
//
//  【结构】顶层共享模块：TRANSLATE_CONFIG / GITHUB_CONFIG / applyStoredConfig / OmniTranslator /
//          OMNI_FONT / OmniFont / OmniExporter / OmniConfig / OmniDesign / OmniCard / OmniTheme / OmniPanelFallback /
//          OmniMemo / OmniLink / wrapCardMemo / wrapCardLink；每个平台一个独立 IIFE：
//          Module 1 CONFIG → 2 STATE → 3 Utils → 4 Extractor → 5 ThemeManager → 6 View →
//          7 ShareCard → 8 InteractionController → 9 CoreBridge → 10 PageObserver；
//          末尾 IIFE 负责 Esc 收起、aria-label 补全与备注/自定义链接注入。
//
//  【注意事项】
//    · @match *://*/* 使脚本在所有页面运行：非内置站点只会出现一个「一键成卡」悬浮按钮；
//      平台面板与通用卡片通过 BUILTIN 名单互斥，不会同时出现。
//    · iframe 内不注入（Epic、通用卡片均跳过）；Epic 购买/结算页会主动撤掉面板。
//    · 跨域请求全部走 GM_xmlhttpRequest，@connect 含通配 *。
//    · Google Play 依赖页面内嵌 ds:N 索引路径，站点改版可能失效；Epic 未取到 offer 时
//      价格/折扣/优惠截止可能缺失；GitHub 未填 Token 易触发限流（内置熔断 + DOM/HTML 兜底）。
//    · 抽取或渲染异常时统一显示「解析失败」兜底面板（OmniPanelFallback）。
// ════════════════════════════════════════════════════════════════════════════


// ============================================================
// 统一字体层 OmniFont — 面板 / 分享卡片 / 兜底提示共用一套 Apple 字体栈
//   · 栈：SF Pro Display（拉丁与数字）→ SF Pro SC（中文，即 Apple PingFang SC）
//         → -apple-system / PingFang SC / Hiragino Sans GB / 微软雅黑
//   · 非 Apple 设备从 jsDelivr 取 Apple 官方 SF Pro / PingFang woff2，用
//     ArrayBuffer + FontFace 注入 document.fonts：不写 <style>、不受页面 CSP 限制、
//     也不会像 CSS @font-face 直连 apple.com 那样被防盗链 404。
//   · macOS / iOS 自带 PingFang SC，跳过中文下载；Windows / Linux / Android 补齐三套字族。
//   · 首屏最多等 READY_MS 毫秒，超时先以回退字体渲染，字体到位后自动替换。
// ============================================================
const OMNI_FONT_SANS = '"SF Pro Display", "SF Pro SC", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Helvetica, Arial, "Microsoft YaHei", sans-serif';
const OMNI_FONT_MONO = '"SF Mono", "SFMono-Regular", ui-monospace, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

const OmniFont = (function () {
  'use strict';

  const READY_MS = 3000;
  const BASE = 'https://cdn.jsdelivr.net/npm';
  const FACES = [
    // SF Pro Display · 拉丁字母 / 数字 / 标点（Apple 官方 woff2 副本）
    { family: 'SF Pro Display', weight: '400', url: BASE + '/sf-pro@1.0.4/font/woff2/sf-pro-display_regular.woff2' },
    { family: 'SF Pro Display', weight: '500', url: BASE + '/sf-pro@1.0.4/font/woff2/sf-pro-display_medium.woff2' },
    { family: 'SF Pro Display', weight: '600', url: BASE + '/sf-pro@1.0.4/font/woff2/sf-pro-display_semibold.woff2' },
    { family: 'SF Pro Display', weight: '650', url: BASE + '/sf-pro@1.0.4/font/woff2/sf-pro-display_semibold.woff2' },
    { family: 'SF Pro Display', weight: '700', url: BASE + '/sf-pro@1.0.4/font/woff2/sf-pro-display_bold.woff2' },
    // SF Pro SC · 中文（Apple PingFang SC；拉丁仍优先走 Display）
    { family: 'SF Pro SC', weight: '400', url: BASE + '/@minicdn/webfonts-pingfang@0.1.0-beta/fonts/SF-Pro-SC/v1/PingFangSC-Regular.woff2' },
    { family: 'SF Pro SC', weight: '500', url: BASE + '/@minicdn/webfonts-pingfang@0.1.0-beta/fonts/SF-Pro-SC/v1/PingFangSC-Medium.woff2' },
    { family: 'SF Pro SC', weight: '600', url: BASE + '/@minicdn/webfonts-pingfang@0.1.0-beta/fonts/SF-Pro-SC/v1/PingFangSC-Semibold.woff2' },
    { family: 'SF Pro SC', weight: '650', url: BASE + '/@minicdn/webfonts-pingfang@0.1.0-beta/fonts/SF-Pro-SC/v1/PingFangSC-Semibold.woff2' },
    // SF Mono · 等宽标签与错误信息
    { family: 'SF Mono', weight: '400', url: BASE + '/sf-mono@1.0.0/sfmono-regular-webfont.woff2' },
    { family: 'SF Mono', weight: '500', url: BASE + '/sf-mono@1.0.0/sfmono-medium-webfont.woff2' },
    { family: 'SF Mono', weight: '600', url: BASE + '/sf-mono@1.0.0/sfmono-semibold-webfont.woff2' }
  ];
  const PLATFORM = /^(store\.steampowered\.com|play\.google\.com|apps\.apple\.com|testflight\.apple\.com|store\.epicgames\.com|github\.com)$/i;

  const buffers = Object.create(null);   // URL → Promise<ArrayBuffer>
  const faces = Object.create(null);     // 字重|URL → Promise<boolean>
  let started = null;

  const canInject = () => typeof document !== 'undefined' && !!document.fonts && typeof FontFace === 'function';

  // 个别脚本管理器会忽略 responseType，把二进制回成字符串，这里统一成 ArrayBuffer
  const toBuffer = (value) => {
    if (!value) return null;
    if (typeof value === 'string') {
      const bytes = new Uint8Array(value.length);
      for (let i = 0; i < value.length; i++) bytes[i] = value.charCodeAt(i) & 255;
      return bytes.buffer;
    }
    if (value instanceof ArrayBuffer) return value;
    if (ArrayBuffer.isView(value)) return value.buffer;
    return null;
  };

  const fetchBuffer = (url) => {
    if (buffers[url]) return buffers[url];
    buffers[url] = new Promise((resolve, reject) => {
      const fail = (why) => reject(new Error('[OmniFont] ' + why + ' ' + url));
      if (typeof GM_xmlhttpRequest === 'function') {
        try {
          GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            responseType: 'arraybuffer',
            timeout: 20000,
            onload: (r) => {
              const body = toBuffer(r && r.response);
              if (r.status >= 200 && r.status < 300 && body) resolve(body);
              else fail('HTTP ' + r.status);
            },
            onerror: () => fail('network'),
            ontimeout: () => fail('timeout')
          });
        } catch (e) { fail((e && e.message) || e); }
        return;
      }
      if (typeof fetch === 'function') {
        fetch(url, { mode: 'cors', credentials: 'omit', cache: 'force-cache' })
          .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
          .then(resolve, (e) => fail((e && e.message) || e));
        return;
      }
      fail('no transport');
    });
    return buffers[url];
  };

  const inject = (spec) => {
    const key = spec.weight + '|' + spec.url;
    if (faces[key]) return faces[key];
    faces[key] = (async () => {
      try {
        const buffer = await fetchBuffer(spec.url);
        const face = new FontFace(spec.family, buffer, { weight: spec.weight, style: 'normal' });
        await face.load();
        document.fonts.add(face);
        return true;
      } catch (e) {
        console.warn('[OmniFont] 字体加载失败：', spec.url, (e && e.message) || e);
        return false;
      }
    })();
    return faces[key];
  };

  const ensure = () => {
    if (started) return started;
    if (!canInject()) { started = Promise.resolve(false); return started; }
    started = (async () => {
      // 不能用 document.fonts.check() 探测：Chrome 对未安装的字族同样返回 true。
      // macOS / iOS 自带 PingFang SC（及 Hiragino Sans GB），其余设备一律补齐。
      const apple = /Mac|iPhone|iPad|iPod/.test((navigator.platform || '') + ' ' + (navigator.userAgent || ''));
      const todo = FACES.filter((f) => f.family !== 'SF Pro SC' || !apple);
      // 并发 3：中文 woff2 单文件近 900KB，并发过高反而拖慢首屏
      const queue = todo.slice();
      await Promise.all([0, 1, 2].map(async () => {
        while (queue.length) { await inject(queue.shift()); }
      }));
      return true;
    })();
    return started;
  };

  const ready = (timeout) => Promise.race([
    ensure(),
    new Promise((resolve) => setTimeout(() => resolve(false), timeout || READY_MS))
  ]);

  // 平台页提前预取：面板注入时字体已就位，避免中文由宋体/雅黑闪变
  try {
    if (PLATFORM.test(location.hostname)) {
      if (document.readyState === 'complete') setTimeout(ensure, 0);
      else window.addEventListener('load', () => setTimeout(ensure, 0), { once: true });
    }
  } catch (e) { /* 忽略 */ }

  return { ensure: ensure, ready: ready, sans: OMNI_FONT_SANS, mono: OMNI_FONT_MONO };
})();

// ============================================================
// 翻译配置 — 多引擎可选（主: 百度 | 替补A: 腾讯云TMT | 免密钥: 腾讯交互翻译 / 微软 Edge | 兜底: Google）
// ============================================================
// 【密钥申请】
//   百度   → https://fanyi-api.baidu.com 通用文本翻译，标准版免费不限字符
//   腾讯云 → https://console.cloud.tencent.com/tmt 开通机器翻译；
//            密钥在 https://console.cloud.tencent.com/cam/capi（SecretId/SecretKey）
//   腾讯交互翻译 transmart → 免密钥（POST https://transmart.qq.com/api/imt，国内可达）
//   微软 Edge 翻译        → 免密钥（先 GET https://edge.microsoft.com/translate/auth 取 JWT，
//                           再调 api-edge.cognitive.microsofttranslator.com，Token 缓存 ~9 分钟）
//   Google → 免密钥（海外环境可达，国内大概率被墙，仅作兜底）
// 【引擎启用顺序】engines 数组从上到下依次尝试，失败自动降级到下一个
//   'baidu'     → 百度（需 appid + secret）
//   'tencent'   → 腾讯云 TMT（需 secretId + secretKey）
//   'transmart' → 腾讯交互翻译（免密钥，恒可用）
//   'edge'      → 微软 Edge 翻译（免密钥，恒可用）
//   'google'    → Google 免费接口（免密钥，恒可用）
//   未配置密钥的引擎会自动跳过（transmart / edge / google 除外）
// 【切换策略】strategy: 'sequential' = 按顺序自动降级（当前唯一支持）
// 【超时/重试】timeouts 各引擎超时(ms)；retries 各引擎失败后在本引擎内的重试次数（之后才降级）
const TRANSLATE_CONFIG = {
  engines: ['baidu', 'tencent', 'transmart', 'edge', 'google'],
  strategy: 'sequential',
  baidu: { appid: '', secret: '' },
  tencent: { secretId: '', secretKey: '' },
  timeouts: { baidu: 8000, tencent: 8000, transmart: 8000, edge: 10000, google: 8000 },
  retries: { baidu: 1, tencent: 1, transmart: 1, edge: 1, google: 1 }
};

// 引擎清单与配置结构版本：新增免密钥引擎时提升版本号。
// 旧版存储（没有 enginesVersion 字段）在下次加载时把新引擎补进启用顺序，
// 插在 google 之前以保持 google 兜底；已存过新版配置的用户则完全尊重其勾选。
const TRANSLATE_ENGINE_ORDER = ['baidu', 'tencent', 'transmart', 'edge', 'google'];
const TRANSLATE_NEW_ENGINES = ['transmart', 'edge'];
const TRANSLATE_SCHEMA_VERSION = 2;
const mergeNewEngines = (list) => {
  const have = (Array.isArray(list) ? list : []).filter((e) => TRANSLATE_ENGINE_ORDER.indexOf(e) >= 0);
  const missing = TRANSLATE_NEW_ENGINES.filter((e) => have.indexOf(e) < 0);
  if (!missing.length) return have.length ? have : TRANSLATE_ENGINE_ORDER.slice();
  const gi = have.indexOf('google');
  if (gi < 0) return have.concat(missing);
  return have.slice(0, gi).concat(missing, have.slice(gi));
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
      if (Array.isArray(t.engines)) {
        TRANSLATE_CONFIG.engines = (t.enginesVersion >= TRANSLATE_SCHEMA_VERSION) ? t.engines.slice() : mergeNewEngines(t.engines);
      }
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
// 语言检测 + 英译中(含中文标点修正) + 多引擎(百度/腾讯云/腾讯交互翻译/微软Edge/Google)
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

  // 长文本按标点切段，避免超过接口上限、也避免签名和请求体不一致
  const splitForApi = (text, limit) => {
    const src = String(text || '');
    if (src.length <= limit) return [src];
    const out = [];
    let rest = src;
    while (rest.length > limit) {
      let cut = rest.lastIndexOf('\n', limit);
      if (cut < limit * 0.6) cut = rest.lastIndexOf('. ', limit);
      if (cut < limit * 0.6) cut = limit;
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut).replace(/^\s+/, '');
    }
    if (rest) out.push(rest);
    return out;
  };

  // —— 引擎 1: 百度翻译开放平台（国内可达，需 APPID + 密钥 + MD5 签名）——
  // 关键：sign = md5(appid + q + salt + secret)，这里的 q 必须是实际 POST 出去的那段文本
  const translateBaidu = async (text, timeout) => {
    if (typeof GM_xmlhttpRequest !== 'function') return { ok: false, error: 'GM_xmlhttpRequest 不可用' };
    const { appid, secret } = TRANSLATE_CONFIG.baidu;
    if (!appid || !secret) return { ok: false, error: '未配置 appid/secret' };

    const once = (q) => new Promise((resolve) => {
      const salt = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      let sign = '';
      try { if (typeof md5 === 'function') sign = md5(appid + q + salt + secret); } catch (e) { sign = ''; }
      if (!sign) return resolve({ ok: false, error: 'md5 库未加载' });
      const body = new URLSearchParams({ q: q, from: 'auto', to: 'zh', appid: appid, salt: salt, sign: sign }).toString();
      GM_xmlhttpRequest({
        method: 'POST',
        url: 'https://fanyi-api.baidu.com/api/trans/vip/translate',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        data: body,
        timeout: timeout || 8000,
        onload: (resp) => {
          try {
            const j = JSON.parse(resp.responseText);
            if (j.error_code) return resolve({ ok: false, error: '错误 ' + j.error_code + ' ' + j.error_msg });
            const result = (j.trans_result || []).map((r) => r.dst || '').join('');
            return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
          } catch (e) { resolve({ ok: false, error: '解析失败' }); }
        },
        onerror: () => resolve({ ok: false, error: '网络错误' }),
        ontimeout: () => resolve({ ok: false, error: '超时' })
      });
    });

    const chunks = splitForApi(text, 1200);
    const out = [];
    for (const part of chunks) {
      const r = await once(part);
      if (!r.ok) return r;
      out.push(r.text);
    }
    return { ok: true, text: out.join('\n') };
  };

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
          SourceText: text.slice(0, 1800), Source: 'auto', Target: 'zh', ProjectId: 0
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
      url: `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text.slice(0, 800))}`,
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

  // —— 引擎 4: 腾讯交互翻译 transmart（免密钥；国内可达）——
  // text_list 本身支持多段，这里仍按上限分片逐段请求，失败时能定位到具体分段。
  const translateTransmart = async (text, timeout) => {
    if (typeof GM_xmlhttpRequest !== 'function') return { ok: false, error: 'GM_xmlhttpRequest 不可用' };

    const once = (q) => new Promise((resolve) => {
      const payload = {
        header: { fn: 'basic_translation', client_key: 'browser-chrome-110.0.0-MiniiOS' },
        type: 'plain',
        model_category: 'normal',
        source: { lang: 'en', text_list: [q] },
        target: { lang: 'zh' }
      };
      GM_xmlhttpRequest({
        method: 'POST',
        url: 'https://transmart.qq.com/api/imt',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        data: JSON.stringify(payload),
        timeout: timeout || 8000,
        onload: (resp) => {
          if (resp.status && (resp.status < 200 || resp.status >= 300)) {
            return resolve({ ok: false, error: 'HTTP ' + resp.status });
          }
          try {
            const j = JSON.parse(resp.responseText);
            const list = (j && j.translations) || [];
            const result = list.map((it) => {
              if (typeof it === 'string') return it;
              return (it && (it.trans_text || it.text || it.dst)) || '';
            }).join('');
            return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
          } catch (e) { resolve({ ok: false, error: '解析失败' }); }
        },
        onerror: () => resolve({ ok: false, error: '网络错误' }),
        ontimeout: () => resolve({ ok: false, error: '超时' })
      });
    });

    const chunks = splitForApi(text, 1200);
    const out = [];
    for (const part of chunks) {
      const r = await once(part);
      if (!r.ok) return r;
      out.push(r.text);
    }
    return { ok: true, text: out.join('\n') };
  };

  // —— 引擎 5: 微软 Edge 翻译（免密钥；先换 JWT 再翻译，Token 缓存 ~9 分钟）——
  const _edgeAuth = { token: '', exp: 0 };
  const EDGE_TOKEN_TTL = 540000; // 9 分钟（官方 Token 有效期 10 分钟，留 1 分钟余量）
  const fetchEdgeToken = (timeout) => new Promise((resolve) => {
    if (_edgeAuth.token && Date.now() < _edgeAuth.exp) return resolve({ ok: true, token: _edgeAuth.token });
    GM_xmlhttpRequest({
      method: 'GET',
      url: 'https://edge.microsoft.com/translate/auth',
      timeout: timeout || 8000,
      onload: (resp) => {
        if (resp.status && (resp.status < 200 || resp.status >= 300)) {
          return resolve({ ok: false, error: '取 Token 失败 HTTP ' + resp.status });
        }
        const token = String(resp.responseText || '').trim();
        if (!token || token.length < 40) return resolve({ ok: false, error: 'Token 为空' });
        _edgeAuth.token = token;
        _edgeAuth.exp = Date.now() + EDGE_TOKEN_TTL;
        resolve({ ok: true, token: token });
      },
      onerror: () => resolve({ ok: false, error: '取 Token 网络错误' }),
      ontimeout: () => resolve({ ok: false, error: '取 Token 超时' })
    });
  });

  const translateEdge = async (text, timeout) => {
    if (typeof GM_xmlhttpRequest !== 'function') return { ok: false, error: 'GM_xmlhttpRequest 不可用' };

    const once = (q) => new Promise((resolve) => {
      (async () => {
        const tk = await fetchEdgeToken(timeout);
        if (!tk.ok) return resolve(tk);
        GM_xmlhttpRequest({
          method: 'POST',
          url: 'https://api-edge.cognitive.microsofttranslator.com/translate?api-version=3.0&from=en&to=zh-Hans',
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'Authorization': 'Bearer ' + tk.token
          },
          data: JSON.stringify([{ Text: q }]),
          timeout: timeout || 10000,
          onload: (resp) => {
            // 401/403：Token 失效 → 清缓存，交给外层重试机制重新取 Token
            if (resp.status === 401 || resp.status === 403) {
              _edgeAuth.token = ''; _edgeAuth.exp = 0;
              return resolve({ ok: false, error: 'Token 失效 HTTP ' + resp.status });
            }
            if (resp.status && (resp.status < 200 || resp.status >= 300)) {
              return resolve({ ok: false, error: 'HTTP ' + resp.status });
            }
            try {
              const j = JSON.parse(resp.responseText);
              const first = Array.isArray(j) ? j[0] : null;
              const t = first && first.translations && first.translations[0];
              const result = (t && (t.text || t.trans_text)) || '';
              return result ? resolve({ ok: true, text: result }) : resolve({ ok: false, error: '返回空结果' });
            } catch (e) { resolve({ ok: false, error: '解析失败' }); }
          },
          onerror: () => resolve({ ok: false, error: '网络错误' }),
          ontimeout: () => resolve({ ok: false, error: '超时' })
        });
      })();
    });

    const chunks = splitForApi(text, 1800);
    const out = [];
    for (const part of chunks) {
      const r = await once(part);
      if (!r.ok) return r;
      out.push(r.text);
    }
    return { ok: true, text: out.join('\n') };
  };

  const ENGINE_HANDLERS = {
    baidu: translateBaidu,
    tencent: translateTencent,
    transmart: translateTransmart,
    edge: translateEdge,
    google: translateGoogle
  };
  const ENGINE_LABELS = {
    baidu: '百度',
    tencent: '腾讯云',
    transmart: '腾讯交互翻译',
    edge: '微软 Edge',
    google: 'Google'
  };
  // 免密钥引擎：无需任何配置，恒可用
  const KEYLESS_ENGINES = ['transmart', 'edge', 'google'];

  // 过滤出可用引擎（transmart / edge / google 无需密钥恒可用；未知引擎名一律丢弃）
  const getEnabledEngines = () => (TRANSLATE_CONFIG.engines || TRANSLATE_ENGINE_ORDER).filter((name) => {
    if (!ENGINE_HANDLERS[name]) return false;
    if (KEYLESS_ENGINES.indexOf(name) >= 0) return true;
    if (name === 'baidu') return !!(TRANSLATE_CONFIG.baidu.appid && TRANSLATE_CONFIG.baidu.secret);
    if (name === 'tencent') return !!(TRANSLATE_CONFIG.tencent.secretId && TRANSLATE_CONFIG.tencent.secretKey);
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
      console.warn('[OmniTranslator] 没有可用引擎：请配置百度/腾讯密钥，或至少勾选 transmart / edge / google 之一');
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
          _lastError = '';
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
    _lastError = failures.join(' | ');
    console.warn('[OmniTranslator] 所有引擎均失败: ' + _lastError);
    return { ok: false, text: null, error: 'all engines failed' };
  };

  // 英译中：英文 → 中文(含中文标点修正)；跳过时打印原因便于诊断
  // 翻译结果缓存：同段文本（名称/简介/语言）只翻一次，SPA 重渲染不再重复发请求
  const _trCache = new Map();
  const TR_CACHE_MAX = 300;
  let _lastError = '';
  const auto = async (text) => {
    if (!text || text.length < 3) return text;
    const skip =
      text.length < 6 ? '文本过短(<6字符)'
      : hasChinese(text) / text.length > 0.15 ? '含中文字符较多(视为非英文)'
      : !/[a-zA-Z]{3,}/.test(text) ? '不含英文单词'
      : '';
    if (skip) {
      console.info('[OmniTranslator] 跳过翻译(' + skip + '):', String(text).slice(0, 40));
      return text;
    }
    const cacheKey = String(text);
    if (_trCache.has(cacheKey)) return _trCache.get(cacheKey);
    const result = await translate(text);
    const out = (!result.ok || !result.text || result.text === text) ? text : fixChinesePunctuation(result.text);
    if (_trCache.size >= TR_CACHE_MAX) _trCache.clear();
    _trCache.set(cacheKey, out);
    return out;
  };

  // ── 单引擎自检（配置面板「测试翻译」用）──
  // 直接调用指定引擎的处理器：绕开熔断记忆与结果缓存，一次只测一个平台，
  // 支持传入面板里尚未保存的密钥（临时覆盖 TRANSLATE_CONFIG，结束后原样还原）。
  const testEngine = async (engine, text, override) => {
    const handler = ENGINE_HANDLERS[engine];
    if (!handler) return { ok: false, text: '', error: '未知引擎', ms: 0 };
    const saved = {
      baidu: Object.assign({}, TRANSLATE_CONFIG.baidu),
      tencent: Object.assign({}, TRANSLATE_CONFIG.tencent)
    };
    if (override && override.baidu) Object.assign(TRANSLATE_CONFIG.baidu, override.baidu);
    if (override && override.tencent) Object.assign(TRANSLATE_CONFIG.tencent, override.tencent);
    const timeout = (TRANSLATE_CONFIG.timeouts && TRANSLATE_CONFIG.timeouts[engine]) || 8000;
    const t0 = Date.now();
    let r = null;
    try {
      r = await handler(String(text || ''), timeout);
    } catch (e) {
      r = { ok: false, error: '异常: ' + ((e && e.message) || e) };
    } finally {
      Object.assign(TRANSLATE_CONFIG.baidu, saved.baidu);
      Object.assign(TRANSLATE_CONFIG.tencent, saved.tencent);
    }
    const ms = Date.now() - t0;
    const ok = !!(r && r.ok && r.text);
    return {
      ok: ok,
      text: (r && r.text) || '',
      error: ok ? '' : ((r && r.error) || (r && r.ok ? '返回空结果' : '未知错误')),
      ms: ms
    };
  };

  return {
    isEnglish: isEnglish,
    fixChinesePunctuation: fixChinesePunctuation,
    auto: auto,
    testEngine: testEngine,
    ENGINES: TRANSLATE_ENGINE_ORDER.slice(),
    ENGINE_LABELS: ENGINE_LABELS,
    get lastError() { return _lastError; }
  };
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
    .fmt-toggle {
      display: inline-flex; flex-shrink: 0; align-items: center; gap: 2px;
      padding: 3px; border: 1px solid var(--line);
      border-radius: var(--r-btn); background: var(--field);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.35);
    }
    .fmt-btn {
      border: 0; background: transparent; color: var(--ink-sub);
      height: 38px; padding: 0 9px; border-radius: 9px; cursor: pointer;
      font-family: var(--sans); font-size: 10.5px; font-weight: 600; letter-spacing: .01em; line-height: 1;
      transition: color .18s ease, background-color .18s ease, box-shadow .18s ease;
    }
    .fmt-btn + .fmt-btn { margin-left: 0; border-left: 0; }
    .fmt-btn.active {
      background: linear-gradient(180deg, var(--accent), var(--accent-2));
      color: var(--accent-on);
      box-shadow: 0 6px 14px -8px var(--accent), inset 0 1px 0 rgba(255,255,255,.28);
    }
    .fmt-btn:not(.active):hover { background: var(--card-bg-hi); color: var(--ink); }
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
// ═══════════════════════════════════════════════════════════
// OmniPin · 视口锚定兜底（position:fixed 被祖先劫持时自愈）
// 有的页面在 <html> / <body> 上写 transform / filter / contain / will-change，或者把根元素
// 压成矮内容盒：内部 position:fixed 的包含块就不再是视口，齿轮、悬浮钮、面板、遮罩会整体
// 跑到页面左上角——Google「异常流量 / 人机身份验证」页实测就是这样，齿轮正好盖住
// reCAPTCHA 复选框，验证码点不到。
// 这里不猜原因，只做实测：读元素自身的 computed 偏移（left/right/top/bottom）反推它「本应」
// 所在的视口坐标，量出来不符就改绝对定位 + 文档坐标，滚动 / 缩放 / 显隐 / 尺寸变化时重新对齐。
// 定位正常的页面一个内联样式都不会写，行为完全不变。
// ═══════════════════════════════════════════════════════════
const OmniPin = (function () {
  const SEL = '.fab, .launcher, .panel, .backdrop';
  const DRAGS = ['fab', 'launcher'];   // 这两个悬浮球支持拖动
  const TOL = 2;
  const POS_KEY = 'omni_pin_positions';
  const pinned = new WeakMap();       // 元素 → 复检函数
  const overrides = new WeakMap();    // 元素 → 用户拖到的视口坐标

  // 从样式表里读它「本来」声明的 left/right/top/bottom（css 原值，不受包含块影响）。
  // env()/calc() 里只有 px 项参与计算，按 px 相加，够用且不依赖浏览器实现细节。
  function pxValue(v) {
    if (!v) return null;
    const m = String(v).match(/-?\d+(?:\.\d+)?px/g);
    if (!m) return null;
    const n = m.reduce((a, x) => a + parseFloat(x), 0);
    return isFinite(n) ? n : null;
  }

  function declaredOffsets(el) {
    const out = {};
    const styles = [];
    const spec = (sel) => {
      const id = (sel.match(/#/g) || []).length;
      const cls = (sel.match(/[.:[]/g) || []).length;
      const tag = (sel.match(/(^|[\s>+~,])([a-z][a-z0-9-]*)/gi) || []).length;
      return id * 10000 + cls * 100 + tag;
    };
    const collect = (rule) => {
      if (rule.cssRules && !rule.selectorText) {
        // 媒体查询先判断是否命中，否则会把小屏规则当成当前规则（例如 launcher 的 12px 缩进）
        if (rule.media && rule.media.mediaText) {
          let hit = false;
          try { hit = window.matchMedia(rule.media.mediaText).matches; } catch (e) { hit = false; }
          if (!hit) return;
        }
        for (let i = 0; i < rule.cssRules.length; i++) collect(rule.cssRules[i]);
        return;
      }
      if (!rule.selectorText || !rule.style) return;
      const parts = rule.selectorText.split(',');
      for (let i = 0; i < parts.length; i++) {
        const sel = parts[i].trim();
        if (!sel) continue;
        try { if (el.matches(sel)) { styles.push({ st: rule.style, w: spec(sel) }); return; } } catch (e) {}
      }
    };
    const push = (sheet) => {
      try { for (let i = 0; i < sheet.cssRules.length; i++) collect(sheet.cssRules[i]); } catch (e) {}
    };
    try { for (let i = 0; i < document.styleSheets.length; i++) push(document.styleSheets[i]); } catch (e) {}
    const root = el.getRootNode ? el.getRootNode() : null;
    if (root && root.querySelectorAll) {
      const stys = root.querySelectorAll('style');
      for (let i = 0; i < stys.length; i++) { if (stys[i].sheet) push(stys[i].sheet); }
    }
    styles.sort((a, b) => a.w - b.w);   // 低特异性在前，高特异性覆盖它
    for (let i = 0; i < styles.length; i++) {
      const st = styles[i].st;
      const inset = st.getPropertyValue('inset');
      if (inset && /^0/.test(inset.trim())) { out.left = out.right = out.top = out.bottom = 0; }
      ['left', 'right', 'top', 'bottom'].forEach((prop) => {
        const v = st.getPropertyValue(prop);
        if (!v || v === 'auto') return;
        const n = pxValue(v);
        if (n != null) out[prop] = n;
      });
    }
    return out;
  }

  // 找出让 fixed 失效的祖先：transform / filter / perspective / will-change / contain
  // 都会让它成为 fixed 元素的包含块。找到就说明包围盒不等于视口，需要兜底。
  function hijacker(el) {
    let node = el.parentNode;
    while (node) {
      if (node.nodeType === 11) { node = node.host || null; continue; }  // 穿过 shadow 边界
      if (node.nodeType === 1) {
        let s = null;
        try { s = getComputedStyle(node); } catch (e) { s = null; }
        if (s) {
          if (s.transform && s.transform !== 'none') return node;
          if (s.filter && s.filter !== 'none') return node;
          if (s.perspective && s.perspective !== 'none') return node;
          if (s.willChange && /transform|filter|perspective/.test(s.willChange)) return node;
          if (s.contain && /paint|layout|strict|content/.test(s.contain)) return node;
        }
        if (node === document.documentElement) return null;
      }
      node = node.parentNode;
    }
    return null;
  }

  const readPos = () => {
    try {
      const v = (typeof GM_getValue === 'function') ? GM_getValue(POS_KEY, null) : null;
      return v && typeof v === 'object' ? v : {};
    } catch (e) { return {}; }
  };
  const savePos = (key, val) => {
    try {
      const all = readPos();
      all[key] = val;
      if (typeof GM_setValue === 'function') GM_setValue(POS_KEY, all);
    } catch (e) {}
  };
  const clampXY = (x, y, w, h) => ({
    left: Math.max(0, Math.min(Math.round(x), Math.max(0, window.innerWidth - w))),
    top: Math.max(0, Math.min(Math.round(y), Math.max(0, window.innerHeight - h)))
  });

  // 把「视口坐标」落到元素上：absolute + 文档坐标，滚动时再由监听器补回视口位置
  function commit(el, t) {
    el.style.setProperty('position', 'absolute', 'important');
    el.style.setProperty('right', 'auto', 'important');
    el.style.setProperty('bottom', 'auto', 'important');
    if (t.width != null) el.style.setProperty('width', Math.round(t.width) + 'px', 'important');
    if (t.height != null) el.style.setProperty('height', Math.round(t.height) + 'px', 'important');
    el.style.setProperty('left', (window.scrollX + t.left) + 'px', 'important');
    el.style.setProperty('top', (window.scrollY + t.top) + 'px', 'important');
    for (let i = 0; i < 4; i++) {
      const r2 = el.getBoundingClientRect();
      const dx = t.left - r2.left, dy = t.top - r2.top;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) break;
      const c2 = getComputedStyle(el);
      el.style.setProperty('left', ((parseFloat(c2.left) || 0) + dx) + 'px', 'important');
      el.style.setProperty('top', ((parseFloat(c2.top) || 0) + dy) + 'px', 'important');
    }
  }

  function applyOverride(el) {
    const ov = overrides.get(el);
    if (!ov) return;
    const r = el.getBoundingClientRect();
    const t = clampXY(ov.left, ov.top, r.width, r.height);
    ov.left = t.left; ov.top = t.top;
    if (hijacker(el)) { commit(el, t); return; }
    // 没被劫持：留着 fixed 更省事，滚动时它自己就跟着视口走
    el.style.setProperty('position', 'fixed', 'important');
    el.style.setProperty('right', 'auto', 'important');
    el.style.setProperty('bottom', 'auto', 'important');
    el.style.setProperty('left', t.left + 'px', 'important');
    el.style.setProperty('top', t.top + 'px', 'important');
  }

  function restorePos(el, key) {
    if (overrides.has(el)) return;
    const p = readPos()[key];
    if (!p || typeof p.rx !== 'number' || typeof p.ry !== 'number') return;
    const r = el.getBoundingClientRect();
    const xy = clampXY(p.rx * window.innerWidth, p.ry * window.innerHeight, r.width, r.height);
    overrides.set(el, xy);
    applyOverride(el);
  }

  function attach(sr) {
    if (!sr || sr.__omniPin) return;
    Object.defineProperty(sr, '__omniPin', { value: true, enumerable: false });

    const scan = () => {
      const list = sr.querySelectorAll(SEL);
      for (let i = 0; i < list.length; i++) pin(list[i]);
      for (let i = 0; i < DRAGS.length; i++) {
        const els = sr.querySelectorAll('.' + DRAGS[i]);
        for (let j = 0; j < els.length; j++) {
          draggable(els[j], DRAGS[i]);
          restorePos(els[j], DRAGS[i]);
        }
      }
    };
    scan();
    try {
      // 面板 / 遮罩靠 class 切换显隐，切换后要重新校验；只盯 class，避开自己写的内联样式
      new MutationObserver(scan).observe(sr, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    } catch (e) {}
  }

  function draggable(el, key) {
    if (!el || el.nodeType !== 1 || el.__omniDrag) return;
    Object.defineProperty(el, '__omniDrag', { value: true, enumerable: false });
    el.style.setProperty('touch-action', 'none');
    el.style.setProperty('cursor', 'grab');

    let st = null, moved = false;

    const onDown = (e) => {
      if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
      const r = el.getBoundingClientRect();
      st = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, id: e.pointerId };
      moved = false;
      // 移动/抬起挂在 window 上：拖到元素外面、指针被别的层抢走也收得到
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp, true);
      window.addEventListener('pointercancel', onUp, true);
      window.addEventListener('mouseup', onUp, true);   // 合成事件里可能没有 pointerup
    };
    const onMove = (e) => {
      if (!st) return;
      // 某些合成拖拽只有 mousemove、没有 pointerup：看到按键已松开就当场收尾
      if (e.buttons === 0 && moved) { onUp(e); return; }
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!moved) {
        moved = true;
        el.style.setProperty('cursor', 'grabbing');
        el.style.setProperty('transition', 'none', 'important');
        el.style.setProperty('user-select', 'none');
      }
      if (e.cancelable) e.preventDefault();
      // 位移基于按下时的矩形算，避免边推边修正导致坐标漂移
      overrides.set(el, { left: st.left + dx, top: st.top + dy });
      applyOverride(el);
    };
    const onUp = (e) => {
      if (!st) return;
      const wasMoved = moved;
      st = null;
      moved = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      window.removeEventListener('mouseup', onUp, true);
      el.style.removeProperty('transition');
      el.style.removeProperty('user-select');
      el.style.setProperty('cursor', 'grab');
      if (!wasMoved) return;
      const ov = overrides.get(el);
      if (ov) {
        savePos(key, { rx: ov.left / Math.max(1, window.innerWidth), ry: ov.top / Math.max(1, window.innerHeight) });
      }
      // 吞掉拖动结束时那次 click，避免拖一下就弹面板
      const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      el.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', swallow, true), 400);
    };

    el.addEventListener('pointerdown', onDown);
  }

  function pin(el) {
    if (!el || el.nodeType !== 1) return;
    const prev = pinned.get(el);
    if (prev) { try { prev(); } catch (e) {} return; }
    const cb = hijacker(el);

    let anchors = null, queued = false;
    const runningAnim = () => {
      try { return el.getAnimations ? el.getAnimations().some((a) => a.playState === 'running') : false; } catch (e) { return false; }
    };
    const settleAnim = () => {
      try { el.getAnimations().forEach((a) => { if (a.playState === 'running') a.finish(); }); } catch (e) {}
    };
    const visible = () => el.isConnected && (el.offsetWidth || el.offsetHeight || el.getClientRects().length);

    const check = () => {
      if (overrides.get(el)) { applyOverride(el); return; }
      if (!cb) return;         // 包含块就是视口：fixed 正常，一个内联样式都不写
      if (!anchors) { ensureAnchors(0); return; }
      apply();
    };
    pinned.set(el, check);

    if (!cb) return;           // 无劫持：只有拖动坐标才需要落到元素上，check 里已处理

    // 用「相对包含块的四边距离」还原它本来的设计意图（例如齿轮：左 20、下 22）。
    // 优先读样式表里的声明值，读不到才退回实测。
    const capture = () => {
      const d = declaredOffsets(el);
      const r = el.getBoundingClientRect();
      const c = cb.getBoundingClientRect();
      const mL = Math.max(0, Math.round(r.left - c.left)), mR = Math.max(0, Math.round(c.right - r.right));
      const mT = Math.max(0, Math.round(r.top - c.top)), mB = Math.max(0, Math.round(c.bottom - r.bottom));
      const dL = d.left, dR = d.right, dT = d.top, dB = d.bottom;
      const offL = dL != null ? dL : mL, offR = dR != null ? dR : mR;
      const offT = dT != null ? dT : mT, offB = dB != null ? dB : mB;
      const hAnchor = dL != null || dR != null, vAnchor = dT != null || dB != null;
      anchors = {
        fullW: hAnchor ? dL === 0 && dR === 0 : offL <= 0.5 && offR <= 0.5,
        fullH: vAnchor ? dT === 0 && dB === 0 : offT <= 0.5 && offB <= 0.5,
        useL: hAnchor ? dR == null : offL <= offR,
        useT: vAnchor ? dB == null : offT <= offB,
        offL: offL, offR: offR, offT: offT, offB: offB
      };
    };

    // 目标矩形 = 同样的四边距离，但量到视口上；尺寸用当前尺寸，所以内容变高也能贴着底边长
    const target = (w, h) => {
      const vw = window.innerWidth, vh = window.innerHeight, o = {};
      if (anchors.fullW) { o.left = 0; o.width = vw; }
      else if (anchors.useL) o.left = anchors.offL;
      else o.left = vw - anchors.offR - w;
      if (anchors.fullH) { o.top = 0; o.height = vh; }
      else if (anchors.useT) o.top = anchors.offT;
      else o.top = vh - anchors.offB - h;
      return o;
    };

    const apply = () => {
      if (!visible() || !anchors) return;
      // 打开面板时带 0.3s 动画，动画中量到的位置会偏；后台标签页里动画会被暂停，
      // 那就直接把它推到终帧再量，省得一直等
      if (runningAnim()) settleAnim();
      const r = el.getBoundingClientRect();
      const t = target(r.width, r.height);
      if (Math.abs(r.left - t.left) <= TOL && Math.abs(r.top - t.top) <= TOL
          && (t.width == null || Math.abs(r.width - t.width) <= TOL)
          && (t.height == null || Math.abs(r.height - t.height) <= TOL)) return;
      commit(el, t);
    };

    // 采信锚点前先等布局稳定：首帧 / 入场动画里量到的矩形可能还是 0 或半途位置
    let anchoring = false;
    const ensureAnchors = (retry) => {
      retry = retry || 0;
      if (anchors) return true;
      if (!visible() || anchoring || retry > 8) return false;
      if (runningAnim()) {
        if (retry < 3) {
          anchoring = true;
          setTimeout(() => { anchoring = false; ensureAnchors(retry + 1); }, 140);
          return false;
        }
        settleAnim();
      }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) {
        anchoring = true;
        setTimeout(() => { anchoring = false; ensureAnchors(retry + 1); }, 70);
        return false;
      }
      anchoring = true;
      // 不用 rAF：后台标签页 / 无头环境里 rAF 会被节流甚至不触发
      setTimeout(() => {
        anchoring = false;
        const r2 = el.getBoundingClientRect();
        if (r2.width < 1 || Math.abs(r2.left - r.left) > 1 || Math.abs(r2.top - r.top) > 1) {
          setTimeout(() => ensureAnchors(retry + 1), 70);
          return;
        }
        capture();
        apply();
      }, 40);
      return false;
    };

    const onMove = () => {
      if (queued) return;
      queued = true;
      setTimeout(() => { queued = false; check(); }, 60);
    };

    check();
    window.addEventListener('scroll', onMove, { passive: true, capture: true });
    window.addEventListener('resize', onMove);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onMove);
    if (typeof ResizeObserver === 'function') {
      try { new ResizeObserver(onMove).observe(el); } catch (e) {}
    }
    setTimeout(check, 350);
    setTimeout(check, 1200);
    if (document.readyState !== 'complete') window.addEventListener('load', () => setTimeout(check, 80));
  }

  return { attach, pin };
})();

const OmniConfig = (function () {
  'use strict';
  const GH_KEY = 'omni_github_config';
  const TR_KEY = 'omni_translate_config';
  const ENGINES = TRANSLATE_ENGINE_ORDER.slice();
  const ENGINE_LABEL = { baidu: '百度', tencent: '腾讯云', transmart: '腾讯交互翻译', edge: '微软 Edge', google: 'Google' };

  const get = (k, d) => (typeof GM_getValue === 'function') ? GM_getValue(k, d) : d;
  const set = (k, v) => { if (typeof GM_setValue === 'function') GM_setValue(k, v); };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const defaultTranslate = () => ({
    engines: ENGINES.slice(),
    enginesVersion: TRANSLATE_SCHEMA_VERSION,
    baidu: { appid: '', secret: '' },
    tencent: { secretId: '', secretKey: '' },
    timeouts: { baidu: 8000, tencent: 8000, transmart: 8000, edge: 10000, google: 8000 },
    retries: { baidu: 1, tencent: 1, transmart: 1, edge: 1, google: 1 }
  });

  function readGithub() { return Object.assign({ token: '' }, get(GH_KEY, { token: '' })); }
  function readTranslate() {
    const d = defaultTranslate();
    const t = get(TR_KEY, null);
    if (t && typeof t === 'object') {
      if (Array.isArray(t.engines)) {
        d.engines = (t.enginesVersion >= TRANSLATE_SCHEMA_VERSION) ? t.engines.slice() : mergeNewEngines(t.engines);
      }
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
            --sans: ${OMNI_FONT_SANS};
            --mono: ${OMNI_FONT_MONO};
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

          /* 很多站点在 body 上设 user-select:none，会继承进 shadow DOM，
             导致 iOS 长按输入框没有光标/粘贴菜单；这里显式放开 */
          :host, .panel, .panel * { -webkit-user-select: text; user-select: text; }
          input, textarea { -webkit-user-select: text !important; user-select: text !important; -webkit-touch-callout: default; }
          @media (max-width: 480px) {
            input[type=text], input[type=password] { font-size: 16px; height: 38px; }
          }

          .fab {
            position: fixed; left: 20px; bottom: calc(22px + env(safe-area-inset-bottom, 0px));
            width: 48px; height: 48px; padding: 0;
            border: 0; border-radius: 50%; cursor: pointer;
            background: linear-gradient(180deg, var(--accent), var(--accent-2)); color: #FFFFFF; font-size: 18px; line-height: 1;
            box-shadow: 0 14px 30px -10px rgba(0,122,255,.62), 0 4px 10px -4px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.42);
            transition: transform .2s ease, box-shadow .2s ease, filter .2s ease;
            z-index: 2147483647;
          }
          .fab:hover { filter: brightness(1.07); transform: translateY(-2px) scale(1.04); box-shadow: 0 18px 36px -10px rgba(0,122,255,.70), inset 0 1px 0 rgba(255,255,255,.5); }
          .fab:active { transform: scale(.96); }

          .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.32); backdrop-filter: blur(2px); z-index: 2147483646; }

          .panel {
            position: fixed; left: 16px; bottom: calc(80px + env(safe-area-inset-bottom, 0px));
            width: min(340px, calc(100vw - 32px)); max-height: 72vh; overflow: auto;
            background: var(--panel-bg); color: var(--ink);
            border: 1px solid var(--line-strong); border-radius: 20px;
            box-shadow: 0 40px 80px -28px rgba(0,0,0,.5), 0 8px 24px -12px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.75);
            backdrop-filter: blur(40px) saturate(180%); -webkit-backdrop-filter: blur(40px) saturate(180%);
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
          .btn-close {
            height: 34px; padding: 0 14px; border-radius: 11px; cursor: pointer;
            background: transparent; border: 1px solid transparent; color: var(--ink-sub);
            font-size: 12px; font-weight: 600; letter-spacing: .01em;
            transition: color .2s ease, background-color .2s ease;
          }
          .btn-close:hover { color: var(--ink); background: var(--field); }
          .btn-close:active { transform: scale(.97); }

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

          .row { display: flex; gap: 6px; align-items: center; }
          .row input { flex: 1 1 auto; min-width: 0; }
          .paste {
            flex: 0 0 auto; height: 34px; padding: 0 10px; border-radius: 10px; cursor: pointer;
            border: 1px solid var(--line); background: var(--card-bg); color: var(--ink-sub);
            font-size: 11px; font-weight: 600; white-space: nowrap;
            transition: color .18s ease, border-color .18s ease, background-color .18s ease;
          }
          .paste:hover { color: var(--accent); border-color: var(--accent); }
          .paste:active { transform: scale(.96); }

          .btn-test {
            height: 32px; padding: 0 13px; border-radius: 10px; cursor: pointer;
            border: 1px solid var(--line-strong); background: var(--card-bg); color: var(--ink);
            font-size: 11.5px; font-weight: 600;
          }
          .btn-test:hover { color: var(--accent); border-color: var(--accent); }
          .btn-test:active { transform: scale(.97); }
          .test-out {
            flex: 1 1 auto; min-width: 0; font-size: 10.5px; line-height: 1.4;
            color: var(--ink-faint); word-break: break-all;
          }
          /* 翻译自检：三个平台逐行输出 */
          .tr-test-row { margin-top: 10px; }
          .tr-out { margin-top: 8px; font-size: 10.5px; line-height: 1.55; word-break: break-all; }
          .tr-line { color: var(--ink-faint); }
          .tr-line.pending { color: var(--ink-faint); }
          .tr-line.ok { color: var(--pos); }
          .tr-line.fail { color: #FF3B30; }
          .tr-line.skip { color: var(--ink-faint); }
          .btn-test[disabled] { opacity: .55; cursor: default; pointer-events: none; }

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

          .foot {
            display: flex; justify-content: space-between; align-items: center; gap: 8px;
            padding: 12px 14px 14px; border-top: 1px solid var(--line);
          }
          .foot-actions { display: flex; gap: 8px; }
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
        <div class="head">Omni Extractor 配置</div>
        <div class="body">
          <section>
            <h4>GitHub API</h4>
            <label>Personal Access Token</label>
            <div class="row"><input id="cfg-gh-token" type="text" placeholder="ghp_xxx 或 github_pat_xxx" value="${esc(gh.token)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="paste" type="button" data-for="cfg-gh-token">粘贴</button></div>
            <p class="hint">勾选 public_repo 权限；留空则匿名调用（60 次/小时）。</p>
            <div class="row" style="margin-top:10px;">
              <button class="btn-test api-test" type="button">检测 Token</button>
              <span class="test-out api-out"></span>
            </div>
          </section>
          <section>
            <h4>翻译引擎</h4>
            <div class="engines">${engineChecks}</div>
            <label>百度 appid</label>
            <div class="row"><input id="cfg-baidu-appid" type="text" value="${esc(tr.baidu.appid)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="paste" type="button" data-for="cfg-baidu-appid">粘贴</button></div>
            <label>百度 secret</label>
            <div class="row"><input id="cfg-baidu-secret" type="password" value="${esc(tr.baidu.secret)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="paste" type="button" data-for="cfg-baidu-secret">粘贴</button></div>
            <label>腾讯云 SecretId</label>
            <div class="row"><input id="cfg-tencent-id" type="text" value="${esc(tr.tencent.secretId)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="paste" type="button" data-for="cfg-tencent-id">粘贴</button></div>
            <label>腾讯云 SecretKey</label>
            <div class="row"><input id="cfg-tencent-key" type="password" value="${esc(tr.tencent.secretKey)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="paste" type="button" data-for="cfg-tencent-key">粘贴</button></div>
            <p class="hint">仅勾选且填写密钥的引擎会启用；腾讯交互翻译 / 微软 Edge / Google 免密钥、恒可用。</p>
            <div class="tr-test-row">
              <button class="btn-test tr-test" type="button">测试翻译</button>
              <div class="test-out tr-out"></div>
            </div>
          </section>
        </div>
        <div class="foot">
          <button class="btn-close" type="button" title="关闭配置面板">关闭</button>
          <div class="foot-actions">
            <button class="btn-reset" type="button">重置</button>
            <button class="btn-save" type="button">保存</button>
          </div>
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
    OmniPin.attach(shadow); // 齿轮 / 面板 / 遮罩的视口锚定校验（跑偏才纠正）
    const open = () => { panel.classList.remove('hidden'); backdrop.classList.remove('hidden'); };
    const close = () => { panel.classList.add('hidden'); backdrop.classList.add('hidden'); };
    fab.addEventListener('click', open);
    backdrop.addEventListener('click', close);
    shadow.querySelector('.btn-close').addEventListener('click', close);

    // GitHub Token 自检：显示是否认证、剩余额度、401/403 等真实状态
    const apiBtn = shadow.querySelector('.api-test');
    if (apiBtn) apiBtn.addEventListener('click', () => {
      const out = shadow.querySelector('.api-out');
      const token = (shadow.querySelector('#cfg-gh-token').value || '').trim();
      out.style.color = 'var(--ink-faint)';
      out.textContent = '检测中…';
      if (typeof GM_xmlhttpRequest !== 'function') { out.textContent = '当前环境不支持 GM 请求'; return; }
      GM_xmlhttpRequest({
        method: 'GET',
        url: 'https://api.github.com/rate_limit',
        headers: Object.assign(
          { 'Accept': 'application/vnd.github+json', 'User-Agent': 'Omni-Extractor' },
          token ? { 'Authorization': 'Bearer ' + token } : {}
        ),
        timeout: 12000,
        onload: (resp) => {
          try {
            const j = JSON.parse(resp.responseText || '{}');
            if (resp.status === 200) {
              const core = (j.resources && j.resources.core) || {};
              out.style.color = 'var(--pos)';
              out.textContent = (token ? '已认证' : '匿名') + ' · 剩余 ' + (core.remaining != null ? core.remaining : '?') + '/' + (core.limit != null ? core.limit : '?');
            } else if (resp.status === 401) {
              out.style.color = '#FF3B30'; out.textContent = 'Token 无效或已过期 (401)';
            } else if (resp.status === 403 || resp.status === 429) {
              out.style.color = '#FF3B30'; out.textContent = '已限流 (' + resp.status + ')，等额度重置';
            } else {
              out.style.color = '#FF3B30'; out.textContent = 'HTTP ' + resp.status;
            }
          } catch (e) { out.style.color = '#FF3B30'; out.textContent = '返回解析失败'; }
        },
        onerror: () => { out.style.color = '#FF3B30'; out.textContent = '网络错误'; },
        ontimeout: () => { out.style.color = '#FF3B30'; out.textContent = '请求超时'; }
      });
    });

    // 翻译自检：依次测试 百度 → 腾讯云 → 腾讯交互翻译 → 微软 Edge → Google，逐行给出成功/失败原因。
    // 注意：这里必须用 .tr-test 定位——面板里第一个 .btn-test 是「检测 Token」，
    // 用 .btn-test 会把监听器绑到 Token 按钮上，导致「测试翻译」点了没反应。
    const trBtn = shadow.querySelector('.tr-test');
    if (trBtn) trBtn.addEventListener('click', async () => {
      const out = shadow.querySelector('.tr-out');
      if (!out) return;
      const val = (id) => { const el = shadow.querySelector(id); return el ? String(el.value || '').trim() : ''; };
      const sample = 'Hello world, this is a translation test from Omni Extractor.';
      // 用面板里当前填写的密钥（可能尚未保存）测试
      const creds = {
        baidu: { appid: val('#cfg-baidu-appid'), secret: val('#cfg-baidu-secret') },
        tencent: { secretId: val('#cfg-tencent-id'), secretKey: val('#cfg-tencent-key') }
      };
      const order = (OmniTranslator && OmniTranslator.ENGINES) || ENGINES;
      const labels = (OmniTranslator && OmniTranslator.ENGINE_LABELS) || ENGINE_LABEL;
      const lines = order.map((engine) => ({ engine: engine, state: 'pending', text: '等待中' }));

      const paint = () => {
        out.textContent = '';
        lines.forEach((ln, i) => {
          const row = document.createElement('div');
          row.className = 'tr-line ' + ln.state;
          row.textContent = (i + 1) + '/' + order.length + ' ' + (labels[ln.engine] || ln.engine) + ' · ' + ln.text;
          out.appendChild(row);
        });
      };

      trBtn.disabled = true;
      trBtn.textContent = '测试中…';
      paint();

      let okCount = 0;
      for (let i = 0; i < order.length; i++) {
        const ln = lines[i];
        ln.text = '测试中…';
        paint();
        let r;
        try {
          r = await OmniTranslator.testEngine(ln.engine, sample, creds);
        } catch (e) {
          r = { ok: false, text: '', error: '异常: ' + ((e && e.message) || e), ms: 0 };
        }
        const secs = ((r.ms || 0) / 1000).toFixed(1) + 's';
        if (r.ok && /[\u4e00-\u9fff]/.test(r.text)) {
          ln.state = 'ok';
          ln.text = '成功 · ' + secs + ' · ' + r.text.slice(0, 18);
          okCount++;
        } else if (r.ok) {
          ln.state = 'fail';
          ln.text = '返回非中文 · ' + secs + ' · ' + r.text.slice(0, 18);
        } else if (/未配置/.test(String(r.error || ''))) {
          ln.state = 'skip';
          ln.text = '跳过 · ' + String(r.error).slice(0, 40);
        } else {
          ln.state = 'fail';
          ln.text = '失败 · ' + secs + ' · ' + String(r.error || '未知错误').slice(0, 40);
        }
        paint();
      }

      trBtn.disabled = false;
      trBtn.textContent = okCount ? '测试完成 ✓' : '测试翻译';
      setTimeout(() => { trBtn.textContent = '测试翻译'; }, 1800);
    });
    // Esc 关闭（只在面板打开时生效）
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.classList.contains('hidden')) close();
    }, true);

    // 每个输入框配一个「粘贴」按钮：iOS 长按菜单不可用时的兜底
    shadow.querySelectorAll('.paste').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const input = shadow.querySelector('#' + btn.getAttribute('data-for'));
        if (!input) return;
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            const text = await navigator.clipboard.readText();
            if (text) {
              input.value = text.trim();
              input.dispatchEvent(new Event('input', { bubbles: true }));
              btn.textContent = '已粘贴';
            } else {
              btn.textContent = '剪贴板为空';
            }
          } else {
            throw new Error('clipboard.readText 不可用');
          }
        } catch (e) {
          // 读不到剪贴板：聚焦输入框并提示长按
          input.focus();
          btn.textContent = '请长按输入框粘贴';
        }
        setTimeout(() => { btn.textContent = '粘贴'; }, 1600);
      });
    });

    shadow.querySelector('.btn-save').addEventListener('click', () => {
      const token = shadow.querySelector('#cfg-gh-token').value.trim();
      const enabled = ENGINES.filter((e) => shadow.querySelector('[data-engine="' + e + '"]').checked);
      const g = { token };
      const t = {
        engines: enabled.length ? enabled : ['transmart', 'edge', 'google'],
        enginesVersion: TRANSLATE_SCHEMA_VERSION,
        baidu: { appid: shadow.querySelector('#cfg-baidu-appid').value.trim(), secret: shadow.querySelector('#cfg-baidu-secret').value.trim() },
        tencent: { secretId: shadow.querySelector('#cfg-tencent-id').value.trim(), secretKey: shadow.querySelector('#cfg-tencent-key').value.trim() },
        timeouts: { baidu: 8000, tencent: 8000, transmart: 8000, edge: 10000, google: 8000 },
        retries: { baidu: 1, tencent: 1, transmart: 1, edge: 1, google: 1 }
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
    if (window.top !== window.self) return;   // 只挂主文档，避免每个 iframe 都长出一个齿轮
    ensureHost();
    startObserver();
  }

  return { mount, ensureHost };
})();

// 自启动：DOM 就绪后挂载浮动配置按钮（独立于 6 平台 IIFE）
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => OmniConfig.mount());
else OmniConfig.mount();


// ═══════════════════════════════════════════════════════════
// OmniDesign · Apple 科技感主题（毛玻璃 / 圆角 / 渐进高光）
// 六个平台共用一份内核，各平台只声明强调色与专有组件
// 用法：View.getStyles() { return OmniDesign.css({ accent, accent2, accentDark, accentDark2, extra }); }
// ═══════════════════════════════════════════════════════════
const OmniDesign = (function () {
  const CORE = `
    :host { all: initial; }

    :host {
      --sans: ${OMNI_FONT_SANS};
      --mono: ${OMNI_FONT_MONO};
      --serif: var(--sans);

      --ink: #1D1D1F;
      --ink-sub: #6E6E73;
      --ink-faint: #A1A1A6;

      --panel-bg: linear-gradient(180deg, rgba(255,255,255,.80), rgba(255,255,255,.68));
      --card-bg: rgba(255,255,255,.56);
      --card-bg-hi: rgba(255,255,255,.82);
      --wash: rgba(120,120,128,.08);
      --field: rgba(120,120,128,.10);

      --line: rgba(0,0,0,.07);
      --rule: var(--line);
      --line-strong: rgba(0,0,0,.12);
      --rule-strong: var(--line-strong);

      --paper: #FFFFFF;
      --paper-2: #F5F5F7;

      --pos: #248A3D; --pos-soft: rgba(52,199,89,.14);
      --warn: #B25000; --warn-soft: rgba(255,159,10,.16);
      --neg: #D70015; --neg-soft: rgba(255,59,48,.14);
      --info: #0040DD; --info-soft: rgba(0,122,255,.14);

      --r-panel: 22px;
      --r-card: 14px;
      --r-btn: 12px;
      --r-chip: 999px;

      --sh-panel: 0 40px 80px -28px rgba(0,0,0,.50), 0 8px 24px -12px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.85);
      --sh-card: 0 1px 2px rgba(0,0,0,.05), inset 0 1px 0 rgba(255,255,255,.75);
      --accent-glow: 0 10px 24px -12px var(--accent);

      --accent: #007AFF; --accent-2: #5AC8FA; --accent-on: #FFFFFF;
      --accent-soft: rgba(0,122,255,.12);
    }

    :host(.dark) {
      --ink: #F5F5F7;
      --ink-sub: #A1A1A6;
      --ink-faint: #6E6E73;

      --panel-bg: linear-gradient(180deg, rgba(44,44,48,.80), rgba(24,24,26,.76));
      --card-bg: rgba(255,255,255,.055);
      --card-bg-hi: rgba(255,255,255,.10);
      --wash: rgba(255,255,255,.07);
      --field: rgba(255,255,255,.08);

      --line: rgba(255,255,255,.09);
      --line-strong: rgba(255,255,255,.16);

      --paper: #1C1C1E;
      --paper-2: #2C2C2E;

      --pos: #30D158; --pos-soft: rgba(48,209,88,.18);
      --warn: #FFD60A; --warn-soft: rgba(255,214,10,.16);
      --neg: #FF6961; --neg-soft: rgba(255,105,97,.16);
      --info: #64D2FF; --info-soft: rgba(100,210,255,.16);

      --sh-panel: 0 40px 90px -30px rgba(0,0,0,.75), 0 2px 10px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12);
      --sh-card: 0 1px 2px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.07);
    }

    *, *::before, *::after { box-sizing: border-box; }
    .launcher, .panel, button, input, textarea {
      font-family: var(--sans); -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }

    /* ── 启动器：玻璃圆钮 ────────────────────────────── */
    .launcher {
      position: fixed; right: 26px; bottom: 26px; z-index: 2147483646;
      width: 50px; height: 50px; padding: 0; border-radius: 50%;
      display: grid; place-items: center; cursor: pointer;
      color: var(--ink);
      background: var(--panel-bg);
      border: 1px solid var(--line-strong);
      box-shadow: var(--sh-panel);
      backdrop-filter: blur(30px) saturate(180%);
      -webkit-backdrop-filter: blur(30px) saturate(180%);
      transition: transform .28s cubic-bezier(.2,.8,.3,1), box-shadow .28s ease, border-color .28s ease;
    }
    .launcher::after {
      content: ''; position: absolute; right: 7px; bottom: 7px; width: 7px; height: 7px;
      border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent);
      transition: transform .28s ease;
    }
    .launcher:hover { transform: translateY(-2px) scale(1.03); border-color: var(--accent); box-shadow: var(--sh-panel), 0 0 0 4px var(--accent-soft); }
    .launcher:hover::after { transform: scale(1.25); }
    .launcher:active { transform: scale(.96); }
    .launcher svg { width: 21px; height: 21px; display: block; }
    .launcher[hidden] { display: none !important; }

    /* ── 面板：毛玻璃卡片 ────────────────────────────── */
    .panel {
      position: fixed; right: 26px; bottom: 26px; z-index: 2147483647;
      width: min(392px, calc(100vw - 32px));
      height: auto; max-height: min(720px, calc(100vh - 32px)); min-height: min(420px, calc(100vh - 32px));
      display: flex; flex-direction: column; overflow: hidden;
      color: var(--ink);
      background: var(--panel-bg);
      border: 1px solid var(--line-strong);
      border-radius: var(--r-panel);
      box-shadow: var(--sh-panel);
      backdrop-filter: blur(40px) saturate(180%);
      -webkit-backdrop-filter: blur(40px) saturate(180%);
      animation: reveal .34s cubic-bezier(.2,.8,.3,1) both;
      isolation: isolate;
    }
    .panel::before {
      content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background:
        radial-gradient(120% 60% at 12% -10%, var(--accent-soft), transparent 62%),
        linear-gradient(180deg, rgba(255,255,255,.34), rgba(255,255,255,0) 22%);
    }
    :host(.dark) .panel::before {
      background:
        radial-gradient(120% 60% at 12% -10%, var(--accent-soft), transparent 62%),
        linear-gradient(180deg, rgba(255,255,255,.07), rgba(255,255,255,0) 20%);
    }
    .panel > * { position: relative; }
    .panel[hidden] { display: none !important; }
    @keyframes reveal {
      from { opacity: 0; transform: translateY(14px) scale(.985); }
      to { opacity: 1; transform: none; }
    }

    /* ── 顶栏 ────────────────────────────────────────── */
    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 15px 14px 12px 16px;
      border-bottom: 1px solid var(--line);
    }
    .topbar::after {
      content: ''; position: absolute; left: 16px; bottom: -1px; width: 26px; height: 2px;
      border-radius: 2px; background: linear-gradient(90deg, var(--accent), var(--accent-2));
    }
    .eyebrow {
      display: flex; align-items: center; gap: 7px; min-width: 0;
      font-size: 11px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase;
      color: var(--ink-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .eyebrow svg { width: 14px; height: 14px; flex: 0 0 auto; color: var(--accent); }
    .tools { display: flex; gap: 6px; flex: 0 0 auto; }
    .icon-button {
      width: 30px; height: 30px; padding: 0; display: grid; place-items: center; cursor: pointer;
      color: var(--ink-sub); background: var(--card-bg);
      border: 1px solid var(--line); border-radius: 10px;
      transition: color .2s ease, background-color .2s ease, border-color .2s ease, transform .15s ease;
    }
    .icon-button:hover { color: var(--accent); background: var(--card-bg-hi); border-color: var(--line-strong); }
    .icon-button:active { transform: scale(.94); }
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
      border-radius: 17px; border: 1px solid var(--line);
      box-shadow: 0 8px 20px -12px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.5);
      background: var(--card-bg);
    }
    .app-icon[style] {
      width: 62px !important; height: 62px !important; border-radius: 17px !important;
      background: linear-gradient(160deg, var(--accent-soft), var(--card-bg)) !important;
      color: var(--accent) !important;
      font-family: var(--sans) !important; font-size: 25px !important; font-weight: 700 !important;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.5) !important;
    }
    h1 {
      margin: 0; font-family: var(--sans); font-size: 21px; font-weight: 700;
      line-height: 1.26; letter-spacing: -0.015em; color: var(--ink);
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .developer, .owner { margin-top: 3px; font-size: 12.5px; font-weight: 500; color: var(--ink-sub); }
    .owner { color: var(--ink-sub); }
    .id-chip {
      display: inline-flex; align-items: center; margin-top: 7px; padding: 3px 9px;
      background: var(--accent-soft); color: var(--accent);
      border-radius: var(--r-chip);
      font-family: var(--mono); font-size: 10.5px; font-weight: 600; letter-spacing: .04em;
    }
    .genre-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
    .genre-chip {
      padding: 3px 9px; border-radius: var(--r-chip);
      background: var(--card-bg); border: 1px solid var(--line);
      color: var(--ink-sub); font-size: 10.5px; font-weight: 500; letter-spacing: .01em;
    }

    /* ── 指标网格：玻璃小卡 ──────────────────────────── */
    .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 2px 2px 12px; }
    .metrics > .metric:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .metric {
      position: relative; padding: 11px 13px 12px; border-radius: var(--r-card);
      background: var(--card-bg); border: 1px solid var(--line);
      box-shadow: var(--sh-card);
      transition: border-color .2s ease, background-color .2s ease;
    }
    .metrics > .metric:nth-child(even):not(.full-width):not(.desc-card) { border-left: 1px solid var(--line); }
    .metric:hover { border-color: var(--line-strong); background: var(--card-bg-hi); }
    .metric label {
      display: block; margin-bottom: 5px;
      font-size: 10px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-faint);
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

    /* ── 行内复制钮 ──────────────────────────────────── */
    .apple-action-btn, .mini-copy-btn, .iap-item-copy-btn {
      position: absolute; right: 8px; top: 9px;
      display: grid; place-items: center; cursor: pointer;
      color: var(--ink-faint); background: transparent; border: 0; border-radius: 8px;
      transition: color .18s ease, background-color .18s ease, transform .15s ease;
    }
    .apple-action-btn { width: 26px; height: 26px; }
    .mini-copy-btn { width: 22px; height: 22px; }
    .iap-item-copy-btn { position: static; width: 22px; height: 22px; flex: 0 0 auto; }
    .apple-action-btn:hover, .mini-copy-btn:hover, .iap-item-copy-btn:hover { color: var(--accent); background: var(--accent-soft); }
    .apple-action-btn:active, .mini-copy-btn:active, .iap-item-copy-btn:active { transform: scale(.9); }
    .apple-action-btn svg, .mini-copy-btn svg, .iap-item-copy-btn svg { display: block; }
    .apple-action-btn svg { width: 14px; height: 14px; }
    .mini-copy-btn svg, .iap-item-copy-btn svg { width: 12.5px; height: 12.5px; }
    .apple-action-btn .svg-check, .mini-copy-btn .svg-check, .iap-item-copy-btn .svg-check { display: none; }
    .apple-action-btn.success, .mini-copy-btn.success, .iap-item-copy-btn.success { color: var(--pos); background: var(--pos-soft); }
    .apple-action-btn.success .svg-copy, .mini-copy-btn.success .svg-copy, .iap-item-copy-btn.success .svg-copy { display: none; }
    .apple-action-btn.success .svg-check, .mini-copy-btn.success .svg-check, .iap-item-copy-btn.success .svg-check { display: block; }

    /* ── 二维码浮层 ──────────────────────────────────── */
    .qr-popup {
      position: absolute; left: 14px; bottom: calc(100% + 10px); z-index: 30;
      width: 158px; padding: 10px 10px 8px;
      background: var(--paper-2); border-radius: 16px;
      border: 1px solid var(--line);
      box-shadow: 0 24px 48px -20px rgba(0,0,0,.45), 0 2px 8px rgba(0,0,0,.12);
      opacity: 0; transform: translateY(6px) scale(.97); pointer-events: none;
      transition: opacity .2s ease, transform .2s ease;
    }
    .qr-popup-tip { margin-top: 5px; text-align: center; font-size: 9.5px; font-weight: 500; color: var(--ink-faint); letter-spacing: .02em; }
    .qr-canvas-holder, .custom-qr-canvas-holder {
      display: grid; place-items: center; width: 100%; aspect-ratio: 1 / 1;
      background: #FFFFFF; border-radius: 10px; overflow: hidden; padding: 6px;
    }
    .qr-canvas-holder canvas, .custom-qr-canvas-holder canvas { width: 100% !important; height: 100% !important; image-rendering: pixelated; }
    .metric.full-width:hover .qr-popup,
    .qr-popup.qr-open { opacity: 1; transform: none; pointer-events: auto; }

    /* ── 描述卡 ──────────────────────────────────────── */
    .desc-card { margin-bottom: 12px; padding: 12px 13px 13px; border-radius: var(--r-card); background: var(--card-bg); border: 1px solid var(--line); box-shadow: var(--sh-card); }
    .desc-text {
      max-height: 200px; overflow-y: auto; padding-right: 4px;
      font-size: 12.5px; line-height: 1.72; color: var(--ink-sub);
      scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
    }
    .desc-text::-webkit-scrollbar { width: 5px; }
    .desc-text::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 99px; }

    /* ── 分区 ────────────────────────────────────────── */
    .section { margin: 0 0 12px; }
    .section-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .section-head::after { content: ''; flex: 1; height: 1px; background: var(--line); border-radius: 1px; }
    h2 {
      margin: 0; font-size: 10px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase;
      color: var(--ink-faint); white-space: nowrap;
    }

    /* ── 页脚 ────────────────────────────────────────── */
    .footer {
      margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
      padding: 10px 12px 11px; border-top: 1px solid var(--line);
    }
    /* 主操作独占一行，次操作与格式切换排在上方——Apple 工具条的做法 */
    .footer .fmt-toggle { order: 1; }
    .footer > .footer-action-btn { order: 2; margin-left: auto; }
    .footer > .sharecard-export-btn { order: 2; }
    /* 复制图片是最高频动作，独占一整行；复制信息退为次级按钮 */
    .footer > .sharecard-copy-btn {
      flex: 1 0 100%; order: 3; min-height: 46px; border: 0; border-radius: var(--r-btn);
      color: var(--accent-on);
      background: linear-gradient(180deg, var(--accent), var(--accent-2));
      box-shadow: var(--accent-glow), inset 0 1px 0 rgba(255,255,255,.28);
      font-size: 12.5px; font-weight: 600; letter-spacing: .02em;
      transition: filter .2s ease, transform .15s ease, box-shadow .2s ease;
    }
    .footer > .sharecard-copy-btn:hover { filter: brightness(1.06); box-shadow: 0 14px 28px -12px var(--accent), inset 0 1px 0 rgba(255,255,255,.34); }
    .footer > .sharecard-copy-btn:active { transform: translateY(1px) scale(.995); }
    .footer > .sharecard-copy-btn.success { background: linear-gradient(180deg, var(--pos), var(--pos)) !important; box-shadow: 0 10px 24px -12px var(--pos) !important; color: #FFFFFF !important; }
    .copy-button {
      flex: 0 0 auto; order: 2; min-height: 44px; padding: 0 15px; border: 1px solid var(--line-strong);
      border-radius: var(--r-btn); display: flex; justify-content: center; align-items: center; gap: 6px; cursor: pointer;
      color: var(--ink); background: var(--card-bg);
      font-size: 12.5px; font-weight: 600; letter-spacing: .01em;
      transition: background-color .2s ease, border-color .2s ease, color .2s ease, transform .15s ease;
    }
    .copy-button:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
    .copy-button:active { transform: scale(.98); }
    .copy-button.success { background: var(--pos-soft) !important; color: var(--pos) !important; border-color: var(--pos) !important; box-shadow: none !important; }
    .copy-button svg { width: 14px; height: 14px; }

    .footer-action-btn, .sharecard-btn {
      min-width: 44px; height: 44px; border-radius: var(--r-btn);
      display: flex; align-items: center; justify-content: center;
      gap: 4px; padding: 0 8px; cursor: pointer;
      color: var(--ink-sub); background: var(--card-bg); border: 1px solid var(--line);
      box-shadow: var(--sh-card);
      font-size: 10.5px; font-weight: 600; letter-spacing: .01em;
      transition: color .2s ease, border-color .2s ease, background-color .2s ease, transform .15s ease;
    }
    .footer-action-btn { padding: 0; width: 44px; }
    .footer-action-btn:hover, .sharecard-btn:hover { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); }
    .footer-action-btn:active, .sharecard-btn:active { transform: scale(.94); }
    .footer-action-btn svg, .sharecard-btn svg { width: 15px; height: 15px; display: block; }
    .sharecard-btn.success { color: var(--pos) !important; border-color: var(--pos) !important; background: var(--pos-soft) !important; }

    :host(:not(.dark)) .footer-action-btn .icon-sun { display: none; }
    :host(.dark) .footer-action-btn .icon-moon { display: none; }

    /* ── 徽标 ────────────────────────────────────────── */
    .discount-badge {
      display: inline-flex; align-items: center; padding: 2px 8px; margin-right: 6px;
      background: var(--accent-soft); color: var(--accent); border-radius: var(--r-chip);
      font-size: 10.5px; font-weight: 700; letter-spacing: .02em; vertical-align: 2px;
    }
    .original-price {
      text-decoration: line-through; color: var(--ink-faint);
      font-family: var(--sans); font-size: 12px; font-weight: 500;
      letter-spacing: 0; font-variant-numeric: tabular-nums;
    }
    .early-access-badge {
      display: inline-flex; align-items: center; margin-top: 6px; padding: 2px 8px;
      background: var(--warn-soft); color: var(--warn); border-radius: var(--r-chip);
      font-size: 9.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
    }

    /* ── 可访问性 ────────────────────────────────────── */
    button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .panel, .launcher { animation: none; transition: none; } }

    @media (max-width: 520px) {
      .panel { right: 12px; bottom: 12px; width: calc(100vw - 24px); height: calc(100vh - 24px); max-height: none; }
      .launcher { right: 12px; bottom: 12px; }
    }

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
    const soft = o.accentSoft || rgba(a1, 0.13);
    return CORE + '\n'
      + ':host { --accent: ' + a1 + '; --accent-2: ' + a2 + '; --accent-on: ' + on + '; --accent-soft: ' + soft + '; }\n'
      + ':host(.dark) { --accent: ' + d1 + '; --accent-2: ' + d2 + '; --accent-on: ' + onDark + '; --accent-soft: ' + rgba(d1, 0.18) + '; }\n'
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

  const F = OMNI_FONT_SANS;
  const MN = OMNI_FONT_MONO;
  let W = 750;                              // 当前排版宽度（按内容多少动态缩放）
  const W_BASE = 750, PAD = 40, R = 36;     // 设计基准（375pt 宽 @2x）
  const OUT_W = 1125, OUT_H = 2436;       // 导出尺寸：iPhone X 全屏 375×812 @3x
  const SCALE = OUT_W / W;                // 1.5
  const H_DESIGN = OUT_H / SCALE;         // 1624 设计高度（= 812pt）
  const R_OUT = 0;                        // 全屏导出用直角（想保留圆角卡片改成 36）
  const INK = '#1D1D1F', SUB = '#6E6E73', FAINT = '#A1A1A6';
  const LINE = 'rgba(0,0,0,0.08)', CARD = 'rgba(255,255,255,0.72)';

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

  // 二维码：按整数像素逐模块重绘 + 静区，避免圆角裁切与扫描失败
  // 静区取 2 模块（底板本身是白底，实际留白 = 静区 + QR_PAD ≈ 4 模块），
  // 这样二维码能填满底板，不至于「外框一圈白得发空」。
  const QR_QUIET = 2;    // 静区宽度（模块数）
  const QR_PAD = 8;      // 卡片内二维码四周留白（pt）
  const QR_BOX = 156;    // 二维码绘制边长（pt）

  const genQR = (url, size) => new Promise((resolve) => {
    if (typeof QRCode === 'undefined' || !url) return resolve(null);
    const px = size || QR_BOX;
    try {
      const holder = document.createElement('div');
      const inst = new QRCode(holder, { text: url, width: px, height: px, colorDark: '#1D1D1F', colorLight: '#FFFFFF', correctLevel: QRCode.CorrectLevel.M });
      setTimeout(() => {
        const model = inst && (inst._oQRCode || inst._oQrCode);
        if (model && typeof model.getModuleCount === 'function' && typeof model.isDark === 'function') {
          const n = model.getModuleCount();
          const total = n + QR_QUIET * 2;
          let unit = Math.ceil(px / total);
          if (unit * total > 168) unit = Math.max(2, Math.floor(168 / total));
          const side = unit * total;
          const nc = document.createElement('canvas');
          nc.width = nc.height = side;
          const x = nc.getContext('2d');
          x.fillStyle = '#FFFFFF';
          x.fillRect(0, 0, side, side);
          x.fillStyle = '#1D1D1F';
          for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
              if (!model.isDark(r, c)) continue;
              x.fillRect((c + QR_QUIET) * unit, (r + QR_QUIET) * unit, unit, unit);
            }
          }
          return resolve(nc);
        }
        const c = holder.querySelector('canvas');
        if (c) return resolve(c);
        const im = holder.querySelector('img');
        if (im) {
          const nc = document.createElement('canvas');
          nc.width = nc.height = px;
          const x = nc.getContext('2d');
          const ni = new Image();
          ni.onload = () => { x.drawImage(ni, 0, 0, px, px); resolve(nc); };
          ni.onerror = () => resolve(null);
          ni.src = im.src;
        } else resolve(null);
      }, 300);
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
          ctx.fillStyle = 'rgba(255,255,255,0.66)';
          rr(ctx, cx, cy, w, chipsH, chipsH / 2); ctx.fill();
          ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = SUB; ctx.fillText(c, cx + 12, cy + 19.5);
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
        ctx.save();
        ctx.shadowColor = 'rgba(16,24,40,0.06)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
        ctx.fillStyle = CARD; rr(ctx, x, ty, w, tileH, 18); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = LINE; ctx.lineWidth = 1;
        rr(ctx, x, ty, w, tileH, 18); ctx.stroke();
        // 顶部高光
        const hi = ctx.createLinearGradient(x, ty, x, ty + 30);
        hi.addColorStop(0, 'rgba(255,255,255,0.85)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save(); rr(ctx, x, ty, w, tileH, 18); ctx.clip();
        ctx.fillStyle = hi; ctx.fillRect(x, ty, w, 30);
        ctx.restore();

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
      setFont(ctx, '700 11px ' + MN, FAINT, 1.7);
      ctx.fillText(String(label).toUpperCase(), PAD + 14, y + 12);
    }
    return 18;
  };

  const bText = (ctx, y, blk, draw, m) => {
    let yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    setFont(ctx, '400 14.5px ' + F, SUB, 0);
    const lh = 26, maxLines = blk.maxLines || 5;
    let lines = wrap(ctx, blk.text, W - PAD * 2);
    const over = lines.length > maxLines;
    if (over) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = clip(lines[maxLines - 1] + '\u2026', lines[maxLines - 1].length + 1); }
    if (draw) lines.forEach((ln, i) => ctx.fillText(ln, PAD, yy + 16 + i * lh));
    return yy - y + lines.length * lh + 2;
  };

  // 键值网格：2 列，key 小字 + value 粗体，用来塞开发者/版本/平台等元信息
  const bKv = (ctx, y, blk, draw, m) => {
    let yy = y + bSection(ctx, y, blk.label, draw, m.accent);
    const items = (blk.items || []).filter((it) => it && it.v).slice(0, blk.max || 8);
    if (!items.length) return yy - y;
    const cols = 2, rowH = 44, gapX = 18;
    const cw = (W - PAD * 2 - gapX) / cols;
    if (draw) {
      ctx.textAlign = 'left';
      items.forEach((it, i) => {
        const cx = PAD + (i % cols) * (cw + gapX);
        const cy = yy + Math.floor(i / cols) * rowH;
        setFont(ctx, '500 10.5px ' + F, FAINT, 0.5);
        ctx.fillText(clip(String(it.k), 14), cx, cy + 12);
        setFont(ctx, '600 13px ' + F, INK, 0.1);
        ctx.fillText(clip(String(it.v), 24), cx, cy + 31);
      });
    }
    return yy - y + Math.ceil(items.length / cols) * rowH;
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
      ctx.save();
      ctx.shadowColor = 'rgba(16,24,40,0.06)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      ctx.fillStyle = CARD; rr(ctx, PAD, yy, W - PAD * 2, show.length * rowH, 18); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      rr(ctx, PAD, yy, W - PAD * 2, show.length * rowH, 18); ctx.stroke();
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
    const qw = m._qr.width || QR_BOX;
    const tile = qw + QR_PAD * 2, tx = (W - tile) / 2;
    if (draw) {
      ctx.save();
      ctx.shadowColor = 'rgba(16,24,40,0.12)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#FFFFFF'; rr(ctx, tx, y, tile, tile, 20); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = LINE; ctx.lineWidth = 1; rr(ctx, tx, y, tile, tile, 20); ctx.stroke();
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(m._qr, Math.round(tx + QR_PAD), Math.round(y + QR_PAD), qw, qw);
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
  const paintBg = (ctx, w, h, radius, m) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#FCFCFE'); g.addColorStop(0.55, '#F7F7FA'); g.addColorStop(1, '#F1F1F6');
    ctx.fillStyle = g; rr(ctx, 0, 0, w, h, radius); ctx.fill();

    ctx.save(); rr(ctx, 0, 0, w, h, radius); ctx.clip();
    const gy = -h * 0.025, gr = h * 0.345;
    const glow = ctx.createRadialGradient(w * 0.18, gy, 0, w * 0.18, gy, gr);
    glow.addColorStop(0, rgba(m.accent, 0.20));
    glow.addColorStop(0.55, rgba(m.accent2 || m.accent, 0.07));
    glow.addColorStop(1, rgba(m.accent, 0));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.strokeStyle = 'rgba(0,0,0,0.10)'; ctx.lineWidth = Math.max(1, h / H_DESIGN);
    rr(ctx, 0.5, 0.5, w - 1, h - 1, radius); ctx.stroke();
  };

  // ── 主流程 ──────────────────────────────────────────────
  let _renderChain = Promise.resolve();
  const renderOnce = async (model) => {
    // 字体未就位时 measureText / 排版都会按回退字体计算，导出后与面板字形不一致
    try { await OmniFont.ready(); } catch (e) { /* 忽略 */ }
    const m = Object.assign({}, model);
    m.accent = m.accent || '#007AFF';
    m.accent2 = m.accent2 || m.accent;

    const [icon, qr] = await Promise.all([
      loadImage(m.icon),
      m.qr ? genQR(m.qr, QR_BOX) : Promise.resolve(null)
    ]);
    m._icon = icon; m._qr = qr;

    // ── 版式自适应 ───────────────────────────────────────────
    // 卡片高度固定为全屏：内容少 → 把字号/间距整体放大（W 收窄、绘制比例变大）；
    // 内容多 → 保持原尺寸，必要时压间隙/等比缩小。
    const H_RATIO = OUT_H / OUT_W;    // 2.1653，设计高度 / 设计宽度

    const buildSteps = () => {
      const steps = [];
      const push = (name, fn, gap) => { steps.push({ name: name, fn: fn, gap: gap }); };
      push('header', (c, yy, d) => bHeader(c, yy, m, d), 26);
      push('hero', (c, yy, d) => bHero(c, yy, m, d), 26);
      push('rule', (c, yy, d) => { if (d) { c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(PAD, yy); c.lineTo(W - PAD, yy); c.stroke(); } return 0; }, 22);
      push('kpis', (c, yy, d) => bKpis(c, yy, m, d), (m.kpis && m.kpis.length ? 26 : 0));
      (m.blocks || []).forEach((blk, bi) => {
        if (!blk || (!blk.text && (!blk.items || !blk.items.length))) return;
        const nm = (blk.type || 'text') + ':' + (blk.label || bi);
        if (blk.type === 'kv') push(nm, (c, yy, d) => bKv(c, yy, blk, d, m), 18);
        else if (blk.type === 'chips') push(nm, (c, yy, d) => bChips(c, yy, blk, d, m), 18);
        else if (blk.type === 'bars') push(nm, (c, yy, d) => bBars(c, yy, blk, d, m), 18);
        else if (blk.type === 'list') push(nm, (c, yy, d) => bList(c, yy, blk, d, m), 18);
        else push(nm, (c, yy, d) => bText(c, yy, blk, d, m), 18);
      });
      if (m._qr) push('qr', (c, yy, d) => bQr(c, yy, m, d), 24);
      push('footer', (c, yy, d) => bFooter(c, yy, m, d), 0);
      return steps;
    };

    // 在给定缩放倍数下量一次版面（W 变窄 = 字号变大）
    const measureAt = (z) => {
      W = W_BASE / z;
      const probe = document.createElement('canvas').getContext('2d');
      let y = PAD;
      const steps = buildSteps();
      const plan = [];
      for (const st of steps) {
        const h = st.fn(probe, y, false);
        plan.push({ name: st.name, y: Math.round(y), h: Math.round(h), gap: st.gap });
        y += h + st.gap;
      }
      const contentH = Math.max(Math.ceil(y + PAD - 12), 420);
      return { z: z, W: W, steps: steps, plan: plan, contentH: contentH, H: W * H_RATIO };
    };

    // 量一次基线：内容越少，字号/间距放得越大（上限 1.75×，再大 QR 会喧宾夺主）
    let fit = measureAt(1);
    // 目标：内容占满约 90% 高度，剩下 10% 作为上下呼吸空间再分到间隙
    let zoom = Math.min(1.75, Math.max(1, (H_DESIGN * 0.92) / fit.contentH));
    fit = measureAt(zoom);
    let guard = 0;
    while (fit.contentH > fit.H && zoom > 1.02 && guard < 4) {
      zoom = 1 + (zoom - 1) * 0.78;   // 换行变多放不下时逐步回落
      fit = measureAt(zoom);
      guard++;
    }
    if (fit.contentH > fit.H) fit = measureAt(1);

    const steps = fit.steps;
    const plan = fit.plan;
    const H_avail = fit.H;
    let contentH = fit.contentH;
    let scale = OUT_W / fit.W;
    let yStart = PAD;

    // -12 是量高公式里预留的尾部像素，扣掉它才能保住底部 PAD 留白
    const extra = H_avail - contentH - 12;
    if (extra > 0) {
      // 60% 的余量分给间隙（单个最多 +40），40% 作为上下留白，避免版面被拉散
      const posGaps = steps.filter((st) => st.gap > 0);
      const CAP = 40;
      let remain = extra * 0.6;
      for (let round = 0; round < 6 && remain > 0.5; round++) {
        const share = remain / (posGaps.length || 1);
        let used = 0;
        posGaps.forEach((st) => {
          const added = st._added || 0;
          const can = Math.min(share, CAP - added);
          if (can > 0.01) { st.gap += can; st._added = added + can; used += can; }
        });
        remain -= used;
        if (used < 0.5) break;
      }
      yStart = PAD + remain / 2;
    } else if (extra < 0) {
      // 超高：先压间隙，实在放不下才整体等比缩小（左右留边，绝不裁切）
      const gapSum = steps.reduce((a, st) => a + st.gap, 0) || 1;
      const keep = Math.max(0, 1 + extra / gapSum);
      steps.forEach((st) => { st.gap = st.gap * keep; });
      const afterGap = contentH - gapSum * (1 - keep);
      if (afterGap > H_avail) scale = scale * (H_avail / afterGap);
      contentH = Math.min(afterGap, H_avail);
    }

    OmniCard._plan = plan;
    OmniCard._height = OUT_H;
    OmniCard._zoom = fit.z;
    OmniCard._stats = { H_avail: Math.round(H_avail), contentH: Math.round(contentH), yStart: Math.round(yStart) };
    OmniCard._contentH = contentH;
    const probe2 = document.createElement('canvas').getContext('2d');
    let _yy = yStart;
    OmniCard._layout = steps.map((st) => {
      const hh = st.fn(probe2, _yy, false);
      const o = { name: st.name, y: Math.round(_yy), h: Math.round(hh), gap: Math.round(st.gap) };
      _yy += hh + st.gap;
      return o;
    });
    OmniCard._bottom = Math.round(_yy);

    const cvs = document.createElement('canvas');
    cvs.width = OUT_W; cvs.height = OUT_H;
    const ctx = cvs.getContext('2d');
    paintBg(ctx, OUT_W, OUT_H, R_OUT, m);

    ctx.save();
    ctx.translate((OUT_W - fit.W * scale) / 2, 0);
    ctx.scale(scale, scale);
    rr(ctx, 0, 0, fit.W, H_avail, R_OUT / scale); ctx.clip();
    let y = yStart;
    for (const st of steps) { y += st.fn(ctx, y, true) + st.gap; }
    ctx.restore();

    W = W_BASE;
    return cvs;
  };

  // 移动端（iOS/WKWebView）对图片剪贴板支持极不稳定，这里做成三层降级：
  // 剪贴板 → 系统分享面板（可拷贝） → 预览图长按保存
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent || '')
    || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);

  const canvasToBlob = (cvs) => new Promise((resolve, reject) => {
    try {
      if (cvs && typeof cvs.toBlob === 'function') {
        cvs.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob returned null'))), 'image/png');
        return;
      }
      const dataUrl = cvs.toDataURL('image/png');
      const bin = atob(String(dataUrl).split(',')[1] || '');
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      resolve(new Blob([bytes], { type: 'image/png' }));
    } catch (e) { reject(e); }
  });

  // 兜底预览：图片放在 light DOM 里，长按可「存储到照片 / 拷贝」
  const previewImage = (blob) => new Promise((resolve) => {
    let url = '';
    try { url = URL.createObjectURL(blob); } catch (e) { resolve(false); return; }
    const host = document.createElement('div');
    host.setAttribute('data-omni-card-preview', '1');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(10,12,16,.76);'
      + 'display:flex;align-items:center;justify-content:center;padding:18px;';
    const box = document.createElement('div');
    box.style.cssText = 'background:#fff;border-radius:18px;padding:14px 14px 12px;max-width:94vw;max-height:90vh;'
      + 'overflow:auto;text-align:center;font-family:' + OMNI_FONT_SANS + ';'
      + 'box-shadow:0 24px 60px -24px rgba(0,0,0,.5);';
    box.innerHTML = '<div style="font-size:12.5px;font-weight:650;color:#1d1d1f;margin-bottom:8px;">长按图片 &rarr; 存储到照片 / 拷贝</div>'
      + '<img src="' + url + '" style="max-width:82vw;max-height:60vh;display:block;border-radius:10px;margin:0 auto;'
      + '-webkit-touch-callout:default;user-select:auto;pointer-events:auto;">'
      + '<div style="margin-top:8px;font-size:10.5px;line-height:1.5;color:#8d939c;">当前浏览器不支持直接写剪贴板，请用系统菜单保存或拷贝</div>'
      + '<button type="button" style="margin-top:11px;padding:7px 18px;border-radius:10px;border:0;background:#007AFF;'
      + 'color:#fff;font-size:12.5px;font-weight:600;">关闭</button>';
    host.appendChild(box);
    (document.body || document.documentElement).appendChild(host);
    // 立刻返回：「复制图片」按钮立即显示「长按保存」，弹窗由用户自行关闭
    resolve(true);
    const close = () => {
      host.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
    };
    host.addEventListener('click', (ev) => { if (ev.target === host) close(); });
    const btn = box.querySelector('button');
    if (btn) btn.addEventListener('click', close);
  });

  const shareImage = async (blob, filename) => {
    if (!navigator.share || typeof File === 'undefined') return false;
    try {
      const file = new File([blob], filename || 'ShareCard.png', { type: 'image/png' });
      if (navigator.canShare && !navigator.canShare({ files: [file] })) return false;
      await navigator.share({ files: [file], title: '分享卡片' });
      return true;
    } catch (e) {
      if (e && e.name === 'AbortError') throw e;   // 用户取消 → 交给上层标记「已取消」
      console.warn('[OmniCard] share failed:', e);
      return false;
    }
  };

  const render = (model) => {
    const next = _renderChain.then(() => renderOnce(model));
    _renderChain = next.then(() => {}, () => {});
    return next;
  };

  const save = async (cvs, filename) => {
    let blob = null;
    try { blob = await canvasToBlob(cvs); } catch (e) { console.warn('[OmniCard] export failed:', e); return false; }
    const name = filename || 'ShareCard.png';
    // iOS / WKWebView 里 a[download] 点了没反应：改走分享面板，再退化为长按保存
    if (isIOS()) {
      try { if (await shareImage(blob, name)) return true; }
      catch (e) { if (e && e.name === 'AbortError') return false; }
      await previewImage(blob);
      return true;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  };

  const copy = async (cvs) => {
    // ① 剪贴板：ClipboardItem 里放 Promise（Safari 要求同步构造、在用户手势内调用）
    // 部分无头/受限环境里 clipboard.write 永不 resolve，2.5s 超时后退到 ②③，避免按钮卡在「生成中…」
    try {
      if (navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined') {
        const raced = await Promise.race([
          navigator.clipboard.write([new ClipboardItem({ 'image/png': canvasToBlob(cvs) })]).then(() => 'done'),
          new Promise((res) => setTimeout(() => res('timeout'), 2500))
        ]);
        if (raced === 'done') return { ok: true, mode: 'clipboard' };
      }
    } catch (e) { console.warn('[OmniCard] clipboard image failed:', e); }

    let blob = null;
    try { blob = await canvasToBlob(cvs); } catch (e) { console.warn('[OmniCard] canvas toBlob failed:', e); }

    // ② 系统分享面板：iOS 里可以直接「拷贝」图片
    if (blob) {
      try { if (await shareImage(blob, 'ShareCard.png')) return { ok: true, mode: 'share' }; }
      catch (e) { if (e && e.name === 'AbortError') return { ok: false, mode: 'cancelled' }; }
    }

    // ③ 预览图：长按保存 / 拷贝
    if (blob) { await previewImage(blob); return { ok: true, mode: 'preview' }; }
    return { ok: false, mode: 'unsupported' };
  };

  // 按钮文案：支持旧调用（布尔）与新结果对象
  const label = (res) => {
    if (res === true) return '已复制';
    if (res && res.ok) {
      if (res.mode === 'share') return '已分享';
      if (res.mode === 'preview') return '长按保存';
      return '已复制';
    }
    return (res && res.mode === 'cancelled') ? '已取消' : '不支持';
  };

  return { render: render, save: save, copy: copy, label: label, preview: previewImage, loadImage: loadImage, genQR: genQR, W: W };
})();


// ============================================================
// 主题管理（6 个站点共用一份，避免各写一遍）
// ============================================================
const OmniTheme = {
  create(key, state) {
    return {
      init(hostElement) {
        if (state.isDarkMode === null) {
          const stored = (typeof GM_getValue === 'function') ? GM_getValue(key, null) : null;
          state.isDarkMode = stored !== null ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        this.apply(hostElement);
      },
      toggle(hostElement) {
        state.isDarkMode = !state.isDarkMode;
        if (typeof GM_setValue === 'function') GM_setValue(key, state.isDarkMode);
        this.apply(hostElement);
      },
      apply(hostElement) {
        if (!hostElement) return;
        if (state.isDarkMode) hostElement.classList.add('dark');
        else hostElement.classList.remove('dark');
      }
    };
  }
};

// ============================================================
// 渲染兜底：面板模板抛错时给出可见提示，避免整块 UI 静默消失
// ============================================================
const OmniPanelFallback = {
  html(err) {
    const msg = String((err && err.message) || err || '').replace(/[<>&]/g, '').slice(0, 120);
    return '<aside style="position:fixed;right:16px;bottom:16px;z-index:2147483647;width:300px;'
      + 'background:#fff;color:#1d1d1f;border-radius:16px;padding:16px;'
      + 'box-shadow:0 20px 44px -22px rgba(0,0,0,.45);font-family:' + OMNI_FONT_SANS + '">'
      + '<div style="font-size:13px;font-weight:650;margin-bottom:6px;">解析失败</div>'
      + '<div style="font-size:12px;line-height:1.5;color:#5b6068;">页面结构可能已改版，刷新后可重试一次。</div>'
      + '<div style="margin-top:8px;font-family:' + OMNI_FONT_MONO + ';font-size:10.5px;color:#8d939c;word-break:break-all;">' + msg + '</div>'
      + '</aside>';
  }
};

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
      if (d.description.length > 1000) {
        d.description = d.description.slice(0, 997) + '...';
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
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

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
      const meta = [
        { k: '开发商', v: data.developer },
        { k: '发行商', v: data.publisher },
        { k: '发行日期', v: data.releaseDate },
        { k: '平台', v: data.platforms },
        { k: '玩家评测', v: [data.reviewScoreDisplay, data.reviewCount].filter(Boolean).join(' · ') }
      ].filter((it) => it.v && it.v !== '未展示');
      if (meta.length) blocks.push({ type: 'kv', label: '发行信息', items: meta });
      if (data.userTags && data.userTags.length) blocks.push({ type: 'chips', label: '用户标签', items: data.userTags, max: 10 });
      if (data.systemRequirements) blocks.push({ type: 'text', label: '系统需求', text: data.systemRequirements, maxLines: 4 });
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
            if (span) span.textContent = OmniCard.label(ok);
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        let rawData;
        try {
          rawData = await SteamExtractor.run();
        } catch (err) {
          console.error('[SteamExtractor] 抽取失败:', err);
          const _host = this.createHost();
          _host.innerHTML = OmniPanelFallback.html(err);
          return;
        }
        const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, appId: rawData.appId, review: rawData.reviewScoreDisplay,
          desc: (rawData.description || '').length, about: (rawData.aboutGame || '').length });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        try {
                  shadow.innerHTML = View.build(rawData);
                  InteractionController.bind(shadow, rawData);
                } catch (err) {
                  console.error('[OmniExtractor] 面板渲染失败:', err);
                  shadow.innerHTML = OmniPanelFallback.html(err);
                  const _p = shadow.querySelector('.panel'), _l = shadow.querySelector('.launcher');
                  if (_p && _l) { _l.hidden = true; _p.hidden = false; }
                  return;
                }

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
      if (d.description.length > 1000) d.description = d.description.slice(0, 997) + '...';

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
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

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
      const meta = [
        { k: '更新日期', v: data.lastUpdated },
        { k: '内容分级', v: data.contentRating },
        { k: '系统要求', v: data.requiresAndroid },
        { k: '开发者', v: data.developer }
      ].filter((it) => it.v && it.v !== '未展示');
      if (meta.length) blocks.push({ type: 'kv', label: '应用信息', items: meta });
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
            if (span) span.textContent = OmniCard.label(ok);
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        try {
          console.log('[GooglePlayExtractor] Starting extraction...');
          let rawData;
          try {
            rawData = await GooglePlayExtractor.run();
          } catch (err) {
            console.error('[GooglePlayExtractor] 抽取失败:', err);
            const _host = this.createHost();
            _host.innerHTML = OmniPanelFallback.html(err);
            return;
          }
          if (!rawData) {
            console.log('[GooglePlayExtractor] No data returned (not a detail page or fetch failed)');
            return;
          }
          console.log('[GooglePlayExtractor] Data extracted:', rawData.name, '| Package:', rawData.appId);

          const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, appId: rawData.appId, rating: rawData.ratingDisplay,
            desc: (rawData.description || '').length, whatsNew: (rawData.whatsNew || '').length });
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
    developer: ['seller', 'developer', '销售商', '銷售商', '供应商', '供應商', '开发者', '開發者', '開発者', 'デベロッパ', '販売元', '판매자', '개발자', 'anbieter', 'éditeur', 'desarrollador', 'sviluppatore'],
    compatibility: ['compatibility', '兼容性', '相容性', '互換性', '호환성', 'kompatibilität', 'compatibilité', 'compatibilidad', 'compatibilità'],
    iap: ['in-app purchases', 'in-app purchase', 'app 内购买项目', 'app 内购买', 'app 內購買項目', 'app 內購買', '應用程式內購買', '應用內購買', '应用内购买', 'app内购买', 'app內購買', 'app内购', 'app內購', '内购', '內購', 'アプリ内購入', 'アプリ内購入項目', 'アプリ内課金', 'app内課金', '앱 내 구입', '인앱 결제', '인앱 구입', 'in-app-käufe', 'achats intégrés', 'compras dentro de la app', 'acquisti in-app'],
    languages: ['language', 'languages', '语言', '語言', '言語', '언어', 'sprache', 'sprachen', 'langue', 'langues', 'idioma', 'idiomas', 'lingua'],
    size: ['size', '大小', '檔案大小', '文件大小', 'サイズ', '크기', 'größe', 'taille', 'tamaño', 'dimensione'],
    ageRating: ['age rating', 'age band', 'rated', '年龄分级', '年齡分級', '年龄限制', '年齡限制', '分级', '分級', '年齢制限', 'レーティング', '연령 등급', '연령등급', '이용 등급', '등급', 'altersfreigabe', 'classification', 'clasificación'],
    category: ['category', 'categories', '类别', '類別', '分类', '分類', 'カテゴリ', '카테고리', 'kategorie', 'catégorie', 'categoría', 'categoria'],
    priceKeywords: ['in-app', '内购买', '內購買', '内课金', 'アプリ内購入', 'アプリ内課金', '앱 내 구입', '인앱', '購入', '구매', 'käufe', 'intégrés', 'compras', 'acquisti']
  };

  // 各语区「App 内购买」标题的兜底正则（含日本区实际使用的「アプリ内購入」）
  const IAP_TITLE_RE = /(in[\s-]?app\s*purchase|app\s*[內内]購買|app\s*[内內]购买|應用程式內購買|應用內購買|アプリ内(?:購入|課金)|app内課金|앱\s*내\s*구입|인앱\s*(?:결제|구입))/i;
 
  const STATE = { currentUrl: location.href, renderTimer: null, lastDataHash: null, isDarkMode: null, customLink: null };

  function detectStorefront() {
    const seg = (String(location.pathname).match(/^\/([a-zA-Z]{2})(?:\/|$)/) || [])[1];
    const key = (seg || '').toLowerCase();
    return /^[a-z]{2}$/.test(key) ? key : 'us';
  }

  function buildStoreLink(appId, path) {
    if (!appId) return String(location.href).split('?')[0];
    const key = /^[a-z]{2}$/i.test(String(path || '')) ? String(path).toLowerCase() : 'us';
    return `https://apps.apple.com/${key}/app/id${appId}`;
  }

  // 自定义链接归一化：空 -> ''；带协议原样保留；裸域名/路径补 https://
  function normalizeCustomLink(raw) {
    const v = String(raw == null ? '' : raw).trim();
    if (!v) return '';
    if (/^[a-z][a-z0-9+.\-]*:\/\//i.test(v)) return v;
    if (/^[^\s\/]+\.[^\s\/]{2,}(?:[\/?#].*)?$/i.test(v)) return 'https://' + v;
    return '';
  }
 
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

  // 港台 / 日本 / 韩国商店的类目是本地化文本，直接映射成中文
  const CATEGORY_MAP = {
    '生產力工具': '效率', '生產力': '效率', '工具程式': '工具', '社交網絡': '社交', '社交網絡服務': '社交', '財經': '财务', '相片與影片': '摄影与录像', '相片和影片': '摄影与录像', '生活品味': '生活', '旅遊與地方資訊': '旅游', '新聞與雜誌': '新闻', '遊戲': '游戏', '娛樂': '娱乐', '社交網路': '社交',
    '照片和影片': '摄影与录像', '音樂': '音乐', '健康與健身': '健康健美', '理財': '财务',
    '教育': '教育', '天氣': '天气', '旅遊': '旅游', '新聞': '新闻', '體育': '体育',
    '圖書': '图书', '參考': '参考', '導航': '导航', '商業': '商务', '生活風格': '生活',
    '購物': '购物', '美食佳飲': '美食佳饮', '醫療': '医疗', '圖形與設計': '图形与设计',
    '開發工具': '开发工具', '型錄': '目录', '雜誌與報紙': '杂志与报纸', '兒童': '儿童',
    '仕事効率化': '效率', 'ユーティリティ': '工具', 'ゲーム': '游戏', 'エンターテインメント': '娱乐',
    'ソーシャルネットワーキング': '社交', '写真とビデオ': '摄影与录像', 'ミュージック': '音乐',
    'ヘルスケア/フィットネス': '健康健美', 'ファイナンス': '财务', 'ブック': '图书', '辞書/参考書': '参考',
    'ナビゲーション': '导航', 'ビジネス': '商务', 'ライフスタイル': '生活', 'ショッピング': '购物',
    'フード/ドリンク': '美食佳饮', 'メディカル': '医疗', 'グラフィック/デザイン': '图形与设计',
    '開発者ツール': '开发工具', 'カタログ': '目录', '雑誌/新聞': '杂志与报纸', 'キッズ': '儿童',
    'アクション': '动作', 'アドベンチャー': '冒险', 'アーケード': '街机', 'ボード': '桌游',
    'カード': '牌类', 'カジュアル': '休闲', 'ファミリー': '家庭', 'パズル': '解谜',
    'レーシング': '赛车', 'ロールプレイング': '角色扮演', 'シミュレーション': '模拟',
    'ストラテジー': '策略', 'トリビア': '问答', 'ワード': '文字',
    '생산성': '效率', '유틸리티': '工具', '엔터테인먼트': '娱乐', '소셜 네트워킹': '社交',
    '사진 및 비디오': '摄影与录像', '음악': '音乐', '건강 및 피트니스': '健康健美', '금융': '财务',
    '날씨': '天气', '여행': '旅游', '뉴스': '新闻', '스포츠': '体育', '도서': '图书', '참고': '参考',
    '내비게이션': '导航', '비즈니스': '商务', '라이프스타일': '生活', '쇼핑': '购物',
    '음식 및 음료': '美食佳饮', '의료': '医疗', '그래픽 및 디자인': '图形与设计', '개발자 도구': '开发工具',
    '카탈로그': '目录', '잡지 및 신문': '杂志与报纸', '키즈': '儿童'
  };
  const translateCategory = (text) => {
    const t = Utils.clean(text);
    if (!t) return '未展示';
    if (CATEGORY_MAP[t]) return CATEGORY_MAP[t];
    const key = Object.keys(CATEGORY_MAP).find((k) => t.includes(k));
    if (key) return CATEGORY_MAP[key];
    // 英文多词类目（Social Networking 等）整串精确命中，绕开逐词替换的局限
    const lower = t.toLowerCase();
    if (TRANSLATE_MAP[lower]) return TRANSLATE_MAP[lower];
    const hit = Object.keys(TRANSLATE_MAP).find((k) => lower === k || lower.includes(k));
    return hit ? TRANSLATE_MAP[hit] : translateText(t);
  };

  const translateText = (text) => {
    if (!text) return text;
    const raw = String(text);
    const whole = raw.trim().toLowerCase();
    if (TRANSLATE_MAP[whole]) return TRANSLATE_MAP[whole];
    // 先按分隔符切段，每段整词匹配；未命中的段再退化为逐词替换
    return raw.split(/([,，、\/]|\s+and\s+)/i).map((seg) => {
      const key = seg.trim().toLowerCase();
      if (!key) return seg;
      if (TRANSLATE_MAP[key]) return seg.replace(seg.trim(), TRANSLATE_MAP[key]);
      return seg.replace(/[A-Za-z][A-Za-z\s&]*[A-Za-z]/g, (m) => TRANSLATE_MAP[m.toLowerCase().trim()] || m);
    }).join('');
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
        const globalPriceRegex = /(?:HK\$|NT\$|[$€£¥₩￦₹₪₫฿]|USD|EUR|GBP|CNY|JPY|KRW|HKD|TWD)\s?\d|\d+\s*(?:円|원)|^(free|免费|免費|無料|무료|gratis|gratuit)/i;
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
        const DESC_LIMIT = 1000;
        const clipDesc = (t) => (t.length > DESC_LIMIT ? t.slice(0, DESC_LIMIT - 3) + '...' : t);
        const isSkipSection = (el) => {
          const section = el.closest('section');
          if (!section) return false;
          const heading = section.querySelector('h2, h3, [class*="heading"]');
          return skipRe.test(Utils.clean(heading?.textContent));
        };
        // 一次定位评分区块，后续所有判断直接比较文档位置（原来每个元素都重扫全部标题）
        const ratingAnchor = (() => {
          for (const h of document.querySelectorAll('h2, h3, [class*="heading"]')) {
            if (skipRe.test(Utils.clean(h.textContent))) return h;
          }
          return null;
        })();
        const isAfterRatings = (el) => !!(ratingAnchor && (el.compareDocumentPosition(ratingAnchor) & Node.DOCUMENT_POSITION_PRECEDING));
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
        // 取「最长的正文段」而不是第一个 ≥80 字的段，避免抓到副标题/短说明
        let sectionDesc = '';
        for (const sec of main.querySelectorAll('section, .shelf')) {
          const head = Utils.clean(sec.querySelector('h1, h2, h3')?.textContent);
          if (head && (skipRe.test(head) || junkHead.test(head))) continue;
          // 先取折叠正文节点；没有则拼接该区块内的多个段落（<p><div> 会被解析器拆开）
          const clamp = sec.querySelector('.multiline-clamp__text, .we-clamp__text');
          let txt = clamp ? Utils.clean(clamp.textContent) : '';
          if (!txt) {
            txt = Array.from(sec.querySelectorAll('p'))
              .map((el) => Utils.clean(el.textContent))
              .filter((t) => t.length >= 20)
              .join('\n');
          }
          if (txt.length >= 80 && !isReviewContent(txt) && txt.length > sectionDesc.length) sectionDesc = txt;
        }
        if (sectionDesc) return clipDesc(sectionDesc);

        const candidates = [
          document.querySelector('section[data-test-id="app-description"]'),
          document.querySelector('[itemprop="description"]'),
          document.querySelector('[class*="description"]'),
          document.querySelector('.information-list__item__content')
        ].filter(Boolean);
        for (const descEl of candidates) {
          if (isSkipSection(descEl) || isAfterRatings(descEl)) continue;
          const txt = Utils.clean(descEl.textContent);
          if (txt.length > 20 && !isReviewContent(txt)) return clipDesc(txt);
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
        if (jsonDesc.length > 20) return clipDesc(jsonDesc);

        // 最后兜底：全页找最长的正文段落（section → 标题只算一次）
        const headCache = new Map();
        const headOf = (sec) => {
          if (!sec) return '';
          if (headCache.has(sec)) return headCache.get(sec);
          const h = Utils.clean(sec.querySelector('h1, h2, h3')?.textContent);
          headCache.set(sec, h);
          return h;
        };
        let best = '';
        for (const el of main.querySelectorAll('p, span')) {
          const head = headOf(el.closest('section'));
          if (head && (skipRe.test(head) || junkHead.test(head))) continue;
          const t = Utils.clean(el.textContent);
          if (t.length > best.length && t.length >= 120 && !isReviewContent(t)) best = t;
        }
        if (best) return clipDesc(best);
        return '暂无介绍';
      } catch { return '解析异常'; }
    },

    getCategory() {
      try {
        const row = this.getRowByKeys(I18N_DICT.category);
        const text = Utils.clean(row?.textContent);
        if (text) return translateCategory(text);
        const link = document.querySelector('a[href*="/category/"], a[href*="/chart/"]');
        if (link) return translateCategory(Utils.clean(link.textContent));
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
          // 纯中文/日文名无法拼 slug，直接按原名进站内搜索
          return `https://rantbase.app/zh/search?q=${encodeURIComponent(slugName)}`;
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
 
    _jsonStr(raw) {
      try { return JSON.parse('"' + raw + '"'); } catch (e) { return raw; }
    },

    // 从页面内嵌 JSON（shoebox / hydration 数据）里抠内购清单，绕开各区 DOM 差异
    parseIapFromJson() {
      const empty = { items: [], summary: '' };
      try {
        const blobs = Array.from(document.querySelectorAll('script'))
          .map((el) => el.textContent || '')
          .filter((t) => t.indexOf('leadingText') !== -1 && t.indexOf('trailingText') !== -1);
        const blockRe = /"title"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"summary"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"items"\s*:\s*\[([\s\S]{0,6000}?)\]/g;
        const pairRe = /"leadingText"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"trailingText"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
        for (const blob of blobs) {
          blockRe.lastIndex = 0;
          let m;
          while ((m = blockRe.exec(blob))) {
            const title = this._jsonStr(m[1]);
            if (!IAP_TITLE_RE.test(title)) continue;
            const summary = this._jsonStr(m[2]);
            const items = [];
            pairRe.lastIndex = 0;
            let p;
            while ((p = pairRe.exec(m[3]))) {
              const name = Utils.clean(this._jsonStr(p[1]));
              const price = Utils.clean(this._jsonStr(p[2]));
              if (name || price) items.push({ name, price });
            }
            if (items.length) return { items: items.slice(0, CONFIG.MAX_IAP_ITEMS), summary };
            if (!empty.summary) empty.summary = summary;
          }
        }
      } catch (e) { /* 解析失败就回退到 DOM 结果 */ }
      return empty;
    },

    parseIap() {
      try {
        // 只认「内购」标签行，避免把语言/隐私等 <details> 行误当成内购
        let row = this.getRowByKeys(I18N_DICT.iap);
        if (!row) {
          const dt = Array.from(document.querySelectorAll('#information dt')).find((el) => IAP_TITLE_RE.test(el.textContent));
          row = (dt && dt.nextElementSibling) || null;
        }
        const details = row ? row.querySelector('details') : null;
        const summaryText = Utils.clean(details ? details.querySelector('summary')?.textContent : '');
        const rowText = Utils.clean(row ? row.textContent : '');
        const hasText = summaryText || rowText;

        // li -> {name, price}：兼容 span 直连 / .text-pair / 两段 div / 纯文本
        const readPair = (el) => {
          if (!el) return null;
          const spans = Array.from(el.children).filter((c) => c.tagName === 'SPAN').map((sp) => Utils.clean(sp.textContent));
          return spans.length >= 2 ? { name: spans[0], price: spans[spans.length - 1] } : null;
        };
        let items = Array.from(details ? details.querySelectorAll('li') : []).map((li) => {
          const direct = readPair(li);
          if (direct) return direct;
          const pair = li.querySelector('.text-pair') || Array.from(li.querySelectorAll('div')).find((d) => readPair(d));
          if (pair) return readPair(pair);
          const text = Utils.clean(li.textContent);
          const m = text.match(/^(.*?)\s*((?:HK\$|NT\$|[$€£¥₩￦₹])?\s?[\d.,]+\s*(?:元|円|원)?|免费|免費|無料|무료|free)$/i);
          return m && m[1] ? { name: Utils.clean(m[1]), price: Utils.clean(m[2]) } : null;
        }).filter(Boolean).slice(0, CONFIG.MAX_IAP_ITEMS);

        // DOM 抓不到条目时，用页面内嵌 JSON 兜底（各区结构一致，含日本区）
        let jsonSummary = '';
        if (items.length === 0) {
          const fromJson = this.parseIapFromJson();
          jsonSummary = fromJson.summary;
          items = fromJson.items;
        }

        const flagText = Utils.clean(hasText || jsonSummary);
        const isNegative = /^(no|none|无|無|沒有|没有|なし|없음|아니요|nein|non|falso|não|nao|недоступно)$/i.test(flagText);
        const isPositive = /^(yes|是|有|あり|사용 가능|예|ja|oui|sim|sí|si|available|возможно|可)$/i.test(flagText);
        let hasIapFlag = details !== null || items.length > 0 || isPositive
          || I18N_DICT.priceKeywords.some((k) => flagText.toLowerCase().includes(k));
        if (isNegative) hasIapFlag = false;
        return { details, hasIap: !!hasIapFlag, items };
      } catch (e) { return { details: null, hasIap: false, items: [] }; }
    },

    fetchLowestPrice(appId) {
      return new Promise((resolve) => {
        const url = `https://appstoreprice.org/zh/apps/${appId}`;
        const defaultData = { price: '暂无数据', region: '', url };
        if (!appId) return resolve({ price: '未知', region: '', url: '' });

        // 30 分钟缓存：反复展开/刷新不再重复抓取
        const CACHE_KEY = `appstore_lowest_${appId}`;
        const TTL = 30 * 60 * 1000;
        try {
          const cached = GM_getValue(CACHE_KEY, null);
          if (cached && cached.t && cached.d && (Date.now() - cached.t) < TTL) return resolve(cached.d);
        } catch (e) { /* 缓存不可用就直连 */ }
        const finish = (val) => {
          try { GM_setValue(CACHE_KEY, { t: Date.now(), d: val }); } catch (e) { /* 忽略配额错误 */ }
          resolve(val);
        };

        GM_xmlhttpRequest({
          method: 'GET',
          url,
          timeout: 8000,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36' },
          onload: function (response) {
            try {
              if (response.status !== 200) return finish({ price: '需验证/受限', region: '', url });
              const doc = new DOMParser().parseFromString(response.responseText, 'text/html');
              const rows = Array.from(doc.querySelectorAll('table tr, tbody tr'));
              const cnyRows = [];
              const otherRows = [];

              const pickRegion = (cells) => {
                for (const cell of cells) {
                  let v = Utils.clean(cell);
                  if (!v || /^\d+$/.test(v) || /^\[\d+\]$/.test(v) || v.includes('低价区') || v.length >= 25) continue;
                  v = v.replace(/[()（）\[\]]/g, '').replace(/\b\d+\b/g, '').trim();
                  if (v) return v;
                }
                return '';
              };

              rows.forEach((row) => {
                const cells = Array.from(row.querySelectorAll('td, th')).map((c) => Utils.clean(c.textContent));
                if (cells.length < 2) return;
                const rowText = cells.join(' ');
                const region = pickRegion(cells);
                if (!region) return;

                // 有人民币折算 → 可跨区比较
                const cny = rowText.match(/[¥￥]\s*([\d.,]+)/);
                if (cny) {
                  const rmb = parseFloat(cny[1].replace(/,/g, ''));
                  if (isNaN(rmb)) return;
                  const nums = (rowText.replace(/[¥￥]\s*[\d.,]+/g, '').match(/[\d,.]+/g) || [])
                    .filter((n) => n.replace(/,/g, '').length >= 3);
                  const amount = nums.sort((a, b) => b.length - a.length)[0] || '';
                  const code = (rowText.replace(/CNY|RMB/gi, '').match(/[a-zA-Z]{3}/) || [''])[0].toUpperCase();
                  cnyRows.push({ rmb, region, full: amount ? (code ? `${code} ${amount}` : amount) : '' });
                  return;
                }
                // 没有人民币列 → 退化为「某区标价（未折算）」
                const foreign = rowText.match(/(HK\$|NT\$|A\$|C\$|S\$|R\$|[$€£¥₩￦₹])\s*([\d.,]+)/);
                if (foreign) {
                  otherRows.push({ region, full: `${foreign[1]} ${foreign[2]}` });
                }
              });

              if (cnyRows.length) {
                cnyRows.sort((a, b) => a.rmb - b.rmb);
                const best = cnyRows[0];
                return finish({
                  price: Utils.clean(best.full ? `${best.full} (约¥${best.rmb})` : `约¥${best.rmb}`),
                  region: Utils.clean(best.region) || '海外区',
                  url
                });
              }
              if (otherRows.length) {
                const first = otherRows[0];
                return finish({ price: `${first.full}（未折算）`, region: Utils.clean(first.region) || '海外区', url });
              }
              finish({ price: '未录入', region: '海外区', url });
            } catch (e) { finish({ price: '解析失败', region: '', url }); }
          },
          onerror: () => finish({ price: '网络错误', region: '', url }),
          ontimeout: () => finish({ price: '请求超时', region: '', url })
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
            const t = setTimeout(() => { obs.disconnect(); resolve(); }, 400);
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
      const storefront = detectStorefront();
      return {
        name: this.getName(),
        developer: this.getDeveloper(),
        price: localPrice,
        isFree: /^(free|免费|免費|無料|무료|gratis|gratuit)/i.test(localPrice),
        ratingScore: ratingData.score,
        ratingCount: ratingData.count,
        compatibility: this.getCompatibility(),
        iconUrl: this.getIconUrl(),
        appId,
        hasIap: iap.hasIap && (iap.items.length > 0 || iap.details !== null),
        iapItems: iap.items,
        pageUrl: buildStoreLink(appId, storefront),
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
 
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);
 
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
      // 语言排序：简体中文 → 繁体中文 → English → 其他（保持原始顺序）
      const LANG_RULES = [
        /^(简体中文|簡體中文|簡体中文|中文\s*[（(]\s*简[体體]\s*[)）]|chinese\s*[,，]?\s*\(?\s*simplified|simplified\s*chinese|zh[-_]?hans)/i,
        /^(繁体中文|繁體中文|中文\s*[（(]\s*繁[体體]\s*[)）]|chinese\s*[,，]?\s*\(?\s*traditional|traditional\s*chinese|zh[-_]?hant)/i,
        /^(英语|英語|英文|english)/i
      ];
      const langRank = (name) => {
        const t = String(name || '').trim();
        for (let i = 0; i < LANG_RULES.length; i++) { if (LANG_RULES[i].test(t)) return i; }
        return LANG_RULES.length;
      };
      const sortedLangs = String(data.languages || '')
        .split(/[,，、\/]/).map((x) => x.trim()).filter(Boolean)
        .map((n, i) => ({ n: n, i: i, r: langRank(n) }))
        .sort((a, b) => (a.r - b.r) || (a.i - b.i))
        .map((x) => x.n);

      const meta = [
        { k: '开发者', v: data.developer },
        { k: '类别', v: data.category },
        { k: '年龄分级', v: data.ageRating },
        { k: '语言', v: sortedLangs.slice(0, 3).join(' / ') }
      ].filter((it) => it.v && it.v !== '未展示' && it.v !== '未识别');
      if (meta.length) blocks.push({ type: 'kv', label: '基本信息', items: meta });
      if (data.description) blocks.push({ type: 'text', label: '简介', text: data.description, maxLines: 6 });
      const memo = (typeof STATE !== 'undefined' && STATE.memo) || data.memo || '';
      if (memo) blocks.push({ type: 'text', label: '备注', text: memo, maxLines: 5 });
      // 扫码目标：填了自定义链接就用自定义链接，没填才回退到精简链接
      const customQrUrl = (typeof STATE !== 'undefined' && STATE.customLink) ? STATE.customLink : '';
      const qrTarget = customQrUrl || data.pageUrl;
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
        qr: qrTarget,
        qrLabel: qrTarget,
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
 
      // 二维码：库未就绪时重试，彻底失败则降级为「点击复制链接」，不再永久停在「库加载中」
      const paintQr = (holder, text, tries) => {
        if (!holder) return;
        if (typeof QRCode === 'undefined') {
          if ((tries || 0) < 3) {
            holder.innerHTML = '<span style="font-size:10px;color:var(--ink-faint);">二维码加载中…</span>';
            setTimeout(() => paintQr(holder, text, (tries || 0) + 1), 700);
            return;
          }
          holder.innerHTML = '<span style="font-size:10px;color:var(--ink-faint);line-height:1.4;">二维码库未加载<br>点击复制链接</span>';
          holder.style.cursor = 'pointer';
          holder.onclick = (ev) => { ev.stopPropagation(); Utils.copy(text); };
          return;
        }
        holder.innerHTML = '';
        try {
          new QRCode(holder, {
            text: text,
            width: 110,
            height: 110,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
          });
        } catch (e) {
          holder.innerHTML = '<span style="font-size:10px;color:#ff3b30;">生成失败</span>';
          console.error('[AppStoreExtractor] QR error:', e);
        }
      };
      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      paintQr(qrCanvasHolder, data.pageUrl);

      // 移动端没有 hover：点「精简链接」行也能展开二维码
      const linkRow = qrCanvasHolder && qrCanvasHolder.closest('.metric');
      const linkPopup = linkRow && linkRow.querySelector('.qr-popup');
      if (linkRow && linkPopup) {
        linkRow.style.cursor = 'pointer';
        linkRow.addEventListener('click', (ev) => {
          if (ev.target.closest('.mini-copy-btn')) return;
          linkPopup.classList.toggle('qr-open');
        });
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
          if (sharecardCopyBtn.dataset.busy === '1') return; // 防连点并发渲染
          sharecardCopyBtn.dataset.busy = '1';
          setTimeout(() => { delete sharecardCopyBtn.dataset.busy; }, 6000);
          const spanEl = sharecardCopyBtn.querySelector('span');
          if (spanEl) spanEl.textContent = '生成中…';
          try {
            const ok = await ShareCard.copyToClipboard(data, shadow);
            sharecardCopyBtn.classList.add('success');
            if (spanEl) spanEl.textContent = OmniCard.label(ok);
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
          if (sharecardExportBtn.dataset.busy === '1') return; // 防连点并发渲染
          sharecardExportBtn.dataset.busy = '1';
          setTimeout(() => { delete sharecardExportBtn.dataset.busy; }, 6000);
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
        const url = normalizeCustomLink(customLinkInput?.value);
        if (!url || !customQrHolder) return;
        STATE.customLink = url;
        if (customLinkInput && customLinkInput.value !== url) customLinkInput.value = url;
        paintQr(customQrHolder, url);
        customQrPopup?.classList.add('qr-active');
      };

      if (customLinkBtn && customLinkInput) {
        // 面板重渲染后回填已保存的自定义链接，保证「输入框」与「卡片二维码」一致
        if (STATE.customLink) customLinkInput.value = STATE.customLink;
        customLinkBtn.addEventListener('click', generateCustomQr);
        customLinkInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); generateCustomQr(); }
        });
        // 边输入边同步：清空即回退到精简链接
        const syncCustomLink = () => {
          const normalized = normalizeCustomLink(customLinkInput.value);
          STATE.customLink = normalized || null;
          // 二维码弹窗已展示时，跟随输入实时刷新，避免扫码结果与卡片不一致
          if (normalized && customQrPopup && customQrPopup.classList.contains('qr-active')) generateCustomQr();
        };
        customLinkInput.addEventListener('input', syncCustomLink);
        customLinkInput.addEventListener('blur', () => {
          syncCustomLink();
          if (STATE.customLink && customLinkInput.value !== STATE.customLink) customLinkInput.value = STATE.customLink;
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        let rawData;
        try {
          rawData = await AppExtractor.run();
        } catch (err) {
          console.error('[AppStoreExtractor] 抽取失败:', err);
          rawData = {
            name: '解析失败', developer: '页面结构可能已改版', price: '未识别', isFree: false,
            ratingScore: '—', ratingCount: '', compatibility: '—', iconUrl: '',
            appId: (location.pathname.match(/id(\d+)/) || [])[1] || '',
            hasIap: false, iapItems: [], pageUrl: location.href.split('?')[0],
            rantbaseUrl: 'https://rantbase.app', lowestPrice: { price: '—', region: '', url: '' },
            languages: '', size: '', description: '页面结构可能已改版，可刷新重试。',
            category: '未展示', ageRating: '未展示'
          };
        }
        const dataHash = JSON.stringify({ appId: rawData.appId, price: rawData.price, compatibility: rawData.compatibility, iapCount: rawData.iapItems.length,
          name: rawData.name, desc: (rawData.description || '').length, cat: rawData.category, lang: (rawData.languages || '').length,
          iapFirst: (rawData.iapItems[0] || {}).name || '' });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;
 
        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        try {
                  shadow.innerHTML = View.build(rawData);
                  InteractionController.bind(shadow, rawData);
                } catch (err) {
                  console.error('[OmniExtractor] 面板渲染失败:', err);
                  shadow.innerHTML = OmniPanelFallback.html(err);
                  const _p = shadow.querySelector('.panel'), _l = shadow.querySelector('.launcher');
                  if (_p && _l) { _l.hidden = true; _p.hidden = false; }
                  return;
                }
 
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
          await update('description', '.app-desc-text');
          await update('languages', '.lang-text');
          // App 内购买项目名称：列表与分享卡片一起更新
          if (rawData.iapItems && rawData.iapItems.length) {
            const nodes = Array.from(shadow.querySelectorAll('.iap-list .iap-name'));
            for (let i = 0; i < rawData.iapItems.length; i++) {
              const item = rawData.iapItems[i];
              if (!item || !item.name) continue;
              const zh = await OmniTranslator.auto(item.name);
              if (zh && zh !== item.name) {
                item.name = zh;
                if (nodes[i]) {
                  nodes[i].textContent = zh;
                  if (nodes[i].getAttribute('title')) nodes[i].setAttribute('title', zh);
                }
              }
            }
          }
        })();
      }, delay);
    }
  };
 
  const PageObserver = {
    init() {
      CoreBridge.execute(500);
      const observer = new MutationObserver(() => {
        if (location.href !== STATE.currentUrl) {
          // 切换到另一个 App 时清掉上一条自定义链接，避免卡片二维码指向旧链接
          const prevAppId = (STATE.currentUrl.match(/id(\d+)/) || [])[1];
          const nextAppId = (location.pathname.match(/id(\d+)/) || [])[1];
          if (prevAppId !== nextAppId) STATE.customLink = null;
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
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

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
      const meta = [
        { k: 'Bundle ID', v: data.bundleId },
        { k: '过期时间', v: data.expiration },
        { k: '安装包大小', v: data.appSize },
        { k: '平台', v: data.platforms },
        { k: '类别', v: data.category },
        { k: '开发者', v: data.developer }
      ].filter((it) => it.v && it.v !== '未展示');
      if (meta.length) blocks.push({ type: 'kv', label: '测试信息', items: meta });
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
            if (span) span.textContent = OmniCard.label(ok);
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        let rawData;
        try {
          rawData = await TFExtractor.run();
        } catch (err) {
          console.error('[TFExtractor] 抽取失败:', err);
          const _host = this.createHost();
          _host.innerHTML = OmniPanelFallback.html(err);
          return;
        }
        const dataHash = JSON.stringify({ name: rawData.name, version: rawData.version, bundleId: rawData.bundleId, betaStatus: rawData.betaStatus,
          desc: (rawData.description || '').length });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        try {
                  shadow.innerHTML = View.build(rawData);
                  InteractionController.bind(shadow, rawData);
                } catch (err) {
                  console.error('[OmniExtractor] 面板渲染失败:', err);
                  shadow.innerHTML = OmniPanelFallback.html(err);
                  const _p = shadow.querySelector('.panel'), _l = shadow.querySelector('.launcher');
                  if (_p && _l) { _l.hidden = true; _p.hidden = false; }
                  return;
                }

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

  // 仅在商品详情页运行：购买/结算/账号等页面以及 iframe 里不弹卡片
  const isProductPage = () => {
    const p = location.pathname || '';
    const q = location.search || '';
    if (/\/(purchase|checkout|order|account|browse|wishlist|news|sales-and-specials)(\/|$)/i.test(p)) return false;
    if (/(?:^|[?&])(purchase|checkout|order)=/i.test(q)) return false;
    return /\/(p|bundles)\/[^/?#]+/.test(p);
  };
  const removeHost = () => {
    document.querySelectorAll('#epic-game-extractor-host').forEach((el) => el.remove());
  };
  if (window.top !== window.self) return;            // 购买流程常在 iframe 中渲染
  if (!isProductPage()) { removeHost(); return; }    // 购买/结算页直接不注入
  console.log('[OmniExtractor] Running Epic Game Extractor...');


// ══════════════════════════════════════════════
  // Module 1: CONFIG
  // ══════════════════════════════════════════════
  const CONFIG = {
    HOST_ID: 'epic-game-extractor-host',
    STORAGE_THEME_KEY: 'epic_game_extractor_theme',
    DEBOUNCE_DELAY: 400,
    GRAPHQL_URL: 'https://store-site-backend-static.ak.epicgames.com/graphql',
    // Epic 的 GraphQL 端点迁移过多次，按顺序尝试
    GRAPHQL_ENDPOINTS: [
      'https://store-site-backend-static-ak.epicgames.com/graphql',
      'https://store-site-backend-static.ak.epicgames.com/graphql',
      'https://store-site-backend-prod.ak.epicgames.com/graphql'
    ],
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

    /* ========== Source 3: 页面内嵌数据 + Epic GraphQL ========== */
    // Epic 商店是 Next.js：页面自带 __NEXT_DATA__（props.pageProps.offer），
    // 里面就有价格 / 折扣规则 / 优惠截止时间 / 发行日期 —— 无需网络，最稳。
    _findOfferObject(node, depth) {
      if (!node || typeof node !== 'object' || depth < 0) return null;
      if (Array.isArray(node)) {
        for (const it of node) {
          const f = this._findOfferObject(it, depth - 1);
          if (f) return f;
        }
        return null;
      }
      if (node.title && node.price && (node.price.totalPrice || node.price.lineOffers)) return node;
      for (const k of Object.keys(node)) {
        const f = this._findOfferObject(node[k], depth - 1);
        if (f) return f;
      }
      return null;
    },

    _extractNextData() {
      try {
        let nd = (typeof window !== 'undefined' && window.__NEXT_DATA__) ? window.__NEXT_DATA__ : null;
        if (!nd) {
          const el = document.getElementById('__NEXT_DATA__');
          if (el && el.textContent) nd = JSON.parse(el.textContent);
        }
        if (!nd) return null;
        const pp = (nd.props && nd.props.pageProps) ? nd.props.pageProps : nd;
        const direct = pp.offer || (pp.product && pp.product.offer) || pp.catalogOffer || null;
        if (direct && (direct.price || direct.title)) return direct;
        return this._findOfferObject(pp, 6);
      } catch (e) {
        console.warn('[EpicExtractor] 读取 __NEXT_DATA__ 失败:', e && e.message);
        return null;
      }
    },

    _countryFromLocale(locale) {
      const m = String(locale || '').match(/^[a-z]{2}(?:-([A-Z]{2}))?$/);
      const region = m && m[1] ? m[1] : '';
      const map = { CN: 'CN', TW: 'TW', HK: 'HK', JP: 'JP', KR: 'KR', US: 'US', GB: 'GB', DE: 'DE', FR: 'FR', RU: 'RU', BR: 'BR' };
      return map[region] || 'US';
    },

    _fmtDate(v) {
      const dt = (v instanceof Date) ? v : new Date(v);
      if (!dt || isNaN(dt.getTime())) return '';
      const p = (n) => String(n).padStart(2, '0');
      return dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate());
    },

    _fmtDateTime(v) {
      const dt = (v instanceof Date) ? v : new Date(v);
      if (!dt || isNaN(dt.getTime())) return '';
      const p = (n) => String(n).padStart(2, '0');
      return this._fmtDate(dt) + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes());
    },

    _gqlPost(url, query, variables) {
      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        let done = false;
        const finish = (v) => { if (!done) { done = true; resolve(v); } };
        try {
          GM_xmlhttpRequest({
            method: 'POST',
            url: url,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify({ query: query, variables: variables || {} }),
            timeout: CONFIG.GRAPHQL_TIMEOUT,
            onload: (resp) => {
              try {
                const j = JSON.parse(resp.responseText);
                finish(j && j.data ? j.data : null);
              } catch { finish(null); }
            },
            onerror: () => finish(null),
            ontimeout: () => finish(null)
          });
        } catch (e) { finish(null); }
        setTimeout(() => finish(null), CONFIG.GRAPHQL_TIMEOUT + 1500);
      });
    },

    _offerFields(country) {
      return `title id namespace description longDescription
        seller { name }
        developerDisplayName publisherDisplayName
        releaseDate effectiveDate creationDate pcReleaseDate
        categories { path }
        tags { name }
        catalogNs { mappings { pageSlug pageType } }
        price(country: "${country}") {
          totalPrice {
            discountPrice originalPrice voucherDiscount currencyCode
            currencyInfo { code symbol }
            fmtPrice { originalPrice discountPrice intermediatePrice }
          }
          lineOffers { appliedRules { endDate startDate ruleType discountSetting { discountType discountPercentage } } }
        }
        keyImages { type url width height }`;
    },

    // GraphQL 兜底：端点已多次迁移，按顺序试；优先 searchStore（按 pageSlug 精确匹配），
    // 再退到旧的 catalogOffer(namespace:"fn")。
    async _fetchOffer(slug, locale) {
      if (!slug) return null;
      const country = this._countryFromLocale(locale);
      const searchQuery = `query searchStore($keywords: String!, $locale: String!) {
        Catalog {
          searchStore(keywords: $keywords, country: "${country}", locale: $locale, count: 10, category: "games") {
            elements { ${this._offerFields(country)} }
          }
        }
      }`;
      const legacyQuery = `query ProductDetail {
        Catalog { catalogOffer(namespace: "fn", id: "${slug}") { ${this._offerFields(country)} } }
      }`;
      for (const url of CONFIG.GRAPHQL_ENDPOINTS) {
        const data = await this._gqlPost(url, searchQuery, { keywords: slug, locale: locale });
        const els = data && data.Catalog && data.Catalog.searchStore && data.Catalog.searchStore.elements;
        if (els && els.length) {
          const hit = els.find((e) => e.catalogNs && (e.catalogNs.mappings || []).some((m) => m && m.pageSlug === slug))
            || els.find((e) => e.urlSlug === slug || e.productSlug === slug)
            || els[0];
          if (hit && (hit.price || hit.title)) {
            console.info('[EpicExtractor] GraphQL 命中:', url);
            return hit;
          }
        }
        const legacy = await this._gqlPost(url, legacyQuery, {});
        const offer = legacy && legacy.Catalog && legacy.Catalog.catalogOffer;
        if (offer && (offer.price || offer.title)) {
          console.info('[EpicExtractor] GraphQL(catalogOffer) 命中:', url);
          return offer;
        }
      }
      return null;
    },

    // 把 offer（__NEXT_DATA__ 或 GraphQL）里的价格 / 折扣 / 优惠截止 / 发行日期等落到 d 上
    _applyOffer(d, offer) {
      if (!offer) return;
      const tp = (offer.price && offer.price.totalPrice) || null;
      const fmt = (tp && tp.fmtPrice) || {};
      const cur = (tp && ((tp.currencyInfo && tp.currencyInfo.symbol) || tp.currencyCode)) || '';
      const rules = [];
      ((offer.price && offer.price.lineOffers) || []).forEach((lo) => {
        (lo && lo.appliedRules || []).forEach((r) => { if (r) rules.push(r); });
      });
      const pcts = rules
        .map((r) => (r.discountSetting && typeof r.discountSetting.discountPercentage === 'number') ? r.discountSetting.discountPercentage : null)
        .filter((n) => n !== null && n > 0)
        .sort((a, b) => b - a);
      const ends = rules
        .map((r) => r.endDate ? new Date(r.endDate) : null)
        .filter((dt) => dt && !isNaN(dt.getTime()))
        .sort((a, b) => b - a);

      if (tp) {
        const disc = Number(tp.discountPrice);
        const orig = Number(tp.originalPrice);
        if (isFinite(disc)) {
          if (disc === 0) { d.priceDisplay = '免费'; d.isFree = true; }
          else {
            d.priceDisplay = fmt.discountPrice || ((cur ? cur + ' ' : '') + (disc / 100).toFixed(2));
            d.isFree = false;
          }
        }
        if (isFinite(orig) && orig > 0) {
          d.originalPrice = fmt.originalPrice || ((cur ? cur + ' ' : '') + (orig / 100).toFixed(2));
        }
        if (pcts.length) {
          d.discount = '-' + Math.round(pcts[0]) + '%';
          d.onSale = true;
        } else if (isFinite(orig) && isFinite(disc) && orig > disc) {
          d.discount = '-' + Math.round((1 - disc / orig) * 100) + '%';
          d.onSale = true;
        }
        if (d.isFree && d.onSale) d.promoType = '限免';
      }
      if (ends.length) {
        d.discountEndRaw = ends[0].toISOString();
        d.discountEndDate = this._fmtDateTime(ends[0]);
      }

      const rel = offer.releaseDate || offer.pcReleaseDate || offer.effectiveDate || '';
      if (rel) {
        const f = this._fmtDate(rel);
        if (f) d.releaseDate = f;
      }

      const dev = offer.developerDisplayName || (offer.seller && offer.seller.name) || '';
      const pub = offer.publisherDisplayName || (offer.seller && offer.seller.name) || '';
      if (dev) d.developer = dev;
      if (pub) d.publisher = pub;
      if (offer.title && (!d.name || d.name === '\u672a\u8bc6\u522b\u6e38\u620f')) d.name = Utils.clean(offer.title);

      // longDescription 是完整简介（HTML），DOM 段落常被截断，取更长的
      const long = Utils.clean(Utils.decodeEntities(String(offer.longDescription || offer.description || '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/(p|div|li|h[1-6])>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')));
      if (long && long.length > (d.description || '').length) d.description = long;

      const cats = (offer.categories || [])
        .map((c) => String((c && c.path) || '').split('/').filter(Boolean).pop() || '')
        .filter((p) => p && !/^(games|apps|game|software|store|dlc|add-ons?)$/i.test(p));
      const tagNames = (offer.tags || []).map((t) => (t && t.name) || '').filter(Boolean);
      const merged = [...(d.genres || []), ...cats.map(translateGenre), ...tagNames.map(translateGenre)]
        .map((g) => Utils.clean(g))
        .filter((g) => g && g.length <= 24);
      d.genres = [...new Set(merged)].slice(0, 8);

      const images = offer.keyImages || [];
      const pick = (types) => {
        for (const t of types) {
          const hit = images.find((i) => i && i.type === t && i.url);
          if (hit) return hit.url;
        }
        return '';
      };
      const icon = pick(['DieselGameBoxTall', 'OfferImageTall', 'Thumbnail', 'DieselStoreFrontWide', 'VaultClosed']);
      if (icon) d.iconUrl = icon;
      const shots = images.filter((i) => i && i.type === 'Screenshot' && i.url).map((i) => i.url);
      if (shots.length) d.screenshots = [...new Set(shots)].slice(0, CONFIG.MAX_SCREENSHOTS);
    },

    // DOM 兜底：优惠截止 / 折扣 / 原价 / 发行日期（不依赖 emotion 哈希类名）
    _domLabelValue(labels) {
      const els = document.querySelectorAll('span, div, p, dt, dd, td, li, h3, h4');
      for (const el of els) {
        const t = Utils.clean(el.textContent);
        if (!t || t.length > 14) continue;
        if (!labels.some((l) => t === l || t.toLowerCase() === l.toLowerCase())) continue;
        const parent = el.parentElement;
        if (!parent) continue;
        let val = Utils.clean(parent.textContent).replace(t, '').trim();
        if (!val && el.nextElementSibling) val = Utils.clean(el.nextElementSibling.textContent);
        if (val && val.length <= 40) return val;
      }
      return '';
    },

    _scanDomPromo() {
      const out = {};
      const text = (document.body && document.body.innerText) || '';
      if (!text) return out;
      const zh = text.match(/(?:限免|限时免费|免费领取|免费|特惠|促销|优惠)[^\n]{0,24}?(?:至|截止(?:至|到)?|结束于|到)\s*(\d{1,2}\s*月\s*\d{1,2}\s*日(?:\s*\d{1,2}:\d{2})?|\d{4}\s*[年\/\-]\s*\d{1,2}\s*[月\/\-]\s*\d{1,2}\s*日?)/);
      if (zh) out.discountEndDate = zh[1].replace(/\s+/g, '');
      if (!out.discountEndDate) {
        const en = text.match(/(?:free|discount|sale|offer)[^\n]{0,40}?(?:until|through|ends?(?:\s+on)?)\s+([A-Z][a-z]{2,8}\s+\d{1,2}(?:,\s*\d{4})?(?:\s+\d{1,2}:\d{2}\s*(?:AM|PM))?)/i);
        if (en) out.discountEndDate = en[1].replace(/\s+/g, ' ').trim();
      }
      const pct = text.match(/-\s*(\d{1,3})\s*%/);
      if (pct) out.discount = '-' + pct[1] + '%';
      const strike = document.querySelectorAll('s, del, [style*="line-through"], [class*="strike"], [class*="Strike"]');
      for (const el of strike) {
        const t = Utils.clean(el.textContent);
        if (t && t.length <= 20 && /[¥$€£₽\d]/.test(t)) { out.originalPrice = t; break; }
      }
      return out;
    },

    async _fetchGraphQL(slug, locale) {
      // 兼容旧调用点：统一走 _fetchOffer
      return this._fetchOffer(slug, locale);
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
    getDiscountEndDate() { return this._d?.discountEndDate || ''; },
    getPromoType() { return this._d?.promoType || ''; },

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
      const locale = this._extractLocale();
      d.locale = locale;

      // 价格 / 折扣 / 优惠截止 / 发行日期：页面内嵌 __NEXT_DATA__ 优先，GraphQL 兜底
      let offer = null;
      try {
        offer = this._extractNextData() || await this._fetchOffer(slug, locale);
      } catch (e) {
        console.warn('[EpicExtractor] offer 获取失败:', e && e.message);
      }
      this._offer = offer;
      if (!offer) console.warn('[EpicExtractor] 未取得 offer，价格/折扣/优惠截止可能缺失');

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
      d.pageUrl = `https://store.epicgames.com/${locale}/p/${slug}`;

      // 优惠 / 发行日期 DOM 兜底（不依赖 emotion 哈希类名）
      const promo = this._scanDomPromo();
      if (!d.discountEndDate && promo.discountEndDate) d.discountEndDate = promo.discountEndDate;
      if (!d.onSale && promo.discount) { d.discount = promo.discount; d.onSale = true; }
      if (!d.originalPrice && promo.originalPrice) d.originalPrice = promo.originalPrice;
      if (!d.releaseDate) {
        const rawDate = this._domLabelValue(['\u53d1\u884c\u65e5\u671f', '\u53d1\u5e03\u65e5\u671f', 'Release Date', '\u30ea\u30ea\u30fc\u30b9\u65e5']);
        if (rawDate) d.releaseDate = rawDate;
      }

      // offer 数据优先级最高（价格/折扣/优惠截止/发行日期/简介/类型/图标）
      this._applyOffer(d, offer);
      if (d.description && d.description.length > 200) {
        d.description = d.description.slice(0, 197) + '...';
      }
      if (!d.releaseDate) d.releaseDate = '';
      if (!d.discountEndDate) d.discountEndDate = '';
      if (d.isFree && !d.onSale && !d.promoType) d.promoType = '\u514d\u8d39';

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
        d.discount ? `\u6298\u6263\uff1a${d.discount}` : '',
        d.discountEndDate ? `\u4f18\u60e0\u622a\u6b62\uff1a${d.discountEndDate}` : '',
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
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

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

              ${data.discountEndDate ? `
              <div class="metric">
                <label>\u4f18\u60e0\u622a\u6b62</label>
                <span class="content-span">${Utils.escapeHtml(data.discountEndDate)}</span>
                <button class="apple-action-btn promo-copy-btn" type="button" title="\u590d\u5236\u4f18\u60e0\u622a\u6b62\u65f6\u95f4">
                  ${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}
                </button>
              </div>` : ''}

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
                <span class="content-span">${Utils.escapeHtml(data.releaseDate || '\u2014')}</span>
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
      const meta = [
        { k: '开发商', v: data.developer },
        { k: '发行商', v: data.publisher },
        { k: '平台', v: data.platform },
        { k: '年龄分级', v: data.ageRating }
      ].filter((it) => it.v && it.v !== '未展示');
      if (meta.length) blocks.push({ type: 'kv', label: '发行信息', items: meta });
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
          { label: '折扣', value: data.onSale ? (data.discount || '促销中') : (data.isFree ? (data.promoType || '免费') : '—') },
          data.discountEndDate
            ? { label: '优惠截止', value: data.discountEndDate }
            : { label: '成就', value: data.achievementCount ? String(data.achievementCount) : '—' },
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
        const priceText = (data.onSale ? `${data.priceDisplay} (\u539f\u4ef7 ${data.originalPrice}${data.discount ? ` ${data.discount}` : ''})` : data.priceDisplay) + (data.discountEndDate ? `\n\u4f18\u60e0\u622a\u6b62\uff1a${data.discountEndDate}` : '');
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

      const promoCopyBtn = shadow.querySelector('.promo-copy-btn');
      if (promoCopyBtn) promoCopyBtn.addEventListener('click', () => handleCopy(promoCopyBtn, data.discountEndDate));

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
            if (span) span.textContent = OmniCard.label(ok);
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (!isProductPage()) { removeHost(); STATE.lastDataHash = null; return; }
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        try {
          if (!isProductPage()) { removeHost(); STATE.lastDataHash = null; return; }
          console.log('[EpicExtractor] Starting extraction...');
          let rawData;
          try {
            rawData = await EpicExtractor.run();
          } catch (err) {
            console.error('[EpicExtractor] 抽取失败:', err);
            const _host = this.createHost();
            _host.innerHTML = OmniPanelFallback.html(err);
            return;
          }
          console.log('[EpicExtractor] Data extracted:', rawData.name, '| Price:', rawData.priceDisplay, '| Date:', rawData.releaseDate, '| Desc:', rawData.description?.slice(0, 50));

          const dataHash = JSON.stringify({ name: rawData.name, price: rawData.priceDisplay, platform: rawData.platform, slug: rawData.productSlug,
            desc: (rawData.description || '').length, date: rawData.releaseDate });
          if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) {
            console.log('[EpicExtractor] Data unchanged, skipping render');
            return;
          }

          STATE.lastDataHash = dataHash;
          const shadow = this.createHost();
          console.log('[EpicExtractor] Shadow DOM created');

          try {
                      shadow.innerHTML = View.build(rawData);
                      InteractionController.bind(shadow, rawData);
                    } catch (err) {
                      console.error('[OmniExtractor] 面板渲染失败:', err);
                      shadow.innerHTML = OmniPanelFallback.html(err);
                      const _p = shadow.querySelector('.panel'), _l = shadow.querySelector('.launcher');
                      if (_p && _l) { _l.hidden = true; _p.hidden = false; }
                      return;
                    }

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
          // SPA 跳到购买/结算页时，直接撤掉面板
          if (!isProductPage()) { removeHost(); return; }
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

    // 新版 GitHub 把计数/头像/许可证塞在 <script type="application/json"> 的 react-app 数据里。
    // DOM 上的计数节点经常缺失或只是 "118k" 这类缩写，这里直接读原始整数，最稳。
    _extractFromEmbedded() {
      const r = {};
      try {
        const scripts = document.querySelectorAll('script[type="application/json"]');
        for (const sc of scripts) {
          const t = sc.textContent || '';
          if (t.indexOf('"stargazerCount"') === -1 && t.indexOf('"ownerAvatarUrl"') === -1) continue;
          const dec = (v) => String(v || '').replace(/\\u0026/g, '&').replace(/\\\//g, '/');
          const num = (re) => {
            const m = t.match(re);
            if (!m) return null;
            const n = parseInt(m[1], 10);
            return isNaN(n) ? null : n;
          };
          r.stars = num(/"stargazerCount":(\d+)/);
          r.forks = num(/"forksCount":(\d+)/);
          r.watchers = num(/"watcherCount":(\d+)/);
          const avBig = t.match(/"ownerAvatar":"([^"]+)"/);
          const avSmall = t.match(/"ownerAvatarUrl":"([^"]+)"/);
          r.avatar = avBig ? dec(avBig[1]) : (avSmall ? dec(avSmall[1]) : '');
          const lic = t.match(/"license":\{"spdxId":"([^"]+)"/);
          if (lic && lic[1] && lic[1] !== 'NOASSERTION') r.license = lic[1];
          const created = t.match(/"createdAt":"(\d{4}-\d{2}-\d{2})/);
          if (created) r.createdAt = created[1];
          const branch = t.match(/"defaultBranch":"([^"]+)"/);
          if (branch) r.defaultBranch = branch[1];
          break;
        }
      } catch (e) { /* 解析失败就走 DOM 兜底 */ }
      return r;
    },

    // 终极兜底：API 不通、且页面内嵌 JSON 被 hydration 清掉时，再抓一次仓库页 HTML。
    // github.com 的 HTML 不需要 Token、不会被 API 限额，解析的仍是同一份 react-app 数据。
    _fetchHtmlStats() {
      const path = this._getRepoPath();
      if (!path) return Promise.resolve(null);
      const cacheKey = 'ghHtmlStats:' + path;
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const c = JSON.parse(cached);
          if (c && c.t && (Date.now() - c.t) < 10 * 60 * 1000) return Promise.resolve(c.d);
        }
      } catch (e) { /* 缓存不可用就直连 */ }

      return new Promise((resolve) => {
        if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
        GM_xmlhttpRequest({
          method: 'GET',
          url: 'https://github.com/' + path,
          headers: { 'Accept': 'text/html,application/xhtml+xml' },
          timeout: 12000,
          onload: (resp) => {
            try {
              if (resp.status !== 200) return resolve(null);
              const t = resp.responseText || '';
              const num = (re) => {
                const m = t.match(re);
                if (!m) return null;
                const n = parseInt(m[1], 10);
                return isNaN(n) ? null : n;
              };
              const dec = (v) => String(v || '').replace(/\\u0026/g, '&').replace(/\\\//g, '/');
              const out = {
                stars: num(/"stargazerCount":(\d+)/),
                forks: num(/"forksCount":(\d+)/),
                watchers: num(/"watcherCount":(\d+)/)
              };
              const avBig = t.match(/"ownerAvatar":"([^"]+)"/);
              const avSmall = t.match(/"ownerAvatarUrl":"([^"]+)"/);
              if (avBig) out.avatar = dec(avBig[1]);
              else if (avSmall) out.avatar = dec(avSmall[1]);
              const lic = t.match(/"license":\{"spdxId":"([^"]+)"/);
              if (lic && lic[1] && lic[1] !== 'NOASSERTION') out.license = lic[1];
              const created = t.match(/"createdAt":"(\d{4}-\d{2}-\d{2})/);
              if (created) out.createdAt = created[1];
              try { sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: out })); } catch (e) {}
              resolve(out);
            } catch (e) { resolve(null); }
          },
          onerror: () => resolve(null),
          ontimeout: () => resolve(null)
        });
      });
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

      // 内嵌 JSON 覆盖 DOM 的近似值（118k → 118371），并补齐头像/许可证/创建时间
      const emb = this._extractFromEmbedded();
      if (emb.stars != null) r.stars = emb.stars;
      if (emb.forks != null) r.forks = emb.forks;
      if (emb.watchers != null) r.watchers = emb.watchers;
      if (emb.avatar) r.avatar = emb.avatar;
      if (emb.license) r.license = emb.license;
      if (emb.createdAt) r.createdAt = emb.createdAt;
      if (emb.defaultBranch) r.defaultBranch = emb.defaultBranch;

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
      // API 失败或关键字段缺失时，提前抓一次仓库页 HTML（有 10 分钟缓存，不影响正常速度）
      const hs = (!apiOk || !domData.stars || !domData.avatar) ? (await this._fetchHtmlStats()) || {} : {};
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
        || hs.avatar
        || '';

      // 头像统一要 200px（卡片图标在 3x 下是 144px，60px 会糊）
      if (d.ownerAvatar) {
        d.ownerAvatar = d.ownerAvatar.replace(/([?&])s=(\d+)/, (m, sep, n) => (Number(n) < 200 ? sep + 's=200' : m));
      }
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
        d.stars = hs.stars != null ? hs.stars : 0;
      }

      // Forks: API primary numbers → DOM fallback
      if (apiOk && typeof apiData.forks_count === 'number') {
        d.forks = apiData.forks_count;
      } else if (domData.forks) {
        d.forks = domData.forks;
      } else {
        d.forks = hs.forks != null ? hs.forks : 0;
      }

      // Watchers: API subscribers > API watchers > DOM
      if (apiOk && typeof apiData.subscribers_count === 'number') {
        d.watchers = apiData.subscribers_count;
      } else if (apiOk && typeof apiData.watchers_count === 'number') {
        d.watchers = apiData.watchers_count;
      } else if (domData.watchers) {
        d.watchers = domData.watchers;
      } else {
        d.watchers = hs.watchers != null ? hs.watchers : 0;
      }

      // Open Issues: API > DOM tab
      d.openIssues = apiOk && typeof apiData.open_issues_count === 'number'
        ? apiData.open_issues_count
        : (domData.openIssues || 0);

      if (d.ownerAvatar) {
        d.ownerAvatar = d.ownerAvatar.replace(/([?&])s=(\d+)/, (m, sep, n) => (Number(n) < 200 ? sep + 's=200' : m));
      }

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
      d.license = apiData?.license?.spdx_id && apiData.license.spdx_id !== 'NOASSERTION'
        ? apiData.license.spdx_id
        : (apiData?.license?.name || domData.license || hs.license || '');

      d.defaultBranch = apiData?.default_branch || domData.defaultBranch || 'main';
      d.size = apiData?.size ? `${apiData.size} KB` : '';

      d.createdAt = Utils.formatDate(apiData?.created_at) || domData.createdAt || hs.createdAt || '';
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
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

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
      const metaInfo = [
        { k: '主语言', v: data.language },
        { k: '许可证', v: data.license },
        { k: '默认分支', v: data.defaultBranch },
        { k: '创建时间', v: data.createdAt },
        { k: '最近提交', v: data.lastCommitDate },
        { k: '主页', v: data.homepage }
      ].filter((it) => it.v && it.v !== '未展示');
      if (metaInfo.length) blocks.push({ type: 'kv', label: '仓库信息', items: metaInfo });
      if (data.readmeSummary) blocks.push({ type: 'text', label: 'README', text: data.readmeSummary, maxLines: 5 });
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
          { label: 'Stars', value: data.stars != null ? Utils.formatNumber(data.stars) : '—', sub: data.watchers ? 'Watch ' + data.watchers : '', tone: 'accent' },
          { label: 'Forks', value: data.forks != null ? Utils.formatNumber(data.forks) : '—', sub: data.size || '' },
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
            if (span) span.textContent = OmniCard.label(ok);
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
      if (!host.shadowRoot) host.attachShadow({ mode: 'open' });
      OmniPin.attach(host.shadowRoot);
      return host.shadowRoot;
    },
    async execute(delay = 0) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        let rawData;
        try {
          rawData = await GitHubExtractor.run();
        } catch (err) {
          console.error('[GitHubExtractor] 抽取失败:', err);
          const _host = this.createHost();
          _host.innerHTML = OmniPanelFallback.html(err);
          return;
        }
        const dataHash = JSON.stringify({ name: rawData.name, owner: rawData.owner, stars: rawData.stars,
          desc: (rawData.description || '').length });
        if (dataHash === STATE.lastDataHash && document.getElementById(CONFIG.HOST_ID)?.shadowRoot?.innerHTML) return;

        STATE.lastDataHash = dataHash;
        const shadow = this.createHost();
        try {
                  shadow.innerHTML = View.build(rawData);
                  InteractionController.bind(shadow, rawData);
                } catch (err) {
                  console.error('[OmniExtractor] 面板渲染失败:', err);
                  shadow.innerHTML = OmniPanelFallback.html(err);
                  const _p = shadow.querySelector('.panel'), _l = shadow.querySelector('.launcher');
                  if (_p && _l) { _l.hidden = true; _p.hidden = false; }
                  return;
                }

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



// ============================================================
// OmniMemo — 所有平台面板共用的「自定义文本」输入框
// 面板渲染后自动注入，输入内容按当前页面 URL 保存，导出卡片时自动附在最下方
// ============================================================
const OmniMemo = (function () {
  'use strict';
  const key = () => 'omni_memo:' + location.href;
  let fallback = '';

  const get = () => {
    try { const v = sessionStorage.getItem(key()); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  };
  const set = (v) => {
    fallback = v;
    try { sessionStorage.setItem(key(), v); } catch (e) { /* 隐私模式忽略 */ }
  };

  // 与 App Store 面板完全相同的结构与类名
  const html = () => `
      <div class="memo-head">
        <label>备注</label>
        <span class="memo-count" data-omni-count>0 / 200</span>
      </div>
      <textarea class="memo-input" rows="3" maxlength="200" placeholder="写一句备注，会同步到导出的卡片"></textarea>`;

  const attach = (shadow) => {
    if (!shadow || !shadow.querySelector) return;
    const metrics = shadow.querySelector('.metrics');
    if (!metrics) return;
    if (metrics.querySelector('.memo-card') || metrics.querySelector('.omni-memo')) return;
    const card = document.createElement('div');
    card.className = 'metric full-width memo-card omni-memo';
    card.innerHTML = html();
    metrics.appendChild(card);

    const input = card.querySelector('textarea');
    const counter = card.querySelector('[data-omni-count]');
    if (!input) return;
    input.value = get();
    const sync = () => {
      set(input.value.trim().slice(0, 200));
      if (counter) counter.textContent = input.value.length + ' / 200';
    };
    input.addEventListener('input', sync);
    sync();
  };

  return { attach: attach, get: get, set: set, html: html };
})();

// 导出前自动把备注拼进卡片（模型里已有「备注 / 自定义文本」时不重复）
(function wrapCardMemo() {
  const prev = OmniCard.render;
  OmniCard._origRender = prev;
  OmniCard.render = async function (model) {
    try {
      const memo = OmniMemo.get();
      if (memo && model && !(model.blocks || []).some((b) => b && (b.label === '备注' || b.label === '自定义文本'))) {
        const m2 = Object.assign({}, model, {
          blocks: (model.blocks || []).concat([{ type: 'text', label: '自定义文本', text: memo, maxLines: 5 }])
        });
        return OmniCard._origRender(m2);
      }
    } catch (e) { /* 出错就走原逻辑 */ }
    return OmniCard._origRender(model);
  };
})();

// ============================================================
// OmniLink — 所有平台面板共用的「自定义链接」区块（App Store 同款）
// ============================================================
const OmniLink = (function () {
  'use strict';
  const key = () => 'omni_link:' + location.href;
  let fallback = '';

  const normalize = (raw) => {
    const v = String(raw == null ? '' : raw).trim();
    if (!v) return '';
    if (/^[a-z][a-z0-9+.\-]*:\/\//i.test(v)) return v;
    if (/^[^\s\/]+\.[^\s\/]{2,}(?:[\/?#].*)?$/i.test(v)) return 'https://' + v;
    return '';
  };

  const get = () => {
    try { const v = sessionStorage.getItem(key()); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  };
  const set = (v) => {
    fallback = v;
    try { sessionStorage.setItem(key(), v); } catch (e) { /* 忽略 */ }
  };

  const paint = (holder, text) => {
    if (!holder) return;
    holder.innerHTML = '';
    if (typeof QRCode === 'undefined') {
      holder.innerHTML = '<span style="font-size:10px;color:var(--ink-faint);">二维码库未加载</span>';
      return;
    }
    try {
      new QRCode(holder, {
        text: text, width: 110, height: 110,
        colorDark: '#000000', colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch (e) {
      holder.innerHTML = '<span style="font-size:10px;color:#ff3b30;">生成失败</span>';
    }
  };

  const html = () => `
      <div style="min-width:0;flex:1;">
        <label>自定义链接</label>
        <input class="custom-link-input" type="text" placeholder="输入任意链接生成二维码" spellcheck="false" autocomplete="off" />
      </div>
      <button class="custom-link-btn" type="button" title="生成二维码">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;display:block;"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>
      </button>
      <div class="qr-popup custom-qr-popup">
        <div class="custom-qr-canvas-holder"></div>
        <span class="qr-popup-tip">自定义链接扫码</span>
      </div>`;

  const attach = (shadow) => {
    if (!shadow || !shadow.querySelector) return;
    const metrics = shadow.querySelector('.metrics');
    if (!metrics) return;
    if (metrics.querySelector('.custom-link-card') || metrics.querySelector('.omni-link')) return;
    const card = document.createElement('div');
    card.className = 'metric full-width custom-link-card omni-link';
    card.style.position = 'relative';
    card.innerHTML = html();
    metrics.appendChild(card);

    const input = card.querySelector('.custom-link-input');
    const btn = card.querySelector('.custom-link-btn');
    const popup = card.querySelector('.custom-qr-popup');
    const holder = card.querySelector('.custom-qr-canvas-holder');
    if (!input || !btn) return;

    const apply = (silent) => {
      const url = normalize(input.value);
      if (!url) {
        if (!silent) {
          input.focus();
          input.style.borderColor = '#ff3b30';
          setTimeout(() => { input.style.borderColor = ''; }, 1200);
        }
        return;
      }
      input.value = url;
      set(url);
      paint(holder, url);
      if (popup) popup.classList.add('qr-active');
    };

    const saved = get();
    if (saved) {
      input.value = saved;
      paint(holder, normalize(saved) || saved);
    }

    input.addEventListener('input', () => { set(input.value.trim()); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(false); } });
    input.addEventListener('blur', () => { const v = normalize(input.value); if (v) set(v); });
    btn.addEventListener('click', (e) => { e.stopPropagation(); apply(false); });
    // 移动端没有 hover：点卡片空白处也能展开/收起二维码
    card.addEventListener('click', (e) => {
      if (e.target.closest('input,button')) return;
      if (popup) popup.classList.toggle('qr-active');
    });
  };

  const cardTarget = () => normalize(get()) || '';

  return { attach: attach, get: get, set: set, normalize: normalize, cardTarget: cardTarget, paint: paint, html: html };
})();

// 导出前用自定义链接替换卡片二维码
(function wrapCardLink() {
  const prev = OmniCard.render;
  OmniCard.render = async function (model) {
    try {
      const link = OmniLink.cardTarget();
      if (link && model) {
        model = Object.assign({}, model, {
          qr: link,
          qrLabel: link.replace(/^https?:\/\//, '')
        });
      }
    } catch (e) { /* 出错就用原模型 */ }
    return prev(model);
  };
})();

// ============================================================
// Universal Page Card — 任意网页一键成卡
// 仅在非内置站点运行：点右下角按钮 → 抓 OG / JSON-LD / 正文 → 渲染分享卡
// ============================================================
(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol)) return;
  if (window.top !== window.self) return;   // 只挂主文档，避免每个 iframe 都长出一个按钮

  const BUILTIN = ['steampowered.com', 'play.google.com', 'apps.apple.com', 'testflight.apple.com', 'epicgames.com', 'github.com'];
  const host = location.hostname.replace(/^www\./, '');
  if (BUILTIN.some((d) => host === d || host.endsWith('.' + d))) return;
  if (document.getElementById('universal-card-host')) return;

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
  const pick = (...vals) => {
    for (const v of vals) { const t = clean(v); if (t) return t; }
    return '';
  };
  const meta = (sel) => {
    const el = document.querySelector(sel);
    return el ? (el.getAttribute('content') || el.getAttribute('href') || '') : '';
  };
  const abs = (u) => {
    try { return u ? new URL(u, location.href).href : ''; } catch (e) { return ''; }
  };

  // JSON-LD：兼容 @graph、数组、image 对象/数组
  const readJsonLd = () => {
    const nodes = [];
    document.querySelectorAll('script[type="application/ld+json"]').forEach((sc) => {
      try {
        const j = JSON.parse(sc.textContent || 'null');
        const arr = Array.isArray(j) ? j : [j];
        arr.forEach((x) => {
          if (!x || typeof x !== 'object') return;
          nodes.push(x);
          if (Array.isArray(x['@graph'])) x['@graph'].forEach((g) => { if (g && typeof g === 'object') nodes.push(g); });
        });
      } catch (e) { /* 单个脚本坏了不影响其它来源 */ }
    });
    return nodes;
  };

  const firstParagraph = () => {
    const main = document.querySelector('article, main, [role="main"]') || document.body;
    let best = '';
    main.querySelectorAll('p').forEach((p) => {
      const t = clean(p.textContent);
      if (t.length > best.length && t.length >= 60) best = t;
    });
    return best;
  };

  const biggestImage = () => {
    let best = '', area = 0;
    document.querySelectorAll('img').forEach((img) => {
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      const a = w * h;
      if (a > area && w >= 300) { area = a; best = img.currentSrc || img.src || ''; }
    });
    return best;
  };

  function extract() {
    const ld = readJsonLd();
    const ldStr = (keys) => {
      for (const it of ld) {
        for (const k of keys) {
          const v = it[k];
          if (typeof v === 'string' && clean(v)) return clean(v);
          if (v && typeof v === 'object' && typeof v.name === 'string') return clean(v.name);
          if (Array.isArray(v) && v[0]) {
            if (typeof v[0] === 'string') return clean(v[0]);
            if (v[0] && typeof v[0].name === 'string') return clean(v[0].name);
          }
        }
      }
      return '';
    };
    const ldType = (() => {
      for (const it of ld) {
        const t = it['@type'];
        if (typeof t === 'string' && t) return t;
        if (Array.isArray(t) && t.length) return String(t[0]);
      }
      return '';
    })();
    const ldImage = (() => {
      for (const it of ld) {
        const v = it.image || it.thumbnailUrl;
        if (typeof v === 'string') return v;
        if (v && typeof v === 'object') return v.url || v.contentUrl || '';
        if (Array.isArray(v) && v[0]) return typeof v[0] === 'string' ? v[0] : (v[0] && (v[0].url || v[0].contentUrl)) || '';
      }
      return '';
    })();

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const canonical = abs(clean(canonicalEl && canonicalEl.getAttribute('href')) || location.href);

    // 注意：不少站点用 <meta name="og:xxx"> 而不是 property=，两种都要兼容
    const og = (k) => meta('meta[property="' + k + '"], meta[name="' + k + '"]');
    const title = pick(
      og('og:title'), meta('meta[name="twitter:title"]'),
      ldStr(['headline', 'name']), document.title, host
    );
    const desc = pick(
      og('og:description'), meta('meta[name="twitter:description"]'),
      meta('meta[name="description"]'), ldStr(['description']), firstParagraph()
    ).slice(0, 1000);
    const image = abs(pick(
      og('og:image:secure_url'), og('og:image'),
      meta('meta[name="twitter:image"]'), meta('link[rel="image_src"]'), ldImage, biggestImage()
    ));
    const site = pick(og('og:site_name'), ldStr(['publisher']), host);
    const author = pick(meta('meta[name="author"]'), ldStr(['author']), (document.querySelector('[rel="author"]') || {}).textContent);
    const publishedRaw = pick(
      meta('meta[property="article:published_time"]'), meta('meta[name="pubdate"]'),
      meta('meta[name="date"]'), ldStr(['datePublished'])
    );
    const published = publishedRaw ? String(publishedRaw).slice(0, 10) : '';
    const updatedRaw = pick(
      meta('meta[property="article:modified_time"]'), meta('meta[property="og:updated_time"]'),
      meta('meta[name="last-modified"]'), ldStr(['dateModified'])
    );
    const updated = updatedRaw ? String(updatedRaw).slice(0, 10) : '';
    const type = pick(og('og:type'), ldType, document.querySelector('article') ? 'article' : '');
    const lang = pick(document.documentElement.getAttribute('lang'), meta('meta[http-equiv="content-language"]'), navigator.language);
    const bodyNode = document.querySelector('article, main, [role="main"]') || document.body || document.documentElement;
    const bodyText = clean(bodyNode.innerText || bodyNode.textContent || '');
    const excerpt = desc && bodyText.indexOf(desc.slice(0, 24)) === 0 ? '' : bodyText.slice(0, 420);
    // 阅读时长：中文按 400 字/分，英文按 220 词/分
    const cjkCount = (bodyText.match(/[\u4e00-\u9fff]/g) || []).length;
    const wordCount = (bodyText.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9']+/g) || []).length;
    const readingMin = Math.max(1, Math.round(cjkCount / 400 + wordCount / 220));

    return {
      host: host,
      title: title.slice(0, 120),
      desc: desc,
      excerpt: excerpt,
      image: image,
      site: site,
      author: author.slice(0, 60),
      published: published,
      updated: updated,
      readingMin: readingMin,
      type: type.slice(0, 24),
      lang: lang.slice(0, 16),
      canonical: canonical,
      wordCount: bodyText.length,
      imgCount: document.querySelectorAll('img').length,
      linkCount: document.querySelectorAll('a[href]').length
    };
  }

  // 图片探测：og:image 可能 404 / 被 CSP 拦，逐个试，失败换下一个
  const probeImage = (url) => new Promise((resolve) => {
    if (!url) return resolve(false);
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 1500);
    img.onload = () => { clearTimeout(timer); resolve(true); };
    img.onerror = () => { clearTimeout(timer); resolve(false); };
    img.src = url;
  });

  const linkHref = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return '';
    return abs(el.getAttribute('href') || '');
  };

  const iconCandidates = (primary) => [
    primary,
    linkHref('link[rel="apple-touch-icon"]'),
    linkHref('link[rel~="icon"]'),
    linkHref('link[rel="shortcut icon"]'),
    abs('/favicon.ico')
  ].filter(Boolean);

  async function pickIcon(primary) {
    const seen = new Set();
    const deadline = Date.now() + 2600;   // 整体最多等 2.6 秒，避免坏图拖慢出卡
    for (const url of iconCandidates(primary)) {
      if (Date.now() > deadline) break;
      if (seen.has(url)) continue;
      seen.add(url);
      if (await probeImage(url)) return url;
    }
    return '';
  }

  const LANG_CN = {
    en: '英语', ja: '日语', ko: '韩语', fr: '法语', de: '德语', es: '西班牙语', ru: '俄语',
    pt: '葡萄牙语', it: '意大利语', ar: '阿拉伯语', hi: '印地语', th: '泰语', vi: '越南语',
    tr: '土耳其语', nl: '荷兰语', pl: '波兰语', sv: '瑞典语', id: '印尼语', ms: '马来语',
    uk: '乌克兰语', he: '希伯来语', fa: '波斯语', el: '希腊语', da: '丹麦语', fi: '芬兰语',
    no: '挪威语', cs: '捷克语', hu: '匈牙利语', ro: '罗马尼亚语', sk: '斯洛伐克语',
    bg: '保加利亚语', hr: '克罗地亚语', sr: '塞尔维亚语', lt: '立陶宛语', lv: '拉脱维亚语',
    et: '爱沙尼亚语', sl: '斯洛文尼亚语', ca: '加泰罗尼亚语', fil: '菲律宾语', bn: '孟加拉语'
  };
  function langLabel(code) {
    const raw = String(code || '').trim();
    if (!raw) return '';
    if (/^zh/i.test(raw)) return /hant|tw|hk|mo/i.test(raw) ? '繁体中文' : '简体中文';
    const key = raw.toLowerCase().split(/[-_]/)[0];
    if (LANG_CN[key]) return LANG_CN[key];
    try {
      const dn = new Intl.DisplayNames(['zh-CN'], { type: 'language' });
      const n = dn.of(raw);
      if (n && n !== raw) return n;
    } catch (e) { /* 老浏览器没有 Intl.DisplayNames */ }
    return raw;
  }

  function buildModel(d) {
    const items = [
      { k: '站点', v: d.site && d.site !== d.host ? d.site : '' },
      { k: '域名', v: d.host }
    ].filter((it) => it.v);
    const blocks = [];
    if (items.length) blocks.push({ type: 'kv', label: '页面信息', items: items });
    if (d.desc) blocks.push({ type: 'text', label: '摘要', text: d.desc, maxLines: 6 });
    if (d.excerpt) blocks.push({ type: 'text', label: '正文摘录', text: d.excerpt, maxLines: 5 });

    return {
      badge: (d.type || 'WEB PAGE').toUpperCase(),
      id: d.host,
      icon: d.image,
      title: d.title,
      subtitle: d.site,
      chips: [d.type, langLabel(d.lang)].filter(Boolean),
      accent: '#0A84FF',
      accent2: '#64D2FF',
      kpis: [
        { label: '阅读时长', value: d.readingMin + ' 分钟', tone: 'accent' },
        { label: '发布', value: d.published || '' },
        { label: '最近更新', value: d.updated || '' },
        { label: '作者', value: d.author || '' }
      ].filter((k) => k.value),
      blocks: blocks,
      qr: d.canonical,
      qrLabel: String(d.canonical).replace(/^https?:\/\//, ''),
      brand: 'MiniiOS',
      stamp: new Date().toISOString().slice(0, 10)
    };
  }

  // ══════════════════════════════════════════════
  // 与各平台面板同一套工具：转义 / 复制 / 图标
  // ══════════════════════════════════════════════
  const Utils = {
    escapeHtml: (val) => esc(val),
    copy: async (text) => {
      if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return; }
      await navigator.clipboard.writeText(text);
    },
    icons: {
      copy: '<path d="M9 9h10v10H9z"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'
    },
    getIcon(name, extraClass = '') {
      return `<svg class="svg-icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${this.icons[name]}</svg>`;
    }
  };

  const CONFIG = {
    HOST_ID: 'universal-card-host',
    STORAGE_THEME_KEY: 'universal_card_extractor_theme'
  };
  const STATE = { isDarkMode: null, renderTimer: null };
  const DASH = '\u2014';
  // 启动器 / 眉标共用的网页图标（与各平台面板同为 24 视框线性图标）
  const GLOBE_ICON = '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>';

  let lastData = null;
  let extractCache = null;
  let busy = false;
  let renderSeq = 0;

  // ══════════════════════════════════════════════
  // Module: 文本导出（与各平台 toOutputText 同构）
  // ══════════════════════════════════════════════
  const toOutputText = (d) => {
    const parts = [];
    parts.push('标题：' + (d.title || DASH));
    if (d.site && d.site !== d.host) parts.push('站点：' + d.site);
    parts.push('域名：' + d.host);
    if (d.type) parts.push('类型：' + d.type);
    if (d.lang) parts.push('语言：' + langLabel(d.lang));
    if (d.author) parts.push('作者：' + d.author);
    if (d.published) parts.push('发布日期：' + d.published);
    if (d.updated) parts.push('最近更新：' + d.updated);
    parts.push('阅读时长：' + d.readingMin + ' 分钟（约 ' + d.wordCount + ' 字）');
    parts.push('页面元素：图片 ' + d.imgCount + ' 张 / 链接 ' + d.linkCount + ' 个');
    if (d.desc) parts.push('摘要：' + d.desc);
    if (d.excerpt) parts.push('正文摘录：' + d.excerpt);
    parts.push('链接：' + d.canonical);
    return parts.join('\n\n');
  };

  // ══════════════════════════════════════════════
  // Module: ThemeManager
  // ══════════════════════════════════════════════
  const ThemeManager = OmniTheme.create(CONFIG.STORAGE_THEME_KEY, STATE);

  // ══════════════════════════════════════════════
  // Module: View（DOM 结构与其它平台面板逐节点一致）
  // ══════════════════════════════════════════════
  const View = {
    getStyles() {
      return OmniDesign.css({
        accent: '#0A84FF',
        accent2: '#64D2FF',
        accentDark: '#0A84FF',
        accentDark2: '#64D2FF'
      });
    },

    build(d) {
      const data = d || {};
      const loading = !d;
      const lang = langLabel(data.lang);
      const chips = [data.type, lang].filter(Boolean);
      const title = data.title || document.title || host;
      const site = data.site || host;
      const initial = String(title || host || 'W').trim().slice(0, 1).toUpperCase();
      const copyPair = `${Utils.getIcon('copy', 'svg-copy')}${Utils.getIcon('check', 'svg-check')}`;

      const metric = (label, value, sub, cls, tip) => `
              <div class="metric">
                <label>${label}</label>
                <span class="content-span">${Utils.escapeHtml(value || DASH)}</span>
                ${sub ? `<span class="sub-span">${Utils.escapeHtml(sub)}</span>` : ''}
                <button class="apple-action-btn ${cls}" type="button" title="${tip}" aria-label="${tip}">
                  ${copyPair}
                </button>
              </div>`;

      return `
        <style>${this.getStyles()}</style>
        <button class="launcher" type="button" title="生成本页分享卡" aria-label="生成本页分享卡"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLOBE_ICON}</svg></button>
        <aside class="panel" hidden>
          <div class="topbar">
            <div class="eyebrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;">${GLOBE_ICON}</svg> Web Page Metadata Extractor</div>
            <div class="tools">
              <button class="icon-button refresh" type="button" title="重新提取" aria-label="重新提取">${Utils.getIcon('refresh')}</button>
              <button class="icon-button close" type="button" title="关闭" aria-label="关闭">${Utils.getIcon('close')}</button>
            </div>
          </div>
          <div class="scroll">
            <div class="identity">
              ${data.image ? `<img class="app-icon" src="${Utils.escapeHtml(data.image)}">` : `<div class="app-icon" style="display:grid;place-items:center;background:linear-gradient(135deg,#0A84FF,#64D2FF);color:#fff;font-size:24px;font-weight:700;border-radius:13.5px;width:64px;height:64px;">${Utils.escapeHtml(initial)}</div>`}
              <div style="position: relative; padding-right: 28px;">
                <h1>${Utils.escapeHtml(title)}</h1>
                <p class="developer">${Utils.escapeHtml(site)}</p>
                <span class="id-chip">${Utils.escapeHtml(data.host || host)}</span>
                ${chips.length ? `<div class="genre-chips">${chips.map((c) => `<span class="genre-chip">${Utils.escapeHtml(c)}</span>`).join('')}</div>` : ''}
                <button class="apple-action-btn name-copy-btn" type="button" title="复制页面标题" aria-label="复制页面标题">
                  ${copyPair}
                </button>
              </div>
            </div>
            <div class="metrics">
              ${loading ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>正在提取</label>
                <p class="desc-text">正在提取并翻译本页信息…</p>
              </div>` : `
              ${metric('阅读时长', data.readingMin + ' 分钟', '约 ' + data.wordCount + ' 字', 'reading-copy-btn', '复制阅读时长')}
              ${metric('语言', lang, '', 'lang-copy-btn', '复制语言')}
              ${metric('发布日期', data.published, '', 'published-copy-btn', '复制发布日期')}
              ${metric('最近更新', data.updated, '', 'updated-copy-btn', '复制最近更新')}
              ${metric('作者', data.author, '', 'author-copy-btn', '复制作者')}
              ${metric('页面元素', '图片 ' + data.imgCount + ' 张', '链接 ' + data.linkCount + ' 个', 'elements-copy-btn', '复制页面元素')}

              ${data.desc ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>页面摘要</label>
                <p class="desc-text page-desc-text">${Utils.escapeHtml(data.desc)}</p>
              </div>` : ''}

              ${data.excerpt ? `
              <div class="metric full-width desc-card" style="grid-template-columns:1fr;align-items:start;">
                <label>正文摘录</label>
                <p class="desc-text page-excerpt-text">${Utils.escapeHtml(data.excerpt)}</p>
              </div>` : ''}

              <div class="metric full-width" style="position: relative;">
                <div style="min-width: 0;">
                  <label>页面链接 (悬停手机扫码)</label>
                  <span style="font-size:11px;color:var(--text-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${Utils.escapeHtml(data.canonical || location.href)}</span>
                </div>
                <div class="qr-popup">
                  <div class="qr-canvas-holder"></div>
                  <span class="qr-popup-tip">手机相机扫码</span>
                </div>
                <button class="mini-copy-btn" type="button" title="复制链接" aria-label="复制链接">
                  ${copyPair}
                </button>
              </div>`}
            </div>
          </div>

          <div class="footer">
            <button class="copy-button" type="button">${Utils.getIcon('copy')}<span>复制信息</span></button>
            <button class="sharecard-btn sharecard-copy-btn" type="button" title="复制分享图片到剪贴板" aria-label="复制分享图片到剪贴板">${Utils.getIcon('image')}<span>复制图片</span></button>
            <button class="sharecard-btn sharecard-export-btn" type="button" title="导出分享图片" aria-label="导出分享图片">${Utils.getIcon('download')}<span>导出</span></button>
            <button class="footer-action-btn theme-toggle" type="button" title="切换深浅主题" aria-label="切换深浅主题"><span class="icon-moon">${Utils.getIcon('moon')}</span><span class="icon-sun">${Utils.getIcon('sun')}</span></button>
          </div>
        </aside>`;
    }
  };

  // ══════════════════════════════════════════════
  // Module: ShareCard（复用原有 buildModel 与 OmniCard 内核）
  // ══════════════════════════════════════════════
  const ShareCard = {
    async render(data) {
      return OmniCard.render(buildModel(data));
    },
    async copyToClipboard(data) {
      return OmniCard.copy(await this.render(data));
    },
    async exportImage(data) {
      const cvs = await this.render(data);
      return OmniCard.save(cvs, (host + '_card.png').replace(/[^\w.-]/g, '_'));
    }
  };

  // ══════════════════════════════════════════════
  // Module: InteractionController
  // ══════════════════════════════════════════════
  const InteractionController = {
    bind(shadow, data) {
      const hostNode = shadow.host;
      const panel = shadow.querySelector('.panel');
      const launcher = shadow.querySelector('.launcher');
      if (!panel || !launcher) return;

      ThemeManager.init(hostNode);
      const themeBtn = shadow.querySelector('.theme-toggle');
      if (themeBtn) themeBtn.addEventListener('click', () => ThemeManager.toggle(hostNode));
      shadow.querySelector('.close').addEventListener('click', () => { panel.hidden = true; launcher.hidden = false; });
      launcher.addEventListener('click', () => {
        launcher.hidden = true;
        panel.hidden = false;
        if (!lastData || !extractCache || extractCache.href !== location.href) CoreBridge.execute(0);
      });
      shadow.querySelector('.refresh').addEventListener('click', () => CoreBridge.execute(0, true));

      // QR Code
      const qrCanvasHolder = shadow.querySelector('.qr-canvas-holder');
      if (qrCanvasHolder && data && data.canonical) {
        if (typeof QRCode !== 'undefined') {
          try {
            new QRCode(qrCanvasHolder, { text: data.canonical, width: 110, height: 110, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
          } catch (e) {
            qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">生成失败</span>`;
          }
        } else {
          qrCanvasHolder.innerHTML = `<span style="font-size:10px;color:#ff3b30;">库加载中...</span>`;
        }
      }

      const handleCopy = async (btn, text) => {
        if (!btn || !text) return;
        try { await Utils.copy(text); btn.classList.add('success'); setTimeout(() => btn.classList.remove('success'), 1500); }
        catch (e) { console.error('复制出错:', e); }
      };

      const copies = [
        ['.name-copy-btn', data && data.title],
        ['.reading-copy-btn', data && data.readingMin + ' 分钟'],
        ['.lang-copy-btn', data && langLabel(data.lang)],
        ['.published-copy-btn', data && data.published],
        ['.updated-copy-btn', data && data.updated],
        ['.author-copy-btn', data && data.author],
        ['.elements-copy-btn', data && ('图片 ' + data.imgCount + ' 张 / 链接 ' + data.linkCount + ' 个')],
        ['.mini-copy-btn', data && data.canonical]
      ];
      copies.forEach((pair) => {
        const btn = shadow.querySelector(pair[0]);
        if (btn) btn.addEventListener('click', () => handleCopy(btn, pair[1]));
      });

      // Main copy button（文本 / JSON 切换由 OmniExporter 注入）
      if (data) OmniExporter.install(shadow, data, toOutputText);

      // Share Card buttons
      const sharecardCopyBtn = shadow.querySelector('.sharecard-copy-btn');
      if (sharecardCopyBtn) {
        sharecardCopyBtn.addEventListener('click', async () => {
          if (!data) { CoreBridge.execute(0); return; }
          const span = sharecardCopyBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            const ok = await ShareCard.copyToClipboard(data);
            sharecardCopyBtn.classList.add('success');
            if (span) span.textContent = OmniCard.label(ok);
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
          if (!data) { CoreBridge.execute(0); return; }
          const span = sharecardExportBtn.querySelector('span');
          if (span) span.textContent = '生成中…';
          try {
            await ShareCard.exportImage(data);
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
  // Module: CoreBridge（提取 + 翻译 → 重建面板）
  // ══════════════════════════════════════════════
  const CoreBridge = {
    createHost() {
      let node = document.getElementById(CONFIG.HOST_ID);
      if (!node) {
        node = document.createElement('div');
        node.id = CONFIG.HOST_ID;
        (document.body || document.documentElement).appendChild(node);
      }
      return node.shadowRoot || node.attachShadow({ mode: 'open' });
    },

    async execute(delay = 0, force = false) {
      if (STATE.renderTimer) clearTimeout(STATE.renderTimer);
      STATE.renderTimer = setTimeout(async () => {
        const shadow = this.createHost();
        const prevPanel = shadow.querySelector('.panel');
        const wasOpen = !!(prevPanel && !prevPanel.hidden);
        if (busy) return;
        busy = true;
        const seq = ++renderSeq;
        try {
          // 同一页面只抽取一次（URL 变化或手动刷新后失效）
          if (force || !extractCache || extractCache.href !== location.href) {
            extractCache = { href: location.href, data: extract() };
          }
          const data = extractCache.data;

          // 翻译：标题 / 摘要 / 正文摘录 / 类型（中文占比高的文本会自动跳过）
          // 最多等 4 秒，超时先出原文，译文会在缓存里继续沉淀，下次打开即用
          const tr = (t) => (t ? OmniTranslator.auto(t) : Promise.resolve(t));
          const trTask = Promise.all([Promise.resolve(data.title), tr(data.desc), tr(data.excerpt), tr(data.type)]);
          const trCap = new Promise((r) => setTimeout(() => r(null), 4000));
          const iconTask = (extractCache.icon !== undefined && !force) ? Promise.resolve(extractCache.icon) : pickIcon(data.image);
          const [trRes, icon] = await Promise.all([Promise.race([trTask, trCap]), iconTask]);
          if (seq !== renderSeq) return;   // 期间又触发了新渲染，丢弃这次结果
          extractCache.icon = icon;
          const [tTitle, tDesc, tExcerpt, tType] = trRes || [data.title, data.desc, data.excerpt, data.type];

          const shown = Object.assign({}, data, {
            title: tTitle || data.title,
            desc: tDesc,
            excerpt: tExcerpt,
            type: tType || data.type,
            image: icon
          });

          shadow.innerHTML = View.build(shown);
          InteractionController.bind(shadow, shown);
          try { OmniLink.attach(shadow); } catch (e) { /* 忽略 */ }
          try { OmniMemo.attach(shadow); } catch (e) { /* 忽略 */ }
          lastData = shown;

          const panel = shadow.querySelector('.panel');
          const launcher = shadow.querySelector('.launcher');
          if (panel && launcher) { panel.hidden = !wasOpen; launcher.hidden = wasOpen; }
        } catch (err) {
          console.error('[UniversalCard] 面板渲染失败:', err);
          const msg = String((err && err.message) || err || '').replace(/[<>&]/g, '').slice(0, 120);
          shadow.innerHTML = View.build(null).replace(
            '<p class="desc-text">正在提取并翻译本页信息…</p>',
            '<p class="desc-text">生成失败：' + esc(msg) + '</p>'
          );
          InteractionController.bind(shadow, null);
          try { OmniLink.attach(shadow); } catch (e) { /* 忽略 */ }
          try { OmniMemo.attach(shadow); } catch (e) { /* 忽略 */ }
          const panel = shadow.querySelector('.panel');
          const launcher = shadow.querySelector('.launcher');
          if (panel && launcher) { panel.hidden = !wasOpen; launcher.hidden = wasOpen; }
        } finally {
          busy = false;
        }
      }, delay);
    }
  };

  // ══════════════════════════════════════════════
  // Bootstrap：先挂启动器（面板骨架隐藏），点开时再提取
  // ══════════════════════════════════════════════
  const shadow = CoreBridge.createHost();
  shadow.innerHTML = View.build(null);
  InteractionController.bind(shadow, null);
  try { OmniLink.attach(shadow); } catch (e) { /* 忽略 */ }
  try { OmniMemo.attach(shadow); } catch (e) { /* 忽略 */ }

  // SPA 路由变化后缓存失效
  const invalidate = () => { if (extractCache && extractCache.href !== location.href) extractCache = null; };
  window.addEventListener('popstate', invalidate);
  window.addEventListener('hashchange', invalidate);
})();

// ============================================================
// 全局交互增强：Esc 关闭面板；icon-only 按钮补 aria-label
// ============================================================
(function () {
  'use strict';
  const hosts = () => document.querySelectorAll('[id$="-extractor-host"], #universal-card-host');

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    hosts().forEach(function (host) {
      const sr = host.shadowRoot;
      if (!sr) return;
      const panel = sr.querySelector('.panel');
      const launcher = sr.querySelector('.launcher');
      if (panel && launcher && !panel.hidden) { panel.hidden = true; launcher.hidden = false; }
    });
  }, true);

  let t = null;
  const decorate = function () {
    // 面板 / 通用卡片一旦注入就开始补字体，避免首帧用雅黑或宋体
    try { if (typeof OmniFont !== 'undefined') OmniFont.ensure(); } catch (e) { /* 忽略 */ }
    hosts().forEach(function (host) {
      const sr = host.shadowRoot;
      if (!sr) return;
      sr.querySelectorAll('button[title]:not([aria-label])').forEach(function (btn) {
        btn.setAttribute('aria-label', btn.getAttribute('title'));
      });
      // 给各平台面板补「自定义链接」与「自定义文本」区块
      try { if (typeof OmniLink !== 'undefined') OmniLink.attach(sr); } catch (e) { /* 忽略 */ }
      try { if (typeof OmniMemo !== 'undefined') OmniMemo.attach(sr); } catch (e) { /* 忽略 */ }
      // fixed 被祖先劫持的页面（transform/filter/contain）里把悬浮钮/面板重新锚回视口
      try { if (typeof OmniPin !== 'undefined') OmniPin.attach(sr); } catch (e) { /* 忽略 */ }
    });
  };
  const schedule = function () {
    // 页面上没有任何需要装饰的面板时不必排队（通用脚本现在会跑在所有站点）
    if (!document.querySelector('[id$="-extractor-host"]') && !document.getElementById('universal-card-host')) return;
    clearTimeout(t);
    t = setTimeout(decorate, 300);
  };
  try {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { /* 观察器不可用则只做首屏补全 */ }
  setTimeout(decorate, 800);
  setTimeout(decorate, 2500);
})();
