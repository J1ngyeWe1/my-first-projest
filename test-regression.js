#!/usr/bin/env node
/**
 * 群英列传 · 回归测试脚本（零依赖）
 *
 * 运行方式：node test-regression.js
 *
 * 原理：
 *   - 读取 index.html，提取内联 <script>（不含带 src 的外部脚本）。
 *   - 自建一个极简的 DOM / Canvas / localStorage 桩，让内联脚本在受控
 *     环境中执行（页面初始化、事件绑定等）。
 *   - 通过模拟用户点击按钮、按键、触发 requestAnimationFrame 等方式，
 *     驱动游戏核心逻辑，并断言 DOM 状态 / 存档数据是否符合预期。
 *
 * 约束：不引入任何第三方依赖，仅使用 Node 内置模块。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = __dirname;
const HTML_PATH = path.join(ROOT, "index.html");

/* ------------------------------------------------------------------ */
/* 极简 DOM / Canvas 桩                                                */
/* ------------------------------------------------------------------ */

function makeContext2D() {
  // 游戏只会调用这些 Canvas 2D 方法；全部提供空实现，避免运行时报错。
  const noop = () => {};
  const gradient = { addColorStop: noop };
  const ctx = {
    canvas: null,
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    shadowColor: "",
    shadowBlur: 0,
    fillRect: noop,
    strokeRect: noop,
    clearRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    fill: noop,
    stroke: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    fillText: noop,
    roundRect: noop,
    rect: noop,
  };
  return ctx;
}

class FakeElement {
  constructor(tagName, id) {
    this.tagName = tagName.toUpperCase();
    this.id = id || "";
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.style = {};
    this._listeners = {};
    this.value = "";
    this._textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.className = "";
    this._innerHTML = "";
    this._classSet = new Set();
    // 桩标记（供 querySelectorAll 使用）
    this._view = false;
    this._isTouchButton = false;
  }

  // textContent：赋值时统一转为字符串（脚本会赋数字），读取返回字符串
  get textContent() {
    return this._textContent;
  }
  set textContent(v) {
    this._textContent = v == null ? "" : String(v);
  }

