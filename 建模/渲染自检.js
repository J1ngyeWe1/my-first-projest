#!/usr/bin/env node
/**
 * 角色图鉴 · 渲染自检脚本（零依赖）
 *
 * 验证「建模/角色图鉴.html」能正确渲染所有角色。
 * 原理：把游戏真实代码（battle.js + draw.js）与渲染逻辑拼接为一个 script，
 *       在极简 Canvas 桩环境里逐个调用每个角色的绘制函数，字段缺失即抛错。
 *
 * 运行：node 建模/渲染自检.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

const battleCode = fs.readFileSync(path.join(ROOT, "js", "battle.js"), "utf8");
const drawCode = fs.readFileSync(path.join(ROOT, "js", "draw.js"), "utf8");

// 渲染逻辑（拼接进同一个 script，保证 const/function 词法作用域共享）
const renderLogic = `
;(function () {
  // —— 极简 Canvas 2D 桩 ——
  function makeCtx() {
    var noop = function () {};
    var gradient = { addColorStop: noop };
    return {
      globalAlpha: 1, fillStyle: "", strokeStyle: "", lineWidth: 1,
      lineJoin: "round", lineCap: "round", font: "", textAlign: "left",
      shadowColor: "", shadowBlur: 0,
      fillRect: noop, strokeRect: noop, clearRect: noop,
      beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
      arc: noop, ellipse: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
      fill: noop, stroke: noop, save: noop, restore: noop,
      translate: noop, rotate: noop, scale: noop, setLineDash: noop,
      createLinearGradient: function(){ return gradient; },
      createRadialGradient: function(){ return gradient; },
      fillText: noop, roundRect: noop, rect: noop, arcTo: noop,
    };
  }

  // 全局桩：draw.js 通过闭包访问 battleContext / battleCanvas / battle
  window.battleCanvas = { width: 960, height: 440 };
  window.battleContext = makeCtx();

  function makeBattle(scenarioId) {
    var cfg = null;
    for (var i = 0; i < SCENARIOS.length; i++) if (SCENARIOS[i].id === scenarioId) cfg = SCENARIOS[i];
    cfg = cfg || {};
    return {
      scenarioId: scenarioId, config: cfg, elapsed: 0.5, stage: "boss",
      player: { x: 480, y: 350, facing: 1, moveDir: 0, attacking: 0, attackCooldown: 0,
        jumping: false, clones: [], level: 1, hp: cfg.heroHp || 4000,
        maxHp: cfg.heroHp || 4000, atkBuff: 0, invincible: 0, skillCd: [0, 0] },
      mobs: [], cavalry: [], allies: [], particles: [], floaters: [],
      boss: { x: 640, y: 350, facing: -1, hp: 1, maxHp: 1, attacking: 0, enraged: false,
        shockwaves: [], chitu: [], rings: [], wheels: [], rockets: [],
        baiTransforms: 0, baiFake: null, niuCharging: 0, niuChargeDir: 1,
        dapengDiving: 0, cavalryTimer: 0, cavalryWaves: 0 },
    };
  }

  var results = { pass: 0, fail: 0 };
  function tryRender(label, fn) {
    try { window.battleContext = makeCtx(); fn(); results.pass++; console.log("  ✓ " + label); }
    catch (e) { results.fail++; console.error("  ✗ " + label + "  报错: " + e.message); }
  }

  // 英雄
  console.log("英雄：");
  var heroes = [
    ["关羽", "wusheng", function(p){ drawGuanyu(p); }],
    ["赵云", "changban", function(p){ drawZhaoyun(p); }],
    ["刘备", "hulaoguan", function(p){ drawLiubei(p); }],
    ["周瑜", "chibi", function(p){ drawZhouyu(p); }],
    ["孙悟空", "danao", function(p){ drawSunwukong(p); }],
  ];
  for (var h = 0; h < heroes.length; h++) {
    var hh = heroes[h]; battle = makeBattle(hh[1]);
    tryRender(hh[0], function(){ hh[2](battle.player); });
  }

  // Boss
  console.log("BOSS：");
  var bosses = [
    ["华雄", "wusheng", function(b){ drawHuaxiong(b); }],
    ["张郃", "changban", function(b){ drawZhanghe(b); }],
    ["吕布", "hulaoguan", function(b){ drawLvbu(b); }],
    ["曹操", "chibi", function(b){ drawCaoCao(b); }],
    ["哪吒", "danao", function(b){ drawNezha(b); }],
    ["白骨精", "baigujing", function(b){ drawBaigujing(b); }],
    ["牛魔王", "huoyanshan", function(b){ drawNiuMowang(b); }],
    ["大鹏金翅雕", "shituoling", function(b){ drawDapeng(b); }],
  ];
  for (var b2 = 0; b2 < bosses.length; b2++) {
    var bb = bosses[b2]; battle = makeBattle(bb[1]);
    battle.boss.hp = 1; battle.boss.maxHp = 1;
    tryRender(bb[0], function(){ bb[2](battle.boss); });
  }

  // 小怪
  console.log("小怪：");
  var mobs = [
    ["小怪·长枪(汜水关)", "wusheng", "gun"],
    ["小怪·长枪(长坂坡)", "changban", "gun"],
    ["小怪·戟(虎牢关)", "hulaoguan", "ji"],
    ["小怪·刀盾(赤壁)", "chibi", "shield"],
    ["小怪·长枪(天宫)", "danao", "gun"],
    ["小怪·骨棒(白骨岭)", "baigujing", "club"],
    ["小怪·钢叉(火焰山)", "huoyanshan", "trident"],
    ["小怪·狼牙棒(狮驼岭)", "shituoling", "mace"],
  ];
  for (var m = 0; m < mobs.length; m++) {
    var mm = mobs[m]; battle = makeBattle(mm[1]);
    var mob = { x: 480, y: 350, facing: -1, hp: 30, maxHp: 30, attacking: 0,
      walk: 0, weaponType: mm[2], hitCooldown: 0, stun: 0, chain: false, slowTimer: 0, slowFactor: 1 };
    tryRender(mm[0], function(){ drawMob(mob); });
  }

  // 其他单位
  console.log("其他单位：");
  var others = [
    ["张飞(AI队友)", function(a){ drawZhangfei(a); }],
    ["骑兵", function(c){ drawCavalry(c); }],
    ["赤兔马", function(c){ drawChitu(c); }],
  ];
  for (var o = 0; o < others.length; o++) {
    var oo = others[o]; battle = makeBattle("hulaoguan");
    var arg = { x: 480, y: 350, facing: -1, hp: 1, maxHp: 1, attacking: 0, walk: 0, name: "张飞" };
    tryRender(oo[0], function(){ oo[1](arg); });
  }

  console.log("");
  console.log("========================================");
  console.log("✓ 通过 " + results.pass + " 项   ✗ 失败 " + results.fail + " 项   共 " + (results.pass + results.fail) + " 项");
  if (results.fail > 0) { throw new Error("存在渲染失败"); }
  console.log("全部角色渲染自检通过。");
})();
`;

const fullCode = battleCode + "\n" + drawCode + "\n" + renderLogic;

// 沙箱：仅提供极简 document/localStorage（battle.js 顶层几乎不执行 DOM 操作）
const fakeEl = function () { return { style: {}, children: [], hidden: false, classList: { add(){}, remove(){}, toggle(){} }, appendChild(){}, append(){}, addEventListener(){}, setAttribute(){} }; };
const sandbox = {
  console,
  document: { getElementById: fakeEl, createElement: fakeEl, createTextNode: fakeEl, querySelector: () => null, querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;

try {
  vm.createContext(sandbox);
  vm.runInContext(fullCode, sandbox, { filename: "chars-render.js" });
} catch (e) {
  console.error("✗ 脚本执行异常:", e.message);
  process.exit(1);
}