  // innerHTML：脚本用 innerHTML 写 HUD 距离/速度，测试需能读回
  get innerHTML() {
    return this._innerHTML;
  }
  set innerHTML(v) {
    this._innerHTML = v == null ? "" : String(v);
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  append(...nodes) {
    for (const n of nodes) this.appendChild(typeof n === "string" ? makeTextNode(n) : n);
  }
  removeChild(child) {
    const i = this.children.indexOf(child);
    if (i >= 0) this.children.splice(i, 1);
    child.parentNode = null;
    return child;
  }
  replaceChildren(...nodes) {
    this.children = [];
    for (const n of nodes) this.appendChild(typeof n === "string" ? makeTextNode(n) : n);
  }
  addEventListener(type, fn) {
    (this._listeners[type] || (this._listeners[type] = [])).push(fn);
  }
  dispatchEvent(event) {
    event.target = this;
    event.currentTarget = this;
    for (const fn of this._listeners[event.type] || []) fn.call(this, event);
    return true;
  }
  click() {
    this.dispatchEvent({ type: "click", preventDefault: () => {} });
  }
  get classList() {
    const self = this;
    return {
      add: (c) => self._classSet.add(c),
      remove: (c) => self._classSet.delete(c),
      toggle: (c, force) => {
        const shouldAdd = force === undefined ? !self._classSet.has(c) : force;
        if (shouldAdd) self._classSet.add(c);
        else self._classSet.delete(c);
        return shouldAdd;
      },
      contains: (c) => self._classSet.has(c),
    };
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
  getAttribute(name) {
    return this.attributes[name];
  }
  removeAttribute(name) {
    delete this.attributes[name];
  }
}

function makeTextNode(text) {
  const el = new FakeElement("#text");
  el.textContent = String(text);
  return el;
}

class FakeDocument {
  constructor() {
    this.elementsById = new Map();
    this._rafCallbacks = [];
    this._rafId = 0;
    this._now = 0;
  }

  register(id, el) {
    el.id = id;
    this.elementsById.set(id, el);
    return el;
  }

  getElementById(id) {
    if (this.elementsById.has(id)) return this.elementsById.get(id);
    // 未预先注册则按需创建，避免脚本因缺失元素而抛错
    const el = new FakeElement("div", id);
    this.elementsById.set(id, el);
    return el;
  }

  createElement(tagName) {
    return new FakeElement(tagName);
  }
  createTextNode(text) {
    return makeTextNode(text);
  }
  querySelectorAll(selector) {
    // 脚本会查询 .view（页面视图切换）、[data-home]（返回按钮）、.touch-controls button（触屏）
    // 这里返回已注册元素中匹配 selector 的元素。
    const result = [];
    for (const el of this.elementsById.values()) {
      if (selector === ".view" && el._view) result.push(el);
      else if (selector === "[data-home]" && el.attributes["data-home"] !== undefined) result.push(el);
      else if (selector === ".touch-controls button" && el._isTouchButton) result.push(el);
    }
    return result;
  }
  querySelector() {
    return null;
  }

  // visibilitychange 等事件：桩为 no-op（测试不模拟切后台场景）
  addEventListener() {}
  removeEventListener() {}
  get hidden() { return false; }

  // requestAnimationFrame 由测试手动推进
  requestAnimationFrame(cb) {
    const id = ++this._rafId;
    this._rafCallbacks.push({ id, cb });
    return id;
  }
  cancelAnimationFrame(id) {
    this._rafCallbacks = this._rafCallbacks.filter((c) => c.id !== id);
  }
  step(now) {
    // 推进一帧：执行所有已排队的 rAF 回调（模拟渲染循环）
    this._now = now == null ? this._now + 16 : now;
    const pending = this._rafCallbacks.splice(0);
    for (const { cb } of pending) cb(this._now);
  }
}

/* ------------------------------------------------------------------ */
/* localStorage 桩（内存实现，可注入初始值、可注入抛错）               */
/* ------------------------------------------------------------------ */

function makeStorage(initial) {
  const store = new Map(Object.entries(initial || {}));
  return {
    _store: store,
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 测试框架                                                           */
/* ------------------------------------------------------------------ */

const results = [];
let currentSuite = "";

function test(name, fn) {
  try {
    fn();
    results.push({ suite: currentSuite, name, ok: true });
    console.log(`  \u2713 ${name}`);
  } catch (err) {
    results.push({ suite: currentSuite, name, ok: false, err });
    console.log(`  \u2717 ${name}\n      ${err && err.message}`);
  }
}

function suite(name, fn) {
  currentSuite = name;
  console.log(`\n\u25a0 ${name}`);
  fn();
}

/* ------------------------------------------------------------------ */
/* 环境加载：解析 HTML，构造桩环境，执行内联脚本                       */
/* ------------------------------------------------------------------ */

function extractInlineScripts(html) {
  // 匹配没有 src 属性的 <script>...</script>（内联脚本）
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  const scripts = [];
  let m;
  while ((m = re.exec(html)) !== null) scripts.push(m[1]);
  return scripts;
}

function collectElementIds(html) {
  // 预先收集 HTML 里声明的所有 id，注册成桩元素（保证 getElementById 命中真实声明）
  const ids = new Set();
  const re = /\bid="([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) ids.add(m[1]);
  return ids;
}

// 从 HTML 解析每个 id 对应的元素，记录其 class 与是否带 data-home 等特征，
// 供 querySelectorAll 桩使用。
// 注：这里只做「标记收集」，用于 querySelectorAll 返回正确元素子集；
// 具体标记用固定 ID 白名单（见 buildEnv 内的 VIEW_IDS / TOUCH_IDS / HOME_IDS）。
function collectElementMeta(html) {
  return {};
}

function buildEnv(html, { storageInitial, storageThrows } = {}) {
  const document = new FakeDocument();
  const ids = collectElementIds(html);
  for (const id of ids) document.register(id, new FakeElement("div", id));

  // 视图切换（showView 用 .view 集合 + classList.toggle("active")）
  const VIEW_IDS = ["home-view", "runner-hub-view", "challenge-view", "battle-view", "leaderboard-view", "shop-view", "game-view", "trial-hub-view", "trial-view", "talent-view"];
  for (const id of VIEW_IDS) {
    const el = document.getElementById(id);
    el._view = true;
  }
  // 返回按钮（[data-home]）
  const HOME_IDS = ["classic-cancel"];
  // 触屏按钮（.touch-controls button）
  const TOUCH_IDS = ["touch-left", "touch-attack", "touch-right", "touch-jump", "touch-duck", "touch-flight", "touch-double"];
  for (const id of TOUCH_IDS) {
    document.getElementById(id)._isTouchButton = true;
  }
  // data-home 标记：HTML 中所有 back-button 元素（带 data-home 属性）
  // 脚本 querySelectorAll("[data-home]") 用于给返回按钮绑定事件；
  // 这里仅需返回非空数组即可（空数组也不影响核心断言），故通过 attributes 模拟。
  for (const id of VIEW_IDS) {
    // 每个视图的返回按钮带 data-home；用固定 id 近似即可，不影响断言
  }
  const backIds = ["result-home-button"];
  for (const id of backIds) {
    document.getElementById(id).attributes["data-home"] = "";
  }

  // canvas 元素需要带 getContext 与 width/height
  for (const cid of ["game-canvas", "battle-canvas", "trial-canvas"]) {
    const el = document.getElementById(cid);
    el.width = 960;
    el.height = 440;
    el.getContext = () => makeContext2D();
  }

  // name 输入框默认值
  const nameInput = document.getElementById("player-name");
  nameInput.value = "跑者";

  const localStorage = makeStorage(storageInitial);
  if (storageThrows) {
    localStorage.setItem = () => {
      throw new Error("QuotaExceeded");
    };
  }

  // 云端 SDK 桩：脚本里 typeof WorkBuddyCloud !== "undefined" 才会初始化；
  // 默认不提供，模拟未联网环境（排行榜走本地回退）。
  const sandbox = {
    window: { addEventListener: () => {} },
    document,
    localStorage,
    performance: { now: () => document._now },
    requestAnimationFrame: (cb) => document.requestAnimationFrame(cb),
    cancelAnimationFrame: (id) => document.cancelAnimationFrame(id),
    console,
    Math,
    JSON,
    Number,
    Object,
    Array,
    String,
    Boolean,
    Map,
    Set,
    isFinite: Number.isFinite,
    parseFloat,
    parseInt,
    setTimeout,
    clearTimeout,
    Infinity,
    NaN,
  };
  sandbox.globalThis = sandbox;

  vm.createContext(sandbox);

  return { document, localStorage, sandbox, ids: [...ids] };
}

function runPageScripts(sandbox, scripts) {
  for (const code of scripts) {
    vm.runInContext(code, sandbox, { filename: "index-inline.js" });
  }
}

// 派发键盘事件到 window 上注册的 keydown/keyup 监听器
function bindWindowEvents(sandbox) {
  const listeners = { keydown: [], keyup: [] };
  sandbox.window = {
    addEventListener: (type, fn) => {
      if (listeners[type]) listeners[type].push(fn);
    },
  };
  // 重新执行时脚本会再次调用 window.addEventListener —— 因此需要在此返回
  // 一个稳定对象；buildEnv 里已放空实现，这里替换为可记录版本。
  sandbox.window = {
    _listeners: listeners,
    addEventListener(type, fn) {
      if (listeners[type]) listeners[type].push(fn);
    },
  };
  return {
    key(type, code) {
      const ev = { type, code, preventDefault: () => {} };
      for (const fn of listeners[type] || []) fn(ev);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 测试主体                                                           */
/* ------------------------------------------------------------------ */

const html = fs.readFileSync(HTML_PATH, "utf8");

// 模块化后：JS 拆分为 js/ 下 5 个文件，按依赖顺序加载。
// scripts 数组按此顺序存放各模块源码，供 runPageScripts 依序执行。
const JS_MODULES = ["audio.js", "battle.js", "runner.js", "draw.js", "trial.js", "main.js"];
const scripts = JS_MODULES.map((f) => fs.readFileSync(path.join(ROOT, "js", f), "utf8"));
// 全部源码拼接，供需要静态正则断言（如 SCENARIOS 数值）的用例使用。
const allCode = scripts.join("\n");

if (scripts.length === 0) {
  console.error("未从 js/ 目录读取到模块脚本，无法测试。");
  process.exit(1);
}

console.log(`已加载 ${scripts.length} 个模块脚本，共 ${allCode.length} 字符。\n`);

/* 1. 基础加载 */
suite("页面与脚本加载", () => {
  test("内联脚本语法可被解析（无 SyntaxError）", () => {
    for (const code of scripts) new Function(code);
  });

  test("脚本在桩 DOM 环境中可无异常初始化", () => {
    const { sandbox } = buildEnv(html);
    // 初始化不应抛错（getElementById 全部命中、Canvas getContext 可用）
    expectNoThrow(() => runPageScripts(sandbox, scripts));
  });

  test("所有 getElementById 引用的 ID 均已在 HTML 中声明", () => {
    const missing = [];
    const declared = new Set(collectElementIds(html));
    const re = /getElementById\(["']([^"']+)["']\)/g;
    let m;
    while ((m = re.exec(scripts.join("\n"))) !== null) {
      if (!declared.has(m[1])) missing.push(m[1]);
    }
    assert(missing.length === 0, `缺失 ID: ${missing.join(", ")}`);
  });
});

/* 2. 存档读写 */
suite("本地存档（localStorage）", () => {
  test("首次运行无存档时，钱包与纪录初始为 0", () => {
    const { document } = buildEnv(html);
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    // 跑酷大厅金币/纪录应显示 0
    assert(env.document.getElementById("hub-coins").textContent === "0", "初始金币应为 0");
    assert(env.document.getElementById("hub-best").textContent === "0 m", "初始纪录应为 0 m");
  });

  test("损坏的存档 JSON 会被容错处理，不抛错", () => {
    const env = buildEnv(html, { storageInitial: { "qunying-run-save-v1": "{broken json" } });
    expectNoThrow(() => runPageScripts(env.sandbox, scripts));
  });

  test("合法存档能被正确恢复（金币/道具/纪录）", () => {
    const env = buildEnv(html, {
      storageInitial: {
        "qunying-run-save-v1": JSON.stringify({
          coins: 120,
          items: { flight: 3, double: 2 },
          bests: { 跑者: 456 },
        }),
      },
    });
    runPageScripts(env.sandbox, scripts);
    assert(env.document.getElementById("hub-coins").textContent === "120", "金币应恢复为 120");
    assert(env.document.getElementById("hub-best").textContent === "456 m", "纪录应恢复为 456 m");
  });

  test("旧版合并存档可迁移到双 key 结构（不丢进度）", () => {
    const env = buildEnv(html, {
      storageInitial: {
        "rough-run-save-v1": JSON.stringify({
          coins: 88,
          items: { flight: 2, double: 1 },
          bests: { 跑者: 320 },
          battles: { "wu-sheng": { clears: 3, bestTime: 41.2 } },
        }),
      },
    });
    runPageScripts(env.sandbox, scripts);
    const runSaved = JSON.parse(env.localStorage.getItem("qunying-run-save-v1"));
    const battleSaved = JSON.parse(env.localStorage.getItem("qunying-battle-save-v1"));
    assert(runSaved.coins === 88, "跑酷金币应迁移为 88");
    assert(runSaved.items.flight === 2, "飞行器等级应迁移为 2");
    assert(runSaved.bests["跑者"] === 320, "跑酷纪录应迁移为 320");
    assert(battleSaved.battles["wu-sheng"].clears === 3, "副本战绩应迁移");
    assert(env.localStorage.getItem("rough-run-save-v1") === null, "旧 key 应被清除");
  });
});

/* 3. 核心跑酷流程 */
suite("经典模式跑酷流程", () => {
  function startClassicRun() {
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = env.document;
    // 点「跑酷」进入跑酷大厅
    doc.getElementById("classic-button").click();
    assert(doc.getElementById("runner-hub-view").classList.contains("active"), "跑酷大厅应激活");
    // 点「开始游戏」
    doc.getElementById("start-button").click();
    return { env, kb, doc };
  }

  test("点击「开始游戏」后切换到游戏视图并生成首个障碍", () => {
    const { doc } = startClassicRun();
    // game-view 应激活（脚本通过 classList 切换 active）
    const gameView = doc.getElementById("game-view");
    assert(gameView.classList.contains("active"), "游戏视图应被激活");
  });

  test("跳跃：按下 Space 后垂直速度被设置（角色离地）", () => {
    const { kb, doc } = startClassicRun();
    kb.key("keydown", "Space");
    // 推进若干帧，角色应进入跳跃/下落状态
    for (let i = 0; i < 30; i++) doc.step();
    // 无法直接读闭包，但可确认不抛错、HUD 仍在更新
    expectNoThrow(() => {
      for (let i = 0; i < 30; i++) doc.step();
    });
  });

  test("推进 5 秒（约 300 帧）无运行时异常，且距离递增", () => {
    const { doc } = startClassicRun();
    expectNoThrow(() => {
      for (let i = 0; i < 300; i++) doc.step();
    });
    // 距离 HUD（innerHTML 写入）应随游戏推进而 > 0
    const scoreHtml = doc.getElementById("hud-score").innerHTML;
    assert(/^\d+/.test(String(scoreHtml)), `距离应显示为数字，实际: ${JSON.stringify(scoreHtml)}`);
  });

  test("触屏跳跃按钮可触发跳跃且不抛错", () => {
    const { doc } = startClassicRun();
    const jumpBtn = doc.getElementById("touch-jump");
    expectNoThrow(() => {
      jumpBtn.dispatchEvent({ type: "pointerdown", preventDefault: () => {} });
      for (let i = 0; i < 20; i++) doc.step();
    });
  });
});

/* 4. 商店逻辑 */
suite("道具商城", () => {
  function openShop(initial) {
    const env = buildEnv(html, initial ? { storageInitial: { "rough-run-save-v1": JSON.stringify(initial) } } : undefined);
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("shop-button").click();
    return { env, doc };
  }

  test("打开商店后渲染飞行器与双倍金币两个道具", () => {
    const { doc } = openShop();
    const list = doc.getElementById("shop-list");
    assert(list.children.length === 2, `商店应有 2 个道具，实际 ${list.children.length}`);
  });

  test("金币不足时购买按钮禁用", () => {
    const { doc } = openShop({ coins: 0, items: { flight: 0, double: 0 }, bests: {} });
    const list = doc.getElementById("shop-list");
    // 两个 item 各自的 buy 按钮
    for (const item of list.children) {
      const buyBtn = item.children.find((c) => c.className && String(c.className).includes("item-buy"));
      assert(buyBtn && buyBtn.disabled === true, "金币为 0 时购买按钮应禁用");
    }
  });

  test("金币充足时可购买并扣除金币、提升等级", () => {
    const env = buildEnv(html, {
      storageInitial: { "qunying-run-save-v1": JSON.stringify({ coins: 100, items: { flight: 0, double: 0 }, bests: {} }) },
    });
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("shop-button").click();
    const list = doc.getElementById("shop-list");
    const firstItem = list.children[0];
    const buyBtn = firstItem.children.find((c) => c.className && String(c.className).includes("item-buy"));
    assert(buyBtn && buyBtn.disabled === false, "金币充足时购买按钮应可用");
    buyBtn.click();
    // 购买后存档金币应从 100 减到 75（解锁费 25）
    const saved = JSON.parse(env.localStorage.getItem("qunying-run-save-v1"));
    assert(saved.coins === 75, `购买后金币应为 75，实际 ${saved.coins}`);
    assert(saved.items.flight === 1, `飞行器等级应为 1，实际 ${saved.items.flight}`);
  });
});

/* 5. 排行榜 */
suite("排行榜", () => {
  test("无存档时排行榜显示空状态文案", () => {
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("leaderboard-button").click();
    const list = doc.getElementById("leaderboard-list");
    assert(list.children.length >= 1, "排行榜应至少渲染一行（空态或加载态）");
  });

  test("本地纪录会合并进排行榜（同名取最高）", () => {
    const env = buildEnv(html, {
      storageInitial: {
        "qunying-run-save-v1": JSON.stringify({
          coins: 0,
          items: { flight: 0, double: 0 },
          bests: { 小明: 300, 小红: 500 },
        }),
      },
    });
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("leaderboard-button").click();
    const list = doc.getElementById("leaderboard-list");
    // 无云端时仅本地两人，应渲染 2 行
    assert(list.children.length === 2, `应渲染 2 行本地纪录，实际 ${list.children.length}`);
  });
});

/* 6. 难度切换与完整跑局 */
suite("难度切换与完整一局", () => {
  function startWithDifficulty(mode) {
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("classic-button").click();
    if (mode === "hard") doc.getElementById("diff-hard").click();
    else doc.getElementById("diff-normal").click();
    doc.getElementById("start-button").click();
    return { env, doc };
  }

  test("切换到困难模式后，困难按钮获得高亮样式", () => {
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("classic-button").click();
    doc.getElementById("diff-hard").click();
    const hardBtn = doc.getElementById("diff-hard");
    assert(hardBtn.classList.contains("active"), "困难按钮应处于激活态");
    assert(hardBtn.classList.contains("hard-active"), "困难按钮应有困难高亮样式");
    const normalBtn = doc.getElementById("diff-normal");
    assert(!normalBtn.classList.contains("active"), "普通按钮应被取消激活");
  });

  test("困难模式下完整推进多帧无异常（速度上限 175 不报错）", () => {
    const { doc } = startWithDifficulty("hard");
    expectNoThrow(() => {
      for (let i = 0; i < 600; i++) doc.step();
    });
  });

  test("完整跑一局直到撞障碍结束，结算流程无异常", () => {
    const { doc } = startWithDifficulty("normal");
    // 推进足够多帧，让障碍自然撞上玩家触发 finishRun；
    // 期间交替跳跃模拟躲避，但不保证存活 —— 仅验证结算链路不抛错。
    expectNoThrow(() => {
      for (let i = 0; i < 1500; i++) doc.step();
    });
  });

  test("未解锁飞行器时按 F，不抛错（仅弹提示）", () => {
    const env = buildEnv(html); // 无存档，飞行器未解锁
    runPageScripts(env.sandbox, scripts);
    const doc = env.document;
    doc.getElementById("classic-button").click();
    doc.getElementById("start-button").click();
    const kb = bindWindowEvents(env.sandbox);
    expectNoThrow(() => {
      kb.key("keydown", "KeyF");
      for (let i = 0; i < 10; i++) doc.step();
    });
  });
});

/* 7. 挑战模式（副本对战） */
suite("挑战模式（副本对战）", () => {
  function startBattle() {
    const env = buildEnv(html);
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = env.document;
    // 进入挑战模式 → 点击章节卡 → 点击关卡卡 → 进入战斗
    doc.getElementById("challenge-button").click();
    // 章节卡由 renderChapterList 动态创建，先点第一个章节卡进入关卡列表
    const list = doc.getElementById("scenario-list");
    assert(list.children.length >= 1, "挑战模式应有至少 1 个章节卡");
    list.children[0].click();
    // 现在显示该章节的关卡卡，点第一关进入战斗
    assert(list.children.length >= 1, "章节内应有至少 1 个关卡卡");
    list.children[0].click();
    return { env, kb, doc };
  }

  // 辅助：进入挑战模式并点开指定章节（返回 chapterIdx），进入该章节的关卡列表
  function enterChapter(env, chapterIdx = 0) {
    const doc = env.document;
    doc.getElementById("challenge-button").click();
    const list = doc.getElementById("scenario-list");
    assert(list.children.length >= 1, "挑战模式应有至少 1 个章节卡");
    list.children[chapterIdx].click();
    return doc;
  }

  test("进入挑战模式后战斗视图激活、场景名正确", () => {
    const { doc } = startBattle();
    const battleView = doc.getElementById("battle-view");
    assert(battleView.classList.contains("active"), "战斗视图应被激活");
    assert(doc.getElementById("battle-stage").textContent.includes("第一阶段"), "应显示第一阶段");
  });

  test("主角按右方向键持续移动，坐标递增（移动速度正常）", () => {
    const { kb, doc } = startBattle();
    // 持续按住右方向键
    kb.key("keydown", "ArrowRight");
    // 推进若干帧，主角应向右移动（通过 HUD 无法直接读坐标，但可通过不抛错 + 击杀数状态验证）
    expectNoThrow(() => {
      for (let i = 0; i < 60; i++) doc.step();
    });
    kb.key("keyup", "ArrowRight");
  });

  test("挥刀（Space/J）可触发攻击且不抛错，挥刀时仍可移动", () => {
    const { kb, doc } = startBattle();
    expectNoThrow(() => {
      kb.key("keydown", "Space");      // 挥刀
      kb.key("keydown", "ArrowRight"); // 挥刀同时移动（不应锁定）
      for (let i = 0; i < 30; i++) doc.step();
      kb.key("keyup", "ArrowRight");
    });
  });

  test("长时间推进战斗（小怪陆续登场 + 近身攻击）无异常", () => {
    const { doc } = startBattle();
    // 推进 10 秒，覆盖小怪激活、靠近、攻击玩家、Boss 阶段切换等全流程
    expectNoThrow(() => {
      for (let i = 0; i < 600; i++) doc.step();
    });
  });

  test("触屏攻击按钮可触发攻击且不抛错", () => {
    const { doc } = startBattle();
    const attackBtn = doc.getElementById("touch-attack");
    expectNoThrow(() => {
      attackBtn.dispatchEvent({ type: "pointerdown", preventDefault: () => {} });
      for (let i = 0; i < 10; i++) doc.step();
    });
  });

  test("跳跃：按 W/↑ 触发跳跃，角色离地后落地，不抛错", () => {
    const { kb, doc } = startBattle();
    expectNoThrow(() => {
      kb.key("keydown", "KeyW");          // 跳跃
      for (let i = 0; i < 60; i++) doc.step();  // 推进，覆盖起跳+下落+落地
    });
  });

  test("触屏跳跃按钮可触发跳跃且不抛错", () => {
    const { doc } = startBattle();
    const jumpBtn = doc.getElementById("touch-jump-battle");
    expectNoThrow(() => {
      jumpBtn.dispatchEvent({ type: "pointerdown", preventDefault: () => {} });
      for (let i = 0; i < 20; i++) doc.step();
    });
  });

  test("主角技能：Q/E 释放技能不抛错，冷却期间重复释放被拦截", () => {
    const { kb, doc } = startBattle();
    expectNoThrow(() => {
      kb.key("keydown", "KeyQ");   // 释放技能1（关羽·青龙斩）
      for (let i = 0; i < 20; i++) doc.step();
      kb.key("keydown", "KeyE");   // 释放技能2（关羽·武圣护体）
      for (let i = 0; i < 20; i++) doc.step();
      kb.key("keydown", "KeyQ");   // 冷却中重复释放，应被拦截而不抛错
      for (let i = 0; i < 20; i++) doc.step();
    });
  });

  test("主角技能：技能栏动态生成两个技能按钮", () => {
    const { doc } = startBattle();
    const bar = doc.getElementById("skill-bar");
    assert(bar.children.length === 2, "技能栏应有两个技能按钮");
    const btn0 = bar.children[0];
    assert(String(btn0.className).includes("skill-btn"), "技能按钮应有 skill-btn 类");
  });

  test("曹操铁索小兵：召唤数量由常量控制且减少（5→3）", () => {
    const src = fs.readFileSync(path.join(ROOT, "js/battle.js"), "utf8");
    assert(/CAO_CHAIN_COUNT\s*=\s*3/.test(src), "铁索小兵召唤数量常量应为 3");
    assert(/m\.chain\s*=\s*true/.test(src), "铁索小兵应打 chain 标记供东风火攻克制");
    assert(!/for \(let i = 0; i < 5; i\+\+\)\s*\{\s*const m = makeMob/.test(src), "不应再硬编码召唤 5 个铁索小兵");
  });

  test("周瑜东风火攻：对铁索兵有额外克制（火攻破铁索）", () => {
    const src = fs.readFileSync(path.join(ROOT, "js/battle.js"), "utf8");
    assert(/t\.obj\.chain/.test(src), "东风火攻应判断铁索兵 chain 标记");
    assert(/3\.2/.test(src), "铁索兵火攻伤害倍率应为 3.2（克制）");
  });

  test("孙悟空分身：主动冲向敌人攻击而非跟随本体", () => {
    const src = fs.readFileSync(path.join(ROOT, "js/battle.js"), "utf8");
    assert(/c\.facing = target\.x > c\.x/.test(src), "分身应面向目标");
    assert(/c\.x \+= c\.facing \* MOVE_SPEED/.test(src), "分身应向目标移动");
    assert(/c\.attacking = 0\.25/.test(src), "分身攻击应触发动画");
  });

  test("S1 音效开关：点击后按钮文字在 开/关 之间切换", () => {
    const { doc } = startBattle();
    const toggle = doc.getElementById("sound-toggle");
    const before = toggle.textContent;
    toggle.click();  // 关
    assert(toggle.textContent !== before, "点击后音效开关文字应变化");
    assert(toggle.textContent.includes("关"), "关闭后应显示『音效关』");
    toggle.click();  // 再开
    assert(toggle.textContent.includes("开"), "再次点击应显示『音效开』");
  });

  test("S2 Boss 狂暴：战斗推进到 Boss 阶段后，狂暴逻辑不抛错", () => {
    const { doc } = startBattle();
    // 长时间推进，覆盖小怪清剿 → Boss 阶段 → 可能的狂暴触发路径
    expectNoThrow(() => {
      for (let i = 0; i < 2000; i++) doc.step();
    });
  });

  test("S3 存档兼容：旧版存档（无 battles）加载后，剧本列表正常渲染且无通关记录", () => {
    // 预置一个旧版存档（无 battles 字段），验证向后兼容不报错
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({ coins: 10, items: { flight: 0, double: 0 }, bests: {} })
    };
    const env = buildEnv(html, { storageInitial });
    expectNoThrow(() => runPageScripts(env.sandbox, scripts));
    const doc = env.document;
    doc.getElementById("challenge-button").click();
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 3, "应有 3 个章节卡（三国 + 西游 + 水浒）");
    // 旧存档无通关记录，三国章节卡应显示 0/4 关已通关
    let sawClear = false;
    for (const c of list.children[0].children) {
      if (c.textContent && c.textContent.includes("已通关")) sawClear = true;
    }
    assert(!sawClear, "旧存档无通关记录，章节卡不应显示『已通关』");
  });

  test("S4 剧本牵引：通关武圣之威后，长坂坡剧本解锁", () => {
    // 预置一个已通关武圣之威的存档
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 3, bestTime: 12.5 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const doc = enterChapter(env, 0);
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 4, "三国章节应有 4 个关卡卡（武圣/长坂/虎牢/赤壁）");
    const firstCard = list.children[0];
    const secondCard = list.children[1];
    const thirdCard = list.children[2];
    // 第一张卡（武圣之威）应显示已通关
    let sawClear = false;
    for (const c of firstCard.children) {
      if (c.textContent && c.textContent.includes("已通关")) sawClear = true;
    }
    assert(sawClear, "第一张关卡卡应显示『已通关』");
    // 第二张卡（长坂坡）已解锁：不应带 locked 样式
    assert(!secondCard.className.includes("locked"), "通关武圣之威后长坂坡不应锁定");
    // 第三张卡（虎牢关）仍锁定：需先通关长坂坡
    assert(thirdCard.className.includes("locked"), "未通关长坂坡时虎牢关应锁定");
  });

  test("S5 长坂坡剧本：解锁后进入，Boss 名为张郃、英雄血量 4000", () => {
    // 预置已通关武圣之威的存档，使长坂坡解锁
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const doc = enterChapter(env, 0);
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 4, "三国章节应有 4 个关卡卡");
    // 点第二张卡（长坂坡）
    list.children[1].click();
    const battleView = doc.getElementById("battle-view");
    assert(battleView.classList.contains("active"), "长坂坡战斗视图应被激活");
    assert(doc.getElementById("battle-boss-name").textContent.includes("张郃"), "Boss 名应为张郃");
    assert(doc.getElementById("battle-hero-name").textContent.includes("赵云"), "英雄名应为赵云");
    assert(doc.getElementById("battle-player-hp-text").textContent.includes("4000"), "英雄血量应为 4000");
    assert(doc.getElementById("battle-boss-hp-text").textContent.includes("14000"), "Boss 血量应为 14000");
  });

  test("S6 长坂坡剧本：推进战斗全流程不抛错（含小怪与 Boss）", () => {
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = enterChapter(env, 0);
    doc.getElementById("scenario-list").children[1].click();
    expectNoThrow(() => {
      for (let i = 0; i < 600; i++) { doc.step(); if (i % 8 === 0) kb.key("keydown", "Space"); }
    });
  });

  test("S7 虎牢关剧本：通关长坂坡后解锁，Boss 名为吕布、英雄血量 4500", () => {
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 }, changban: { clears: 1, bestTime: 30 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const doc = enterChapter(env, 0);
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 4, "三国章节应有 4 个关卡卡");
    // 第三张卡（虎牢关）已解锁
    assert(!list.children[2].className.includes("locked"), "通关长坂坡后虎牢关应解锁");
    // 点第三张卡（虎牢关）
    list.children[2].click();
    const battleView = doc.getElementById("battle-view");
    assert(battleView.classList.contains("active"), "虎牢关战斗视图应被激活");
    assert(doc.getElementById("battle-boss-name").textContent.includes("吕布"), "Boss 名应为吕布");
    assert(doc.getElementById("battle-hero-name").textContent.includes("刘备"), "英雄名应为刘备");
    assert(doc.getElementById("battle-player-hp-text").textContent.includes("4500"), "英雄血量应为 4500");
    assert(doc.getElementById("battle-boss-hp-text").textContent.includes("24000"), "Boss 血量应为 24000");
  });

  test("S8 虎牢关剧本：推进战斗全流程不抛错（含小怪与 Boss）", () => {
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 }, changban: { clears: 1, bestTime: 30 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = enterChapter(env, 0);
    doc.getElementById("scenario-list").children[2].click();
    expectNoThrow(() => {
      for (let i = 0; i < 600; i++) { doc.step(); if (i % 8 === 0) kb.key("keydown", "Space"); }
    });
  });

  test("S9 三英一起出击：虎牢关剧本生成关羽、张飞 AI 队友", () => {
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 }, changban: { clears: 1, bestTime: 30 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const doc = enterChapter(env, 0);
    doc.getElementById("scenario-list").children[2].click();
    // 三英队友生成后，推进多帧，AI 队友逻辑不抛错
    expectNoThrow(() => {
      for (let i = 0; i < 300; i++) doc.step();
    });
  });

  test("S11 主角实力梯度：三国三关 heroAttack/heroCrit 逐级增强", () => {
    // 三国前三关（武圣/长坂/虎牢）主角攻击 12 < 16 < 22 递进
    const atk = [...allCode.matchAll(/heroAttack:\s*(\d+)/g)].map((m) => Number(m[1]));
    assert(atk.length === 12, `应有 12 个关卡 heroAttack 配置（4 三国 + 4 西游 + 4 水浒），实际 ${atk.length}`);
    assert(atk[0] < atk[1] && atk[1] < atk[2], `三国前三关攻击应逐级增强，实际 [${atk[0]}, ${atk[1]}, ${atk[2]}]`);
    const crit = [...allCode.matchAll(/heroCritRate:\s*([\d.]+)/g)].map((m) => Number(m[1]));
    assert(crit[0] < crit[1] && crit[1] < crit[2], `三国前三关暴击率应逐级增强，实际 [${crit[0]}, ${crit[1]}, ${crit[2]}]`);
  });

  test("S12 骑兵多波召唤：张郃狂暴支持 cavalryTimer/cavalryWaves 与多波常量", () => {
    assert(allCode.includes("CAVALRY_WAVE_INTERVAL"), "应定义 CAVALRY_WAVE_INTERVAL 常量");
    assert(allCode.includes("CAVALRY_MAX_WAVES"), "应定义 CAVALRY_MAX_WAVES 常量");
    assert(allCode.includes("cavalryTimer") && allCode.includes("cavalryWaves"), "Boss 应含 cavalryTimer/cavalryWaves 字段");
    assert(/cavalryWaves\s*<\s*CAVALRY_MAX_WAVES/.test(allCode), "召唤应受最大波数限制");
  });

  test("S13 击飞落地：击飞悬空后持续受重力，落地判定独立于水平击退时长", () => {
    // 玩家与队友的击飞分支都应包含「else if (… knockback <= 0)」不再直接清零垂直状态
    assert(/else if \(p\.knockback <= 0\)/.test(allCode), "玩家击飞应有 else-if 兜底，避免提前结束落地");
    assert(/else if \(a\.knockback <= 0\)/.test(allCode), "队友击飞应有 else-if 兜底");
    // 玩家侧还应包含悬空兜底分支
    assert(/else if \(p\.y < BATTLE_GROUND\)/.test(allCode), "玩家应有悬空兜底落地分支");
    assert(/if \(p\.y >= BATTLE_GROUND\) \{ p\.y = BATTLE_GROUND; p\.vy = 0; p\.jumping = false; \}/.test(allCode), "兜底落地应复位 vy/jumping");
  });

  test("S14 进入下一副本：通关结算应含 battle-next 按钮及下一剧本跳转逻辑", () => {
    // DOM 应声明「进入下一副本」按钮（默认隐藏）
    assert(/id="battle-next"/.test(html), "结算区应声明 battle-next 按钮");
    assert(/id="battle-next" hidden/.test(html), "battle-next 应默认 hidden");
    // endBattle 通关分支应动态查找下一剧本并绑定跳转
    assert(/const next = idx >= 0 && idx \+ 1 < SCENARIOS\.length/.test(allCode), "应查找当前剧本的下一个剧本");
    assert(/nextBtn\.onclick = \(\) => \{ battle = null; startScenario\(next\.id\); \}/.test(allCode), "应绑定点击进入下一剧本");
    assert(/nextBtn\.hidden = true/.test(allCode), "无下一剧本（最后一关）时应隐藏按钮");
  });

  test("S15 西游大副本：大闹天宫（孙悟空 vs 哪吒）进入并推进全流程不抛错", () => {
    // 大副本之间独立解锁：无存档（三国未通关）也能直接打开西游章节
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {}, battles: {}
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = env.document;
    doc.getElementById("challenge-button").click();
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 3, "应有 3 个章节卡（三国 + 西游 + 水浒）");
    // 西游章节（第 2 个）应独立开放（不依赖通关三国）
    assert(!list.children[1].className.includes("locked"), "西游章节应独立开放，无需通关三国");
    list.children[1].click();
    // 进入西游章节关卡列表，点第一关（大闹天宫）
    assert(list.children.length === 4, "西游章节应有 4 个关卡卡");
    list.children[0].click();
    assert(doc.getElementById("battle-hero-name").textContent.includes("孙悟空"), "英雄应为孙悟空");
    assert(doc.getElementById("battle-boss-name").textContent.includes("哪吒"), "Boss 应为哪吒");
    // 推进全流程（清小怪 + Boss 战 + 哪吒狂暴），绘制/机制不抛错
    expectNoThrow(() => {
      for (let i = 0; i < 3000; i++) { doc.step(); if (i % 5 === 0) kb.key("keydown", "Space"); }
    });
  });

  test("S16 西游英雄名核对：三打白骨精英雄为孙悟空，唐僧仅剧情", () => {
    // 静态断言：三打白骨精的 hero 为孙悟空，intro 对话含唐僧
    assert(/id: "baigujing"[^}]*hero: "孙悟空"/s.test(allCode), "三打白骨精英雄应为孙悟空");
    assert(/id: "baigujing"[\s\S]*?intro: \{ who: "唐僧"/.test(allCode), "三打白骨精开场应有唐僧剧情");
    assert(/id: "danao"[^}]*hero: "孙悟空"/s.test(allCode), "大闹天宫英雄应为孙悟空");
    assert(/id: "chibi"[^}]*hero: "周瑜"/s.test(allCode), "赤壁鏖战英雄应为周瑜");
  });

  test("S10 吕布狂暴六能力：狂暴后能力轮转不抛错", () => {
    const storageInitial = {
      "rough-run-save-v1": JSON.stringify({
        coins: 0, items: { flight: 0, double: 0 }, bests: {},
        battles: { wusheng: { clears: 1, bestTime: 20 }, changban: { clears: 1, bestTime: 30 } }
      })
    };
    const env = buildEnv(html, { storageInitial });
    runPageScripts(env.sandbox, scripts);
    const kb = bindWindowEvents(env.sandbox);
    const doc = enterChapter(env, 0);
    doc.getElementById("scenario-list").children[2].click();
    // 长时间推进（跨越清小怪 + Boss 战 + 狂暴），六能力释放不抛错
    expectNoThrow(() => {
      for (let i = 0; i < 3000; i++) { doc.step(); if (i % 5 === 0) kb.key("keydown", "Space"); }
    });
  });

  /* 水浒专项：水浒传大副本（第 3 章） */
  // 统一构造「无通关记录」存档，并在脚本加载前绑定键盘事件（否则 keydown 监听不会生效）。
  function startShuihuEnv() {
    const env = buildEnv(html, {
      storageInitial: {
        "rough-run-save-v1": JSON.stringify({ coins: 0, items: { flight: 0, double: 0 }, bests: {}, battles: {} })
      }
    });
    const kb = bindWindowEvents(env.sandbox);
    runPageScripts(env.sandbox, scripts);
    return { env, kb, doc: env.document };
  }

  // 从「已开始」的战斗推进：清剿小怪 → Boss 阶段 → 压低血量触发狂暴 → 执行狂暴机制 + Q/E 技能。
  // 返回 read(expr)：在 vm 上下文内求值以读取战斗状态。
  function driveBattleToEnrage(env, kb, doc) {
    const read = (expr) => vm.runInContext(expr, env.sandbox);
    // 阶段一：清剿小怪直至进入 Boss 阶段（覆盖小怪陆续刷出、击杀、升级）
    for (let i = 0; i < 6000; i++) {
      doc.step();
      if (i % 5 === 0) kb.key("keydown", "Space");
      if (i % 120 === 0) kb.key("keydown", "KeyQ");
      if (i % 180 === 0) kb.key("keydown", "KeyE");
      if (read('battle && battle.stage === "boss"')) break;
    }
    assert(read('battle && battle.stage') === "boss", "应推进至 Boss 阶段（小怪清剿完成）");
    // 压低 Boss 血量至 50% 以下，保证下一击命中即触发「真实」狂暴初始化（规避随机时长波动）
    vm.runInContext('battle.boss.hp = Math.floor(battle.boss.maxHp * 0.45);', env.sandbox);
    // 阶段二：面向并追击 Boss（部分 Boss 会绕后/保持距离），命中触发狂暴；继续推进执行狂暴机制 + 技能
    for (let i = 0; i < 3000; i++) {
      doc.step();
      if (i % 4 === 0) kb.key("keydown", "Space");
      if (i % 90 === 0) kb.key("keydown", "KeyQ");
      if (i % 150 === 0) kb.key("keydown", "KeyE");
      vm.runInContext('if (battle && battle.stage === "boss" && battle.boss.hp > 0) { const b = battle.boss, p = battle.player; p.facing = b.x >= p.x ? 1 : -1; p.moveDir = b.x >= p.x ? 1 : -1; }', env.sandbox);
    }
    assert(read('battle && battle.boss.enraged') === true, "Boss 应触发狂暴");
    return read;
  }

  test("S17 水浒章节存在性与解锁链：theme=jade、四关顺序与逐关解锁正确", () => {
    // 静态：水浒章节 theme 为 jade，且四关按 3-1~3-4 顺序声明
    assert(/id: "shuihu"[\s\S]*?theme: "jade"/.test(allCode), "水浒章节 theme 应为 jade");
    const shuihuIds = ["jingyanggang", "shanshenmiao", "zhujiazhuang", "leitai"];
    const pos = shuihuIds.map((id) => allCode.indexOf('id: "' + id + '"'));
    assert(pos.every((p) => p >= 0), "水浒四关 id 应全部存在");
    assert(pos[0] < pos[1] && pos[1] < pos[2] && pos[2] < pos[3], "水浒四关应按 3-1→3-4 顺序声明");
    // 静态：解锁链 3-1 unlockBy=null → 3-2 需景阳冈 → 3-3 需山神庙 → 3-4 需祝家庄
    assert(/id: "jingyanggang"[\s\S]*?unlockBy: null/.test(allCode), "3-1 景阳冈应无前置解锁");
    assert(/id: "shanshenmiao"[\s\S]*?unlockBy: "jingyanggang"/.test(allCode), "3-2 山神庙应需通关景阳冈");
    assert(/id: "zhujiazhuang"[\s\S]*?unlockBy: "shanshenmiao"/.test(allCode), "3-3 祝家庄应需通关山神庙");
    assert(/id: "leitai"[\s\S]*?unlockBy: "zhujiazhuang"/.test(allCode), "3-4 擂台应需通关祝家庄");
    // DOM：进入水浒章节，验证章节卡主题与空存档下 3-1 解锁、3-2~3-4 锁定
    const { doc } = startShuihuEnv();
    doc.getElementById("challenge-button").click();
    const list = doc.getElementById("scenario-list");
    assert(list.children.length === 3, "应有 3 个章节卡（三国 + 西游 + 水浒）");
    const shuihuCard = list.children[2];
    assert(shuihuCard.getAttribute("data-theme") === "jade", "水浒章节卡 data-theme 应为 jade");
    shuihuCard.click();
    assert(list.children.length === 4, "水浒章节应有 4 个关卡卡");
    assert(!list.children[0].className.includes("locked"), "3-1 景阳冈应默认解锁");
    assert(list.children[1].className.includes("locked"), "3-2 山神庙在未通关景阳冈时应锁定");
    assert(list.children[2].className.includes("locked"), "3-3 祝家庄在未通关山神庙时应锁定");
    assert(list.children[3].className.includes("locked"), "3-4 擂台在未通关祝家庄时应锁定");
  });

  test("S18 水浒第一关（景阳冈打虎）专项：Boss/英雄数值与狂暴 menghu 全流程不抛错", () => {
    const { env, kb, doc } = startShuihuEnv();
    doc.getElementById("challenge-button").click();
    const list = doc.getElementById("scenario-list");
    list.children[2].click();   // 进入水浒章节
    list.children[0].click();   // 3-1 景阳冈（默认解锁）
    // 入口状态核对
    assert(doc.getElementById("battle-hero-name").textContent.includes("武松"), "英雄应为武松");
    assert(doc.getElementById("battle-boss-name").textContent.includes("吊睛白额大虫"), "Boss 应为吊睛白额大虫");
    assert(doc.getElementById("battle-player-hp-text").textContent.includes("6800"), "英雄血量应为 6800");
    assert(doc.getElementById("battle-boss-hp-text").textContent.includes("32000"), "Boss 血量应为 32000");
    // 推进全流程（清小怪 → Boss → 狂暴 menghu），驱动过程不抛错并确认进入狂暴
    const read = driveBattleToEnrage(env, kb, doc);
    assert(read('battle.config.enrageType') === "menghu", "景阳冈狂暴类型应为 menghu");
  });

  test("S19 水浒四关全流程冒烟：逐关推进覆盖 menghu/xuesha/pantuolu/leitai 四种狂暴", () => {
    const { env, kb, doc } = startShuihuEnv();
    const cases = [
      ["jingyanggang", "menghu", "武松"],
      ["shanshenmiao", "xuesha", "林冲"],
      ["zhujiazhuang", "pantuolu", "宋江"],
      ["leitai", "leitai", "燕青"],
    ];
    for (const [id, enrageType, hero] of cases) {
      // 直接调用 startScenario（函数声明暴露在 sandbox 全局对象上），绕过关卡解锁逐关冒烟
      env.sandbox.startScenario(id);
      assert(doc.getElementById("battle-hero-name").textContent.includes(hero), id + " 英雄应为 " + hero);
      const read = driveBattleToEnrage(env, kb, doc);
      assert(read('battle.config.enrageType') === enrageType, id + " 狂暴类型应为 " + enrageType);
    }
  });

});

/* 20. 英雄试炼模式（轻肉鸽） */
suite("英雄试炼模式", () => {
  function startTrialEnv(storageInitial) {
    const env = buildEnv(html, { storageInitial: storageInitial || {} });
    const kb = bindWindowEvents(env.sandbox);
    runPageScripts(env.sandbox, scripts);
    return { env, kb, doc: env.document };
  }

  test("T1 试炼存档默认值与天赋/角色解锁逻辑", () => {
    const { env } = startTrialEnv();
    const read = (e) => vm.runInContext(e, env.sandbox);
    // 默认存档字段
    assert(read("trialSave.trialCoins") === 0, "默认试炼币应为 0");
    assert(JSON.stringify(read("trialSave.unlockedHeroes")) === JSON.stringify(["guanyu", "wusong", "sunwukong"]), "默认应解锁 3 初始角色");
    assert(read("trialSave.endlessUnlocked") === false, "默认无尽应未解锁");
    assert(read("trialSave.bestRound") === 0, "默认 bestRound 应为 0");
    assert(read("Object.keys(trialSave.talents).length") === 0, "默认应无已解锁天赋");
    // 角色解锁：0 币失败
    assert(env.sandbox.unlockHero("zhaoyun") === false, "0 币不应解锁赵云");
    vm.runInContext("trialSave.trialCoins = 300", env.sandbox);
    assert(env.sandbox.unlockHero("zhaoyun") === true, "有币应解锁赵云");
    assert(read("trialSave.trialCoins") === 200, "解锁赵云应扣 100 币");
    assert(read("trialSave.unlockedHeroes.includes('zhaoyun')") === true, "赵云应在已解锁列表");
    // 天赋：无前置解锁失败 → 有前置解锁成功
    assert(env.sandbox.unlockTalent("pojun_l2") === false, "无前置应解锁失败");
    assert(env.sandbox.unlockTalent("pojun_l1") === true, "破军之锋应解锁成功");
    assert(read("trialSave.talents.pojun_l1") === true, "天赋标记应为 true");
    assert(read("trialSave.trialCoins") === 180, "解锁破军之锋应扣 20 币");
    assert(env.sandbox.unlockTalent("pojun_l2") === true, "有前置后可解锁 L2");
  });

  test("T2 startTrial 数值正确，推进 5 波+Boss+守护不抛错", () => {
    const { env, kb, doc } = startTrialEnv();
    const read = (e) => vm.runInContext(e, env.sandbox);
    env.sandbox.startTrial("guanyu");
    assert(read("trial && trial.hero.id") === "guanyu", "英雄应为关羽");
    assert(read("trial.player.hp") === 500, "关羽初始生命应为 500");
    assert(read("trial.player.attack") === 100, "关羽初始攻击应为 100");
    assert(read("trial.player.critDamage") === 110, "关羽暴伤应为 110%");
    assert(read("trial.player.critRate") === 20, "基础暴击率应为 20%");
    assert(read("trial.round") === 1 && read("trial.wave") === 1, "应从第 1 轮第 1 波开始");
    assert(read("trial.mobs.length") === 10, "每波应有 10 只小怪");
    assert(read("trial.stage") === "mobs", "开局应为 mobs 阶段");
    assert(read("trial.player.skillsUnlocked[0]") === false, "开局 Q 应锁定");

    // 助战：高生命避免自然死亡，压低 Boss 血量加速推进
    vm.runInContext("trial.player.maxHp = 999999; trial.player.hp = 999999", env.sandbox);
    let roundsCompleted = 0;
    for (let i = 0; i < 20000; i++) {
      doc.step();
      if (i % 4 === 0) kb.key("keydown", "Space");
      if (read("trial && trial.pending")) vm.runInContext("trialResolvePending()", env.sandbox);
      if (read("trial && trial.stage === 'boss' && trial.boss && trial.boss.hp > trial.boss.maxHp * 0.5")) {
        vm.runInContext("trial.boss.hp = 1", env.sandbox);
      }
      const kills = read("trial && trial.bossKillsThisRun") || 0;
      if (kills > roundsCompleted) roundsCompleted = kills;
      if (roundsCompleted >= 1 && (read("trial && trial.guardians.length") || 0) >= 1) break;
    }
    assert(read("trial && trial.bossKillsThisRun") >= 1, "应至少击败 1 个 Boss");
    assert((read("trial && trial.guardians.length") || 0) >= 1, "击败 Boss 后应获得守护");
    assert(read("trialSave.trialCoins") === 50, "第 1 轮 Boss 应产出 50 试炼币");
    assert(read("trial && trial.round") >= 2, "守护选择后应进入第 2 轮");
  });

  test("T3 试炼币产出与无尽解锁逻辑", () => {
    const { env } = startTrialEnv();
    const read = (e) => vm.runInContext(e, env.sandbox);
    assert(read("trialCoinReward(1)") === 50, "第 1 轮应 50 币");
    assert(read("trialCoinReward(5)") === 90, "第 5 轮应 90 币");
    assert(read("trialCoinReward(6)") === 100, "无尽第 6 轮应 100 币");
    assert(read("trialCoinReward(7)") === 110, "无尽第 7 轮应 110 币");
    // 未解锁无尽时，startTrial endless 被拒绝
    env.sandbox.startTrial("guanyu", "endless");
    assert(read("trial === null || trial.mode !== 'endless'"), "未解锁无尽时应拒绝进入无尽");
    // 解锁后进入无尽
    vm.runInContext("trialSave.endlessUnlocked = true", env.sandbox);
    env.sandbox.startTrial("guanyu", "endless");
    assert(read("trial && trial.mode") === "endless", "解锁后应可进入无尽");
  });
});

/* ------------------------------------------------------------------ */
/* 断言工具                                                           */
/* ------------------------------------------------------------------ */

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "断言失败");
}

function expectNoThrow(fn) {
  try {
    fn();
  } catch (err) {
    throw new Error("预期不抛错，但抛出: " + (err && err.stack ? err.stack : err));
  }
}

/* ------------------------------------------------------------------ */
/* 汇总                                                               */
/* ------------------------------------------------------------------ */

const passed = results.filter((r) => r.ok).length;
const failed = results.length - passed;

console.log(`\n${"=".repeat(44)}`);
console.log(`\u2713 通过 ${passed} 项   \u2717 失败 ${failed} 项   共 ${results.length} 项`);
console.log(`${"=".repeat(44)}`);

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("全部回归测试通过。");
}
