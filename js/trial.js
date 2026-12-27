// =====================================================================
//  《英雄试炼》轻肉鸽模式 · 独立模块（trial.js）
//  与副本（battle.js）、跑酷（runner.js）完全解耦：
//   - 独立存档键 qunying-trial-save-v1
//   - 独立数值体系（几百量级；暴伤为百分比倍率口径）
//   - 独立 requestAnimationFrame 循环
//  复用：draw.js 的英雄/Boss/背景绘制函数、attackPhases 三段攻击手感、
//        HERO_SKILLS 技能定义（名称/描述/冷却）、audio.js 的 SFX、
//        battle.js 的物理常量（BATTLE_GROUND/MOVE_SPEED/GRAVITY 等）。
//  说明：绘制函数依赖全局 battleCanvas/battleContext/battle；本模块在
//        绘制时临时将这三个全局绑定指向试炼画布与试炼状态，绘制后还原，
//        不影响副本模式。
// =====================================================================

"use strict";

// ---------------------------------------------------------------------
// 常量与数据
// ---------------------------------------------------------------------
const TRIAL_STORAGE_KEY = "qunying-trial-save-v1";
const TRIAL_W = 960;
const TRIAL_H = 440;
const TRIAL_CRIT_BASE = 20;                 // 全英雄固定基础暴击率 20%
const TRIAL_ATTACK_COOLDOWN = 0.35;         // 普攻间隔
const TRIAL_ATTACK_DUR = 0.18;              // 挥刀动画时长
const TRIAL_MOB_COUNT_PER_WAVE = 10;        // 每波小怪数量

// 角色（3 初始 + 6 解锁；暴伤为百分比倍率）
const TRIAL_HEROES = {
  guanyu:    { id: "guanyu",    name: "关羽",   hp: 500, attack: 100, critDamage: 110, cost: 0,   draw: "guanyu" },
  wusong:    { id: "wusong",    name: "武松",   hp: 450, attack: 110, critDamage: 100, cost: 0,   draw: "wusong" },
  sunwukong: { id: "sunwukong", name: "孙悟空", hp: 550, attack: 100, critDamage: 100, cost: 0,   draw: "sunwukong" },
  zhaoyun:   { id: "zhaoyun",   name: "赵云",   hp: 480, attack: 105, critDamage: 105, cost: 100, draw: "zhaoyun" },
  liubei:    { id: "liubei",    name: "刘备",   hp: 520, attack: 95,  critDamage: 102, cost: 150, draw: "liubei" },
  zhouyu:    { id: "zhouyu",    name: "周瑜",   hp: 460, attack: 98,  critDamage: 115, cost: 200, draw: "zhouyu" },
  linchong:  { id: "linchong",  name: "林冲",   hp: 470, attack: 108, critDamage: 102, cost: 200, draw: "linchong" },
  songjiang: { id: "songjiang", name: "宋江",   hp: 540, attack: 90,  critDamage: 100, cost: 250, draw: "songjiang" },
  yanqing:   { id: "yanqing",   name: "燕青",   hp: 455, attack: 104, critDamage: 110, cost: 250, draw: "yanqing" },
};

// 天赋树：5 层 × 4 流派 = 20 个
const TRIAL_TALENTS = [
  // 攻击流·破军
  { id: "pojun_l1", school: "pojun", level: 1, name: "破军之锋", cost: 20,  desc: "攻击力 +10", effect: { attack: 10 } },
  { id: "pojun_l2", school: "pojun", level: 2, name: "摧坚",     cost: 50,  desc: "攻击力 +15", effect: { attack: 15 } },
  { id: "pojun_l3", school: "pojun", level: 3, name: "势如破竹", cost: 100, desc: "攻击力 +20", effect: { attack: 20 } },
  { id: "pojun_l4", school: "pojun", level: 4, name: "万人敌",   cost: 180, desc: "攻击力 +30", effect: { attack: 30 } },
  { id: "pojun_l5", school: "pojun", level: 5, name: "破军诀",   cost: 300, desc: "攻击力 +40；对 Boss 伤害 +15%", effect: { attack: 40, bossDamageBonus: 0.15 } },
  // 暴击流·无双
  { id: "wushuang_l1", school: "wushuang", level: 1, name: "会心",   cost: 20,  desc: "暴伤倍率 +10%", effect: { critDamage: 10 } },
  { id: "wushuang_l2", school: "wushuang", level: 2, name: "鹰眼",   cost: 50,  desc: "暴击率 +5%", effect: { critRate: 5 } },
  { id: "wushuang_l3", school: "wushuang", level: 3, name: "破绽",   cost: 100, desc: "暴伤倍率 +60%", effect: { critDamage: 60 } },
  { id: "wushuang_l4", school: "wushuang", level: 4, name: "夺命",   cost: 180, desc: "暴击率 +10%", effect: { critRate: 10 } },
  { id: "wushuang_l5", school: "wushuang", level: 5, name: "无双诀", cost: 300, desc: "暴伤倍率 +130%；暴击眩晕 0.5s", effect: { critDamage: 130, stunOnCrit: true } },
  // 生命流·磐石
  { id: "panshi_l1", school: "panshi", level: 1, name: "坚壁",     cost: 20,  desc: "生命上限 +100", effect: { hp: 100 } },
  { id: "panshi_l2", school: "panshi", level: 2, name: "气血",     cost: 50,  desc: "生命上限 +150", effect: { hp: 150 } },
  { id: "panshi_l3", school: "panshi", level: 3, name: "金汤",     cost: 100, desc: "生命上限 +200；受伤 -5%", effect: { hp: 200, damageReduction: 0.05 } },
  { id: "panshi_l4", school: "panshi", level: 4, name: "不坏",     cost: 180, desc: "生命上限 +300", effect: { hp: 300 } },
  { id: "panshi_l5", school: "panshi", level: 5, name: "金刚不坏", cost: 300, desc: "生命上限 +400；每轮护盾 15% 最大生命", effect: { hp: 400, shieldOnRound: true } },
  // 技能流·神机
  { id: "shenji_l1", school: "shenji", level: 1, name: "机变",     cost: 20,  desc: "技能伤害 +10%", effect: { skillDamage: 10 } },
  { id: "shenji_l2", school: "shenji", level: 2, name: "聚气",     cost: 50,  desc: "Q/E 冷却 -10%", effect: { cdReduction: 10 } },
  { id: "shenji_l3", school: "shenji", level: 3, name: "神机",     cost: 100, desc: "技能伤害 +20%", effect: { skillDamage: 20 } },
  { id: "shenji_l4", school: "shenji", level: 4, name: "行云流水", cost: 180, desc: "Q/E 冷却 -15%", effect: { cdReduction: 15 } },
  { id: "shenji_l5", school: "shenji", level: 5, name: "天人合一", cost: 300, desc: "技能伤害 +30%；技能命中后该技能 -1s", effect: { skillDamage: 30, skillHitCd: true } },
];

// 小强化池（18 项，权重总和 292）
const TRIAL_BUFFS = [
  { id: "atk_s",       name: "攻击力提升", tier: "小", desc: "攻击 +8",            weight: 30, apply: (p) => { p.attack += 8; } },
  { id: "atk_m",       name: "攻击力提升", tier: "中", desc: "攻击 +15",           weight: 20, apply: (p) => { p.attack += 15; } },
  { id: "atk_l",       name: "攻击力提升", tier: "大", desc: "攻击 +30",           weight: 10, apply: (p) => { p.attack += 30; } },
  { id: "critdmg_s",   name: "暴伤提升",   tier: "小", desc: "暴伤倍率 +20%",      weight: 28, apply: (p) => { p.critDamage += 20; } },
  { id: "critdmg_m",   name: "暴伤提升",   tier: "中", desc: "暴伤倍率 +40%",      weight: 18, apply: (p) => { p.critDamage += 40; } },
  { id: "critdmg_l",   name: "暴伤提升",   tier: "大", desc: "暴伤倍率 +80%",      weight: 9,  apply: (p) => { p.critDamage += 80; } },
  { id: "hp_s",        name: "生命提升",   tier: "小", desc: "生命上限 +40",       weight: 30, apply: (p) => { p.maxHp += 40; p.hp += 40; } },
  { id: "hp_m",        name: "生命提升",   tier: "中", desc: "生命上限 +80",       weight: 20, apply: (p) => { p.maxHp += 80; p.hp += 80; } },
  { id: "hp_l",        name: "生命提升",   tier: "大", desc: "生命上限 +160",      weight: 10, apply: (p) => { p.maxHp += 160; p.hp += 160; } },
  { id: "shield",      name: "护盾",       tier: "单档", desc: "获得 200 点护盾",  weight: 15, apply: (p) => { p.shield = Math.max(p.shield, 200); } },
  { id: "cdr",         name: "减技能CD",   tier: "单档", desc: "Q/E 冷却 -15%",    weight: 15, apply: (p) => { p.cdReduction = Math.min(40, (p.cdReduction || 0) + 15); } },
  { id: "skilldmg",    name: "提高技能伤害", tier: "单档", desc: "技能伤害 +15%",  weight: 15, apply: (p) => { p.skillDamage += 15; } },
  { id: "heal",        name: "恢复生命",   tier: "单档", desc: "恢复 40% 最大生命", weight: 18, apply: (p) => { p.hp = Math.min(p.maxHp, p.hp + Math.floor(p.maxHp * 0.4)); } },
  { id: "movespeed",   name: "移速提升",   tier: "单档", desc: "移动速度 +15%",    weight: 12, apply: (p) => { p.moveSpeedMult += 0.15; } },
  { id: "atkspeed",    name: "攻速提升",   tier: "单档", desc: "攻击冷却 -12%",    weight: 12, apply: (p) => { p.attackSpeedPct = Math.min(50, (p.attackSpeedPct || 0) + 12); } },
  { id: "critrate",    name: "暴击率提升", tier: "单档", desc: "暴击率 +5%",       weight: 12, apply: (p) => { p.critRate += 5; } },
  { id: "lifesteal",   name: "吸血",       tier: "单档", desc: "命中回复 8% 伤害生命", weight: 10, apply: (p) => { p.lifesteal += 0.08; } },
  { id: "thorns",      name: "反伤",       tier: "单档", desc: "近身受击反弹 15 伤害", weight: 8, apply: (p) => { p.thorns += 15; } },
];

// 大强化·守护（5 个；最终效果 = 基础值 × (1 + 0.5 × (等级-1))）
const TRIAL_GUARDIANS = [
  { id: "lei",  name: "雷之守护", icon: "⚡", interval: 5, desc: "每 5s 三道雷电，各 120 伤害",  base: { dmg: 120, range: 180, count: 3 } },
  { id: "huo",  name: "火之守护", icon: "🔥", interval: 8, desc: "火盾 2s 免伤 + 灼烧 30/秒",      base: { burn: 30, radius: 120, shield: 2, burnDur: 3 } },
  { id: "feng", name: "风之守护", icon: "🌀", interval: 5, desc: "风阵击退 + 60 伤害",             base: { dmg: 60, knockback: 380, range: 200 } },
  { id: "mu",   name: "木之守护", icon: "🌿", interval: 8, desc: "扦插定身 + 80 伤害",             base: { dmg: 80, range: 150, root: 3, rootBoss: 1.5 } },
  { id: "tu",   name: "土之守护", icon: "🏜", interval: 5, desc: "沙尘暴减速 60% + 30 伤害",       base: { dmg: 30, range: 280, slow: 0.6, slowDur: 2 } },
];

// 守护 id（拼音缩写）→ 绘制分发 key（英文），供 draw.js drawTrialGuard 路由使用
const GUARD_TYPE_MAP = { lei: "thunder", huo: "fire", feng: "wind", mu: "wood", tu: "earth" };

// Boss 池（12 个；同一局不重复，跨局可重复）
const TRIAL_BOSSES = [
  { id: "huaxiong",   name: "华雄",         enrageType: "fury",     scenario: "wusheng",     draw: "huaxiong" },
  { id: "zhanghe",    name: "张郃",         enrageType: "cavalry",  scenario: "changban",    draw: "zhanghe" },
  { id: "lvbu",       name: "吕布",         enrageType: "lvbu",     scenario: "hulaoguan",   draw: "lvbu" },
  { id: "caocao",     name: "曹操",         enrageType: "caochuan", scenario: "chibi",       draw: "caocao" },
  { id: "nezha",      name: "哪吒",         enrageType: "nezha",    scenario: "danao",       draw: "nezha" },
  { id: "baigujing",  name: "白骨精",       enrageType: "baigujing", scenario: "baigujing", draw: "baigujing" },
  { id: "niuwang",    name: "牛魔王",       enrageType: "niuwang",  scenario: "huoyanshan",  draw: "niuwang" },
  { id: "dapeng",     name: "大鹏金翅雕",   enrageType: "dapeng",   scenario: "shituoling",  draw: "dapeng" },
  { id: "laohu",      name: "吊睛白额大虫", enrageType: "menghu",   scenario: "jingyanggang", draw: "laohu" },
  { id: "luqian",     name: "陆谦",         enrageType: "xuesha",   scenario: "shanshenmiao", draw: "luqian" },
  { id: "luanyuting", name: "栾廷玉",       enrageType: "pantuolu", scenario: "zhujiazhuang", draw: "luanyuting" },
  { id: "renyuan",    name: "擎天柱任原",   enrageType: "leitai",   scenario: "leitai",      draw: "renyuan" },
];

// Boss 统一模板（按轮次递增）
const TRIAL_BOSS_TEMPLATE = [
  { hp: 3000,  attack: 25, cooldown: 1.0,  speed: 70 },
  { hp: 5200,  attack: 36, cooldown: 0.92, speed: 78 },
  { hp: 8400,  attack: 50, cooldown: 0.85, speed: 86 },
  { hp: 12400, attack: 66, cooldown: 0.78, speed: 94 },
  { hp: 17200, attack: 84, cooldown: 0.72, speed: 102 },
];

// 小怪强度梯度
const TRIAL_ROUND_MULT = [1.0, 1.6, 2.4, 3.4, 4.6];
const TRIAL_MOB_WAVE_HP = [60, 70, 80, 90, 100];
const TRIAL_MOB_WAVE_ATK = [8, 9, 10, 11, 12];
const TRIAL_MOB_SPEED = [80, 90, 100, 110, 120];

// 狂暴附加伤害缩放（第 1~5 轮）
const TRIAL_ENRAGE_SCALE = [1.0, 1.5, 2.0, 2.7, 3.5];

// ---------------------------------------------------------------------
// 存档
// ---------------------------------------------------------------------
function trialFreshSave() {
  return {
    trialCoins: 0,
    talents: {},
    unlockedHeroes: ["guanyu", "wusong", "sunwukong"],
    bestRound: 0,
    endlessUnlocked: false,
    endlessBest: 0,
    stats: { totalRuns: 0, bossKills: 0 },
  };
}

function loadTrialSave() {
  try {
    const raw = localStorage.getItem(TRIAL_STORAGE_KEY);
    if (!raw) return trialFreshSave();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return trialFreshSave();
    const def = trialFreshSave();
    return {
      trialCoins: Number.isFinite(parsed.trialCoins) ? Math.max(0, Math.floor(parsed.trialCoins)) : 0,
      talents: parsed.talents && typeof parsed.talents === "object" ? parsed.talents : {},
      unlockedHeroes: Array.isArray(parsed.unlockedHeroes)
        ? [...new Set(["guanyu", "wusong", "sunwukong", ...parsed.unlockedHeroes])]
        : def.unlockedHeroes,
      bestRound: Number.isFinite(parsed.bestRound) ? Math.max(0, Math.floor(parsed.bestRound)) : 0,
      endlessUnlocked: !!parsed.endlessUnlocked,
      endlessBest: Number.isFinite(parsed.endlessBest) ? Math.max(0, Math.floor(parsed.endlessBest)) : 0,
      stats: {
        totalRuns: Number.isFinite(parsed.stats?.totalRuns) ? Math.max(0, Math.floor(parsed.stats.totalRuns)) : 0,
        bossKills: Number.isFinite(parsed.stats?.bossKills) ? Math.max(0, Math.floor(parsed.stats.bossKills)) : 0,
      },
    };
  } catch {
    return trialFreshSave();
  }
}

function persistTrial() {
  try {
    localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(trialSave));
  } catch {
    showToast("浏览器未允许本地存储，试炼进度仅在当前页面保留。");
  }
}

// ---------------------------------------------------------------------
// 天赋 / 角色解锁
// ---------------------------------------------------------------------
function getTalent(id) { return TRIAL_TALENTS.find(t => t.id === id); }

function trialTalentBonuses() {
  const b = { attack: 0, critDamage: 0, critRate: 0, hp: 0, damageReduction: 0, bossDamageBonus: 0, skillDamage: 0, cdReduction: 0, shieldOnRound: false, stunOnCrit: false, skillHitCd: false };
  for (const id of Object.keys(trialSave.talents || {})) {
    const t = getTalent(id);
    if (!t || !trialSave.talents[id]) continue;
    const e = t.effect || {};
    b.attack += e.attack || 0;
    b.critDamage += e.critDamage || 0;
    b.critRate += e.critRate || 0;
    b.hp += e.hp || 0;
    b.damageReduction += e.damageReduction || 0;
    b.bossDamageBonus += e.bossDamageBonus || 0;
    b.skillDamage += e.skillDamage || 0;
    b.cdReduction += e.cdReduction || 0;
    if (e.shieldOnRound) b.shieldOnRound = true;
    if (e.stunOnCrit) b.stunOnCrit = true;
    if (e.skillHitCd) b.skillHitCd = true;
  }
  return b;
}

function trialCanUnlockTalent(id) {
  const t = getTalent(id);
  if (!t) return false;
  if (trialSave.talents[id]) return false;
  if (trialSave.trialCoins < t.cost) return false;
  if (t.level > 1) {
    const prev = t.school + "_l" + (t.level - 1);
    if (!trialSave.talents[prev]) return false;
  }
  return true;
}

function unlockTalent(id) {
  const t = getTalent(id);
  if (!t) return false;
  if (!trialCanUnlockTalent(id)) { showToast("天赋解锁条件未满足。"); return false; }
  trialSave.trialCoins -= t.cost;
  trialSave.talents[id] = true;
  persistTrial();
  showToast(`${t.name} 已解锁。`);
  renderTalentTree();
  renderTrialHub();
  return true;
}

function unlockHero(id) {
  const hero = TRIAL_HEROES[id];
  if (!hero) return false;
  if (trialSave.unlockedHeroes.includes(id)) return true;
  if (trialSave.trialCoins < hero.cost) { showToast("试炼币不够，无法解锁该角色。"); return false; }
  trialSave.trialCoins -= hero.cost;
  trialSave.unlockedHeroes.push(id);
  persistTrial();
  showToast(`${hero.name} 已解锁。`);
  renderTrialHub();
  return true;
}

// ---------------------------------------------------------------------
// 数值工具
// ---------------------------------------------------------------------
function trialShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

function trialRoundMult(round) {
  if (round <= 5) return TRIAL_ROUND_MULT[round - 1];
  let mult = TRIAL_ROUND_MULT[4];
  for (let r = 6; r <= round; r++) mult *= (r < 30 ? 1.25 : 1.10);
  return mult;
}

function trialBossRoundScale(round) {
  if (round <= 5) return 1;
  let s = 1;
  for (let r = 6; r <= round; r++) s *= (r < 30 ? 1.30 : 1.10);
  return s;
}

function trialEnrageScale(round) {
  if (round <= 5) return TRIAL_ENRAGE_SCALE[round - 1];
  let s = TRIAL_ENRAGE_SCALE[4];
  for (let r = 6; r <= round; r++) s *= (r < 30 ? 1.30 : 1.10);
  return s;
}

function trialCoinReward(round) {
  if (round <= 5) return [50, 60, 70, 80, 90][round - 1];
  return 100 + (round - 6) * 10;
}

function trialBossTemplate(round) {
  const t = round <= 5 ? TRIAL_BOSS_TEMPLATE[round - 1] : TRIAL_BOSS_TEMPLATE[4];
  if (round <= 5) return { hp: t.hp, attack: t.attack, cooldown: t.cooldown, speed: t.speed };
  const scale = trialBossRoundScale(round);
  return {
    hp: Math.round(t.hp * scale),
    attack: Math.round(t.attack * scale),
    cooldown: Math.max(0.2, t.cooldown / scale),
    speed: Math.round(t.speed * scale),
  };
}

function trialEffectiveAttack(p) {
  return Math.round(p.attack * (p.atkBuff > 0 ? 1.5 : 1));
}

function trialRollHit(p) {
  const crit = Math.random() < p.critRate / 100;
  const base = trialEffectiveAttack(p);
  const dmg = Math.round(crit ? base * p.critDamage / 100 : base);
  return { dmg, crit };
}

function trialSkillDamage(p, mult) {
  const crit = Math.random() < p.critRate / 100;
  const base = trialEffectiveAttack(p) * mult * (1 + (p.skillDamage || 0) / 100);
  const dmg = Math.round(crit ? base * p.critDamage / 100 : base);
  return { dmg, crit };
}

function gScale(g) { return 1 + 0.5 * (g.level - 1); }

// ---------------------------------------------------------------------
// 全局状态
// ---------------------------------------------------------------------
let trialSave = loadTrialSave();
let trial = null;
let trialAnimation = 0;
let trialLastFrame = 0;
let trialCanvas = null;
let trialContext = null;
let trialEndlessMode = false;

// ---------------------------------------------------------------------
// 实体构造
// ---------------------------------------------------------------------
function makeTrialPlayer(hero) {
  const b = trialTalentBonuses();
  const maxHp = hero.hp + b.hp;
  return {
    x: 160, y: BATTLE_GROUND,
    hp: maxHp, maxHp: maxHp,
    attack: hero.attack + b.attack,
    critRate: TRIAL_CRIT_BASE + b.critRate,
    critDamage: hero.critDamage + b.critDamage,
    skillDamage: b.skillDamage,
    cdReduction: 0,
    talentCdReduction: b.cdReduction,
    bossDamageBonus: b.bossDamageBonus,
    damageReduction: b.damageReduction,
    shieldOnRound: b.shieldOnRound,
    stunOnCrit: b.stunOnCrit,
    skillHitCd: b.skillHitCd,
    facing: 1, moveDir: 0, attackCooldown: 0, attacking: 0, attackDur: TRIAL_ATTACK_DUR,
    vy: 0, jumping: false,
    knockbackVx: 0, knockback: 0,
    skillCd: [0, 0], invincible: 0, atkBuff: 0, clones: [],
    slowTimer: 0, slowFactor: 1,
    shield: 0, lifesteal: 0, thorns: 0,
    moveSpeedMult: 1, attackSpeedPct: 0,
    fireShield: 0,
    skillsUnlocked: [false, false],
    heroId: hero.id,
    draw: hero.draw,
  };
}

function makeTrialMob(round, wave) {
  const mult = trialRoundMult(round);
  const hp = Math.round(TRIAL_MOB_WAVE_HP[wave - 1] * mult);
  const atk = Math.round(TRIAL_MOB_WAVE_ATK[wave - 1] * mult);
  const speed = TRIAL_MOB_SPEED[Math.min(round - 1, 4)];
  return {
    x: 800 + Math.random() * 140, y: BATTLE_GROUND,
    hp, maxHp: hp, attack: atk, speed,
    active: true,
    attackTimer: 0, attackCooldown: 1.4 + Math.random() * 0.4,
    hitCooldown: 0, attacking: 0, windup: 0, stun: 0,
    slowTimer: 0, slowFactor: 1, knockbackVx: 0, knockback: 0, chain: false,
  };
}

function makeTrialBoss(bossDef, round) {
  const t = trialBossTemplate(round);
  return {
    x: 800, y: BATTLE_GROUND,
    hp: t.hp, maxHp: t.hp,
    attackTimer: 0, attackCooldown: t.cooldown, baseCooldown: t.cooldown,
    baseDamage: t.attack, baseSpeed: t.speed,
    hitCooldown: 0, attacking: 0, windup: 0, stun: 0, enraged: false,
    slowTimer: 0, slowFactor: 1,
    enrageType: bossDef.enrageType, enrageScale: 1,
    // 各狂暴机制状态字段（全部预置，供机制与绘制函数读取）
    abilityIdx: 0, abilityTimer: 0, shockwaves: [], chitu: [], lunges: 0, lungeTimer: 0, lungeDir: 1,
    sweepTimer: 0, sweeping: false, lifeSteal: false,
    cavalryTimer: 0, cavalryWaves: 0,
    nezhaAbilityTimer: 0, wheels: [], rings: [],
    caoRocketTimer: 0, caoTargetX: 0, rockets: [], caoChainTimer: 0,
    baiTransforms: 0, baiFake: null,
    niuChargeTimer: 0, niuCharging: 0, niuChargeDir: 1, niuFanTimer: 0,
    dapengDiveTimer: 0, dapengDiving: 0, dapengTargetX: 0, dapengWindTimer: 0, dapengWindActive: 0,
    menghuAbilityIdx: 0, menghuAbilityTimer: 0, menghuCharging: 0, menghuChargeDir: 1, menghuSweeping: false, menghuSweepTimer: 0,
    xueshaFireTimer: 0, fireBelts: [], xueshaSummonTimer: 0, xueshaBackstabTimer: 0, xueshaBackstabbing: 0, xueshaBackstabDir: 1,
    pantuoluWaveTimer: 0, pantuoluWaves: 0, pantuoluFogTimer: 0, pantuoluFogActive: 0, pantuoluLungeTimer: 0, pantuoluLunging: 0, pantuoluLungeDir: 1,
    leitaiThrowTimer: 0, leitaiThrowWindup: 0, leitaiThrowTargetX: 0, leitaiSlamTimer: 0, leitaiSlamming: false, leitaiSlamWindup: 0, leitaiCheerTimer: 0, leitaiCheerActive: 0,
  };
}

function makeTrialClone() {
  const p = trial.player;
  return { x: p.x + p.facing * 40, y: BATTLE_GROUND, hp: 1, active: true, attack: p.attack, facing: p.facing, attackCooldown: 0, attacking: 0, attackDur: TRIAL_ATTACK_DUR, moveDir: 0, timer: 8 };
}

// ---------------------------------------------------------------------
// 伤害 / 击杀 / 飘字 / 粒子
// ---------------------------------------------------------------------
function trialHeal(amount) {
  const p = trial.player;
  if (!p || amount <= 0) return;
  p.hp = Math.min(p.maxHp, p.hp + amount);
}

function trialSpawnFloater(x, y, text, crit, levelUp) {
  if (!trial) return;
  trial.floaters.push({ x, y, text, crit, levelUp, life: 0.9 });
}

function trialSpawnSlash(fromX, toX, crit) {
  if (!trial) return;
  trial.particles.push({ x: fromX, y: trial.player.y - 40, targetX: toX, life: 0.16, crit, kind: "slash" });
}

function trialSpawnHitSpark(x, y) {
  if (!trial) return;
  for (let i = 0; i < 6; i++) trial.particles.push({ x, y: y + (Math.random() - .5) * 20, vx: (Math.random() - .5) * 120, vy: -Math.random() * 120, life: .35, color: "#ffb020", kind: "spark" });
}

// 玩家来源伤害（普攻/技能）：受暴击、Boss 增伤、吸血、暴击眩晕影响
function trialDamageEnemy(obj, dmg, isCrit) {
  const p = trial.player;
  let d = dmg;
  if (obj === trial.boss) d = Math.round(d * (1 + (p.bossDamageBonus || 0)));
  obj.hp -= d;
  obj.hitCooldown = 0.25;
  if (isCrit && p.stunOnCrit) obj.stun = (obj === trial.boss) ? 0.25 : 0.5;
  trialSpawnFloater(obj.x, obj.y - 60, (isCrit ? "暴击 " : "") + "-" + d, isCrit);
  trialSpawnSlash(p.x, obj.x, isCrit);
  if (p.lifesteal > 0) {
    const mult = obj === trial.boss ? p.lifesteal / 2 : p.lifesteal;
    trialHeal(Math.floor(d * mult));
  }
}

// 守护来源伤害（固定值，不吃攻击/暴伤/技能伤害/Boss 增伤/吸血）
function trialGuardianDamage(obj, dmg) {
  obj.hp -= dmg;
  obj.hitCooldown = 0.15;
  trialSpawnFloater(obj.x, obj.y - 60, "-" + dmg, false);
  trialSpawnSlash(trial.player.x, obj.x, false);
}

function trialDamagePlayer(dmg, attacker) {
  const p = trial.player;
  if (p.invincible > 0 || p.fireShield > 0) return;
  let d = dmg;
  if (p.damageReduction) d = Math.round(d * (1 - p.damageReduction));
  if (p.shield > 0) { const a = Math.min(p.shield, d); p.shield -= a; d -= a; }
  p.hp -= d;
  trialSpawnFloater(p.x, p.y - 80, "-" + d, false);
  if (attacker && p.thorns > 0) {
    attacker.hp -= p.thorns;
    trialSpawnFloater(attacker.x, attacker.y - 50, "反伤 -" + p.thorns, false);
  }
  if (p.hp <= 0) trialOnDefeat();
}

function trialKillMob(mob) {
  mob.hp = 0;
  mob.active = false;
}

function trialEnemiesInRange(range, includeBoss) {
  const p = trial.player;
  const list = [];
  if (includeBoss && trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && Math.abs(trial.boss.x - p.x) <= range) list.push({ kind: "boss", obj: trial.boss });
  for (const m of trial.mobs) if (m.active && m.hp > 0 && Math.abs(m.x - p.x) <= range) list.push({ kind: "mob", obj: m });
  return list;
}

// ---------------------------------------------------------------------
// 技能效果（复用 HERO_SKILLS 的名称/冷却，伤害按试炼口径独立计算）
// ---------------------------------------------------------------------
function trialSkillEffect(id) {
  const p = trial.player;
  let hits = 0;
  const hitAll = (range, mult, includeBoss) => {
    const targets = trialEnemiesInRange(range, includeBoss);
    for (const t of targets) {
      const r = trialSkillDamage(p, mult);
      trialDamageEnemy(t.obj, r.dmg, r.crit);
      hits++;
      if (t.kind === "mob" && t.obj.hp <= 0) trialKillMob(t.obj);
    }
    return targets.length;
  };
  const hitNearest = (range, mult, stun) => {
    let best = null, bd = Infinity;
    for (const t of trialEnemiesInRange(range, true)) {
      const d = Math.abs(t.obj.x - p.x);
      if (d < bd) { bd = d; best = t; }
    }
    if (best) {
      const r = trialSkillDamage(p, mult);
      trialDamageEnemy(best.obj, r.dmg, r.crit);
      if (stun > 0) best.obj.stun = best.kind === "boss" ? stun / 2 : stun;
      if (best.kind === "mob" && best.obj.hp <= 0) trialKillMob(best.obj);
      hits++;
    }
  };

  switch (id) {
    case "qinglong": { hitAll(180, 2, true); p.attacking = 0.3; break; }
    case "wusheng": { trialHeal(Math.floor(p.maxHp * 0.3)); trialSpawnFloater(p.x, p.y - 80, "+" + Math.floor(p.maxHp * 0.3), false, true); break; }
    case "qijin": { p.x = Math.max(40, Math.min(TRIAL_W - 40, p.x + p.facing * 150)); hitAll(150, 1.5, true); break; }
    case "longdan": { p.invincible = 3; trialSpawnFloater(p.x, p.y - 80, "龙胆！", false, true); break; }
    case "rende": { trialHeal(Math.floor(p.maxHp * 0.2)); p.atkBuff = 5; trialSpawnFloater(p.x, p.y - 80, "仁德！", false, true); break; }
    case "shuanggujian": { for (let i = 0; i < 3; i++) hitAll(90, 0.7, true); break; }
    case "dongfeng": { hitAll(220, 1.2, true); for (const m of trial.mobs) if (m.active && m.hp > 0) m.slowTimer = Math.max(m.slowTimer, 4); break; }
    case "yushan": { for (const m of trial.mobs) if (m.active && m.hp > 0) { m.slowTimer = 4; m.slowFactor = 0.5; } if (trial.stage === "boss" && trial.boss) { trial.boss.slowTimer = 4; trial.boss.slowFactor = 0.5; } trialSpawnFloater(p.x, p.y - 80, "羽扇纶巾！", false, true); break; }
    case "fenshen": { p.clones = p.clones || []; p.clones.push(makeTrialClone()); trialSpawnFloater(p.x, p.y - 80, "身外身！", false, true); break; }
    case "ruyi": { hitAll(150, 2.5, true); p.attacking = 0.3; break; }
    case "dahuchuan": { hitNearest(130, 2.2, 1.0); break; }
    case "zuida": { trialHeal(Math.floor(p.maxHp * 0.3)); p.atkBuff = 5; trialSpawnFloater(p.x, p.y - 80, "醉打！", false, true); break; }
    case "shemocitu": { p.x = Math.max(40, Math.min(TRIAL_W - 40, p.x + p.facing * 150)); hitAll(150, 1.5, true); break; }
    case "baozitou": { p.invincible = 3; trialSpawnFloater(p.x, p.y - 80, "风雪疾行！", false, true); break; }
    case "huqun": { p.clones = p.clones || []; for (let i = 0; i < 2; i++) p.clones.push(makeTrialClone()); trialSpawnFloater(p.x, p.y - 80, "呼群结义！", false, true); break; }
    case "jishiyu": { trialHeal(Math.floor(p.maxHp * 0.4)); trialSpawnFloater(p.x, p.y - 80, "+" + Math.floor(p.maxHp * 0.4), false, true); break; }
    case "bogexuan": { hitNearest(130, 2.2, 1.5); break; }
    case "langzishenfa": { p.x = Math.max(40, Math.min(TRIAL_W - 40, p.x + p.facing * 200)); p.invincible = 1.5; trialSpawnFloater(p.x, p.y - 80, "浪子身法！", false, true); break; }
    default: break;
  }
  return hits;
}

// ---------------------------------------------------------------------
// 守护触发
// ---------------------------------------------------------------------
function trialGuardianHitAt(lx, radius, dmg) {
  for (const m of trial.mobs) {
    if (m.active && m.hp > 0 && Math.abs(m.x - lx) <= radius) {
      trialGuardianDamage(m, dmg);
      if (m.hp <= 0) trialKillMob(m);
    }
  }
  if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && Math.abs(trial.boss.x - lx) <= radius) {
    trialGuardianDamage(trial.boss, dmg);
  }
}

function triggerGuardian(g) {
  const p = trial.player;
  const s = gScale(g);
  const def = g.def;
  if (g.id === "lei") {
    const dmg = Math.round(def.base.dmg * s);
    for (let i = 0; i < 3; i++) {
      const lx = p.x + (Math.random() * 2 - 1) * def.base.range;
      trialGuardianHitAt(lx, 40, dmg);
      trial.particles.push({ x: lx, y: p.y - 70 - Math.random() * 40, life: 0.3, color: "#ffe28a", kind: "spark" });
    }
    trialSpawnFloater(p.x, p.y - 100, "雷之守护！", false, true);
  } else if (g.id === "huo") {
    p.fireShield = def.base.shield * s;
    g.burnUntil = trial.elapsed + def.base.burnDur * s;
    trialSpawnFloater(p.x, p.y - 100, "火盾护体！", false, true);
  } else if (g.id === "feng") {
    const dmg = Math.round(def.base.dmg * s);
    const kb = def.base.knockback * s;
    for (const m of trial.mobs) {
      if (m.active && m.hp > 0 && Math.abs(m.x - p.x) <= def.base.range) {
        trialGuardianDamage(m, dmg);
        m.knockbackVx = (m.x > p.x ? 1 : -1) * kb;
        m.knockback = 0.35;
      }
    }
    if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && Math.abs(trial.boss.x - p.x) <= def.base.range) trialGuardianDamage(trial.boss, dmg);
    trialSpawnFloater(p.x, p.y - 100, "风阵！", false, true);
  } else if (g.id === "mu") {
    const dmg = Math.round(def.base.dmg * s);
    let best = null, bd = Infinity;
    for (const m of trial.mobs) {
      if (m.active && m.hp > 0 && (m.x - p.x) * p.facing > 0 && Math.abs(m.x - p.x) <= def.base.range) {
        const d = Math.abs(m.x - p.x); if (d < bd) { bd = d; best = { kind: "mob", obj: m }; }
      }
    }
    if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && (trial.boss.x - p.x) * p.facing > 0 && Math.abs(trial.boss.x - p.x) <= def.base.range) {
      const d = Math.abs(trial.boss.x - p.x); if (d < bd) { bd = d; best = { kind: "boss", obj: trial.boss }; }
    }
    if (best) {
      trialGuardianDamage(best.obj, dmg);
      best.obj.stun = best.kind === "boss" ? def.base.rootBoss * s : def.base.root * s;
      if (best.kind === "mob" && best.obj.hp <= 0) trialKillMob(best.obj);
    }
    trialSpawnFloater(p.x, p.y - 100, "扦插定身！", false, true);
  } else if (g.id === "tu") {
    const dmg = Math.round(def.base.dmg * s);
    for (const m of trial.mobs) {
      if (m.active && m.hp > 0 && Math.abs(m.x - p.x) <= def.base.range) {
        trialGuardianDamage(m, dmg);
        m.slowTimer = def.base.slowDur * s; m.slowFactor = def.base.slow;
      }
    }
    if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && Math.abs(trial.boss.x - p.x) <= def.base.range) {
      trialGuardianDamage(trial.boss, dmg);
      trial.boss.slowTimer = def.base.slowDur * s; trial.boss.slowFactor = def.base.slow;
    }
    trialSpawnFloater(p.x, p.y - 100, "沙尘暴！", false, true);
  }
}

function updateTrialGuardians(dt) {
  const p = trial.player;
  for (const g of trial.guardians) {
    if (g.burnUntil > trial.elapsed && g.id === "huo") {
      const dps = g.def.base.burn * gScale(g);
      for (const m of trial.mobs) {
        if (m.active && m.hp > 0 && Math.abs(m.x - p.x) <= g.def.base.radius) {
          m.hp -= dps * dt;
          if (m.hp <= 0) trialKillMob(m);
        }
      }
      if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && Math.abs(trial.boss.x - p.x) <= g.def.base.radius) {
        trial.boss.hp -= dps * dt;
      }
    }
    g.timer -= dt;
    if (g.timer <= 0) {
      g.timer = g.def.interval;
      triggerGuardian(g);
    }
  }
}

// ---------------------------------------------------------------------
// 狂暴机制（保留 12 个 enrageType 的差异化，数值按轮次缩放）
// ---------------------------------------------------------------------
function trialTriggerEnrage() {
  const b = trial.boss;
  b.attackCooldown = Math.min(b.attackCooldown, 0.7);
  switch (b.enrageType) {
    case "cavalry": b.cavalryTimer = 3.5; b.cavalryWaves = 1; trialSpawnCavalry(); break;
    case "lvbu": b.abilityTimer = 1.2; b.lifeSteal = true; break;
    case "nezha": b.nezhaAbilityTimer = 1.0; break;
    case "caochuan": b.caoRocketTimer = 2.8; b.caoChainTimer = 4.0; break;
    case "baigujing": b.baiTransforms = 1; trialBossHeal(0.2); break;
    case "niuwang": b.niuChargeTimer = 3.0; b.niuFanTimer = 4.2; break;
    case "dapeng": b.dapengDiveTimer = 3.4; b.dapengWindTimer = 3.0; break;
    case "menghu": b.menghuAbilityTimer = 1.0; break;
    case "xuesha": b.xueshaFireTimer = 3.0; b.xueshaSummonTimer = 4.5; b.xueshaBackstabTimer = 3.5; break;
    case "pantuolu": b.pantuoluWaveTimer = 0.5; b.pantuoluFogTimer = 2.0; b.pantuoluLungeTimer = 3.2; break;
    case "leitai": b.leitaiThrowTimer = 3.6; b.leitaiSlamTimer = 5.0; b.leitaiCheerTimer = 7.0; break;
    default: break; // fury：无额外机制，攻速/伤害经 enraged 增强
  }
}

function trialBossHeal(ratio) {
  const b = trial.boss;
  const amount = Math.floor(b.maxHp * ratio);
  b.hp = Math.min(b.maxHp, b.hp + amount);
  trialSpawnFloater(b.x, b.y - 140, "+" + amount, false, true);
}

function trialSpawnCavalry() {
  trial.cavalry.push({ x: TRIAL_W + 40 + Math.random() * 60, y: BATTLE_GROUND, hit: false });
}

function trialCheckEnrage() {
  const b = trial.boss;
  if (!b || b.enraged || b.hp / b.maxHp > 0.5) return;
  b.enraged = true;
  b.enrageScale = trialEnrageScale(trial.round);
  trialTriggerEnrage();
  SFX.bossIn();
  trialSpawnFloater(b.x, b.y - 140, "狂暴！", false, true);
}

function updateTrialEnrageMechanics(dt) {
  const b = trial.boss, p = trial.player;
  if (!b.enraged) return;
  const s = b.enrageScale || 1;
  const type = b.enrageType;

  if (type === "cavalry") {
    if (b.cavalryTimer > 0) b.cavalryTimer -= dt;
    if (b.cavalryTimer <= 0 && b.cavalryWaves < 4) { b.cavalryTimer = 3.5; b.cavalryWaves++; trialSpawnCavalry(); }
    for (const c of trial.cavalry) {
      c.x -= 240 * dt;
      if (!c.hit && Math.abs(c.x - p.x) < 26) {
        c.hit = true;
        trialDamagePlayer(Math.round(22 * s));
        p.knockbackVx = -420; p.knockback = 0.42; p.vy = -520;
      }
    }
    trial.cavalry = trial.cavalry.filter(c => c.x > -80 && !c.hit);
  } else if (type === "lvbu") {
    if (b.abilityTimer > 0) b.abilityTimer -= dt;
    if (b.abilityTimer <= 0) {
      b.abilityTimer = 3.2;
      b.abilityIdx = (b.abilityIdx + 1) % 3;
      if (b.abilityIdx === 0) { b.shockwaves.push({ x: b.x, r: 0 }); }
      else if (b.abilityIdx === 1) { b.chitu.push({ x: TRIAL_W + 60, y: BATTLE_GROUND, hit: false }); }
      else { b.sweeping = true; b.sweepTimer = 0.3; }
    }
    for (const sw of b.shockwaves) { sw.x += 380 * dt; sw.r = (sw.r || 0) + 380 * dt; if (Math.abs(sw.x - p.x) < 30) { trialDamagePlayer(Math.round(28 * s)); } }
    b.shockwaves = b.shockwaves.filter(sw => sw.x < TRIAL_W + 40);
    for (const c of b.chitu) { c.x -= 300 * dt; if (!c.hit && Math.abs(c.x - p.x) < 30) { c.hit = true; trialDamagePlayer(Math.round(30 * s)); } }
    b.chitu = b.chitu.filter(c => c.x > -80 && !c.hit);
    if (b.sweeping) { b.sweepTimer -= dt; if (b.sweepTimer <= 0) { b.sweeping = false; if (Math.abs(p.x - b.x) <= 170) trialDamagePlayer(Math.round(34 * s)); } }
  } else if (type === "nezha") {
    if (b.nezhaAbilityTimer > 0) b.nezhaAbilityTimer -= dt;
    if (b.nezhaAbilityTimer <= 0) {
      b.nezhaAbilityTimer = 3.2;
      if (Math.random() < 0.5) { for (let i = 0; i < 2; i++) b.wheels.push({ x: TRIAL_W + 40 + i * 70, y: BATTLE_GROUND, hit: false }); }
      else { for (let i = 0; i < 2; i++) b.rings.push({ x: TRIAL_W + 60 + i * 80, y: BATTLE_GROUND - 40, vx: -420, life: 2.6, hit: false }); }
    }
    for (const w of b.wheels) { w.x -= 460 * dt; if (!w.hit && Math.abs(w.x - p.x) < 26) { w.hit = true; trialDamagePlayer(Math.round(26 * s)); } }
    b.wheels = b.wheels.filter(w => w.x > -80 && !w.hit);
    for (const r of b.rings) { r.x += r.vx * dt; r.life -= dt; if (!r.hit && Math.abs(r.x - p.x) < 14) { r.hit = true; trialDamagePlayer(Math.round(30 * s)); } }
    b.rings = b.rings.filter(r => r.x > -80 && r.x < TRIAL_W + 80 && r.life > 0 && !r.hit);
  } else if (type === "caochuan") {
    if (b.caoRocketTimer > 0) b.caoRocketTimer -= dt;
    if (b.caoRocketTimer <= 0) { b.caoRocketTimer = 2.8; b.caoTargetX = p.x; for (let i = 0; i < 5; i++) b.rockets.push({ x: p.x + (i - 2) * 50, y: 0, hit: false }); }
    for (const r of b.rockets) { r.y += 360 * dt; if (!r.hit && r.y >= BATTLE_GROUND - 10 && Math.abs(r.x - p.x) < 30) { r.hit = true; trialDamagePlayer(Math.round(24 * s)); } }
    b.rockets = b.rockets.filter(r => r.y < TRIAL_H + 20 && !r.hit);
    if (b.caoChainTimer > 0) b.caoChainTimer -= dt;
    if (b.caoChainTimer <= 0) { b.caoChainTimer = 4.0; for (let i = 0; i < 3; i++) { const m = makeTrialMob(Math.min(trial.round, 5), 3); m.x = 760 + i * 70; m.chain = true; trial.mobs.push(m); } }
  } else if (type === "baigujing") {
    if (b.hp / b.maxHp < 0.5 && b.baiTransforms < 3) { b.baiTransforms++; trialBossHeal(0.2); }
  } else if (type === "niuwang") {
    if (b.niuChargeTimer > 0) b.niuChargeTimer -= dt;
    if (b.niuChargeTimer <= 0) { b.niuChargeTimer = 3.0; b.niuCharging = 0.6; b.niuChargeDir = p.x >= b.x ? 1 : -1; }
    if (b.niuCharging > 0) { b.niuCharging -= dt; b.x += b.niuChargeDir * 520 * dt; if (Math.abs(p.x - b.x) < 30) { trialDamagePlayer(Math.round(30 * s)); b.niuCharging = 0; } }
    if (b.niuFanTimer > 0) b.niuFanTimer -= dt;
    if (b.niuFanTimer <= 0) { b.niuFanTimer = 4.2; if (Math.abs(p.x - b.x) <= 200) { trialDamagePlayer(Math.round(22 * s)); p.knockbackVx = (p.x >= b.x ? 1 : -1) * 520; p.knockback = 0.4; } }
  } else if (type === "dapeng") {
    if (b.dapengDiveTimer > 0) b.dapengDiveTimer -= dt;
    if (b.dapengDiveTimer <= 0) { b.dapengDiveTimer = 3.4; b.dapengDiving = 0.5; b.dapengTargetX = p.x; }
    if (b.dapengDiving > 0) { b.dapengDiving -= dt; b.x += (b.dapengTargetX >= b.x ? 1 : -1) * 600 * dt; if (Math.abs(p.x - b.x) < 30) { trialDamagePlayer(Math.round(34 * s)); b.dapengDiving = 0; } }
    if (b.dapengWindTimer > 0) b.dapengWindTimer -= dt;
    if (b.dapengWindTimer <= 0) { b.dapengWindTimer = 3.0; b.dapengWindActive = 4.0; }
    if (b.dapengWindActive > 0) { b.dapengWindActive -= dt; p.x -= 90 * dt; if (b.dapengWindActive % 1 < dt) trialDamagePlayer(Math.round(6 * s)); }
  } else if (type === "menghu") {
    if (b.menghuAbilityTimer > 0) b.menghuAbilityTimer -= dt;
    if (b.menghuAbilityTimer <= 0) {
      b.menghuAbilityTimer = 2.8;
      b.menghuAbilityIdx = (b.menghuAbilityIdx + 1) % 3;
      if (b.menghuAbilityIdx === 0) { b.menghuCharging = 0.9; b.menghuChargeDir = p.x >= b.x ? 1 : -1; }
      else if (b.menghuAbilityIdx === 1) { b.menghuSweeping = true; b.menghuSweepTimer = 0.4; }
      else { if (Math.abs(p.x - b.x) <= 220) trialDamagePlayer(Math.round(26 * s)); }
    }
    if (b.menghuCharging > 0) { b.menghuCharging -= dt; b.x += b.menghuChargeDir * 560 * dt; if (Math.abs(p.x - b.x) < 30) { trialDamagePlayer(Math.round(36 * s)); b.menghuCharging = 0; } }
    if (b.menghuSweeping) { b.menghuSweepTimer -= dt; if (b.menghuSweepTimer <= 0) { b.menghuSweeping = false; if (Math.abs(p.x - b.x) <= 190) trialDamagePlayer(Math.round(30 * s)); } }
  } else if (type === "xuesha") {
    if (b.xueshaFireTimer > 0) b.xueshaFireTimer -= dt;
    if (b.xueshaFireTimer <= 0) { b.xueshaFireTimer = 3.0; b.fireBelts.push({ x: TRIAL_W, dir: -1, life: 4.0 }); }
    for (const f of b.fireBelts) { f.x += f.dir * 140 * dt; f.life -= dt; if (Math.abs(f.x - p.x) < 40) trialDamagePlayer(Math.round(12 * s * dt)); }
    b.fireBelts = b.fireBelts.filter(f => f.life > 0 && f.x > -60 && f.x < TRIAL_W + 60);
    if (b.xueshaSummonTimer > 0) b.xueshaSummonTimer -= dt;
    if (b.xueshaSummonTimer <= 0) { b.xueshaSummonTimer = 4.5; for (let i = 0; i < 2; i++) { const m = makeTrialMob(Math.min(trial.round, 5), 3); m.hp = m.maxHp = 90; m.x = 780 + i * 70; trial.mobs.push(m); } }
    if (b.xueshaBackstabTimer > 0) b.xueshaBackstabTimer -= dt;
    if (b.xueshaBackstabTimer <= 0) { b.xueshaBackstabTimer = 3.5; if (Math.abs(p.x - b.x) <= 220) trialDamagePlayer(Math.round(34 * s)); }
  } else if (type === "pantuolu") {
    if (b.pantuoluWaveTimer > 0) b.pantuoluWaveTimer -= dt;
    if (b.pantuoluWaveTimer <= 0 && b.pantuoluWaves < 3) { b.pantuoluWaveTimer = 3.0; b.pantuoluWaves++; for (let i = 0; i < 3; i++) { const m = makeTrialMob(Math.min(trial.round, 5), 3); m.hp = m.maxHp = 70; m.x = 780 + i * 70; trial.mobs.push(m); } }
    if (b.pantuoluFogTimer > 0) b.pantuoluFogTimer -= dt;
    if (b.pantuoluFogTimer <= 0) { b.pantuoluFogTimer = 6.0; b.pantuoluFogActive = 3.0; }
    if (b.pantuoluFogActive > 0) { b.pantuoluFogActive -= dt; p.slowTimer = Math.max(p.slowTimer, 0.1); p.slowFactor = 0.6; }
    if (b.pantuoluLungeTimer > 0) b.pantuoluLungeTimer -= dt;
    if (b.pantuoluLungeTimer <= 0) { b.pantuoluLungeTimer = 3.2; if (Math.abs(p.x - b.x) <= 240) trialDamagePlayer(Math.round(32 * s)); }
  } else if (type === "leitai") {
    if (b.leitaiThrowTimer > 0) b.leitaiThrowTimer -= dt;
    if (b.leitaiThrowTimer <= 0) { b.leitaiThrowTimer = 3.6; b.leitaiThrowWindup = 0.4; b.leitaiThrowTargetX = p.x; }
    if (b.leitaiThrowWindup > 0) { b.leitaiThrowWindup -= dt; if (b.leitaiThrowWindup <= 0 && Math.abs(p.x - b.leitaiThrowTargetX) < 60) trialDamagePlayer(Math.round(40 * s)); }
    if (b.leitaiSlamTimer > 0) b.leitaiSlamTimer -= dt;
    if (b.leitaiSlamTimer <= 0) { b.leitaiSlamTimer = 5.0; b.leitaiSlamming = true; b.leitaiSlamWindup = 0.6; }
    if (b.leitaiSlamming) { b.leitaiSlamWindup -= dt; if (b.leitaiSlamWindup <= 0) { b.leitaiSlamming = false; if (Math.abs(p.x - b.x) <= 240) trialDamagePlayer(Math.round(36 * s)); } }
    if (b.leitaiCheerTimer > 0) b.leitaiCheerTimer -= dt;
    if (b.leitaiCheerTimer <= 0) { b.leitaiCheerTimer = 7.0; b.leitaiCheerActive = 2.0; }
    if (b.leitaiCheerActive > 0) { b.leitaiCheerActive -= dt; p.slowTimer = Math.max(p.slowTimer, 0.1); p.slowFactor = 0.7; }
  }
}

// ---------------------------------------------------------------------
// 流程状态机
// ---------------------------------------------------------------------
function trialEnterWave() {
  trial.mobs = [];
  for (let i = 0; i < TRIAL_MOB_COUNT_PER_WAVE; i++) trial.mobs.push(makeTrialMob(trial.round, trial.wave));
  trial.stage = "mobs";
  updateTrialHud();
}

function trialEnterRound(r) {
  trial.round = r;
  trial.wave = 1;
  if (trial.player.shieldOnRound) trial.player.shield = Math.max(trial.player.shield, Math.floor(trial.player.maxHp * 0.15));
  trial.stage = "mobs";
  trialEnterWave();
}

function trialEnterBoss() {
  if (trial.bossIndex >= trial.bossPool.length) {
    trial.bossPool = trialShuffle(TRIAL_BOSSES.slice());
    trial.bossIndex = 0;
  }
  const bossDef = trial.bossPool[trial.bossIndex++];
  trial.currentBoss = bossDef;
  trial.scenarioId = bossDef.scenario;
  trial.boss = makeTrialBoss(bossDef, trial.round);
  trial.cavalry = [];
  trial.stage = "boss";
  updateTrialHud();
}

function trialOnWaveClear() {
  const p = trial.player;
  const skillsAllUnlocked = p.skillsUnlocked[0] && p.skillsUnlocked[1];
  // 技能解锁只发生在第 1 轮（前两波各解锁一个）；后续轮次不再弹出技能选择
  if (trial.wave === 1 && !skillsAllUnlocked) {
    trial.pending = { type: "skill", options: [{ slot: "Q" }, { slot: "E" }] };
    trial.stage = "reward";
    renderTrialChoice();
    return;
  }
  if (trial.wave === 2 && !skillsAllUnlocked) p.skillsUnlocked = [true, true];
  offerTrialBuffChoices();
  trial.stage = "reward";
}

function offerTrialBuffChoices() {
  const pool = TRIAL_BUFFS.slice();
  const options = [];
  for (let i = 0; i < 3; i++) {
    let total = 0;
    for (const b of pool) total += b.weight;
    let r = Math.random() * total;
    let idx = 0;
    for (let j = 0; j < pool.length; j++) { r -= pool[j].weight; if (r <= 0) { idx = j; break; } }
    const buff = pool.splice(idx, 1)[0];
    if (buff.id === "heal" && trial.player.hp >= trial.player.maxHp) {
      options.push({ id: "heal_full", name: "生命上限提升", tier: "单档", desc: "生命上限 +60（满血替换）" });
    } else {
      options.push(buff);
    }
  }
  trial.pending = { type: "buff", options };
  renderTrialChoice();
}

function offerGuardianChoices() {
  const options = trialShuffle(TRIAL_GUARDIANS.slice()).slice(0, 3);
  trial.pending = { type: "guardian", options };
  renderTrialChoice();
}

function applyTrialBuff(id) {
  const p = trial.player;
  if (id === "heal_full") { p.maxHp += 60; p.hp += 60; return; }
  const buff = TRIAL_BUFFS.find(b => b.id === id);
  if (buff) buff.apply(p);
}

function applyGuardian(id) {
  const def = TRIAL_GUARDIANS.find(g => g.id === id);
  if (!def) return;
  const existing = trial.guardians.find(g => g.id === id);
  if (existing) existing.level++;
  else trial.guardians.push({ id, def, level: 1, timer: def.interval, burnUntil: 0 });
}

function trialPickSkill(slot) {
  if (!trial || !trial.pending || trial.pending.type !== "skill") return;
  const idx = slot === "Q" ? 0 : 1;
  trial.player.skillsUnlocked[idx] = true;
  trial.pending = null;
  hideTrialChoice();
  offerTrialBuffChoices();
  trial.stage = "reward";
}

function trialPickBuff(id) {
  if (!trial || !trial.pending || trial.pending.type !== "buff") return;
  const opt = trial.pending.options.find(o => o.id === id) || trial.pending.options[0];
  applyTrialBuff(opt.id);
  trial.pending = null;
  hideTrialChoice();
  trialAdvanceWave();
}

function trialPickGuardian(id) {
  if (!trial || !trial.pending || trial.pending.type !== "guardian") return;
  const opt = trial.pending.options.find(o => o.id === id) || trial.pending.options[0];
  applyGuardian(opt.id);
  trial.pending = null;
  hideTrialChoice();
  trialAdvanceRound();
}

function trialResolvePending() {
  if (!trial || !trial.pending) return;
  const pend = trial.pending;
  if (pend.type === "skill") trialPickSkill(pend.options[0].slot);
  else if (pend.type === "buff") trialPickBuff(pend.options[0].id);
  else if (pend.type === "guardian") trialPickGuardian(pend.options[0].id);
}

function trialAdvanceWave() {
  trial.wave++;
  if (trial.wave > 5) trialEnterBoss();
  else { trial.stage = "mobs"; trialEnterWave(); }
}

function trialAdvanceRound() {
  trialEnterRound(trial.round + 1);
}

function trialOnBossDefeated() {
  if (trial.stage !== "boss") return;
  const reward = trialCoinReward(trial.round);
  trialSave.trialCoins += reward;
  trialSave.stats.bossKills++;
  trial.bossKillsThisRun++;
  trial.runCoins += reward;
  if (trial.mode === "normal") {
    trialSave.bestRound = Math.max(trialSave.bestRound, trial.bossKillsThisRun);
    persistTrial();
    if (trial.round >= 5) {
      trial.stage = "victory";
      trialSave.endlessUnlocked = true;
      persistTrial();
      SFX.victory();
      showTrialResult(true);
      return;
    }
  } else {
    trialSave.endlessBest = Math.max(trialSave.endlessBest, trial.bossKillsThisRun);
    persistTrial();
  }
  offerGuardianChoices();
  trial.stage = "reward";
}

function trialOnDefeat() {
  if (trial.stage === "defeat") return;
  trial.stage = "defeat";
  if (trial.mode === "normal") trialSave.bestRound = Math.max(trialSave.bestRound, trial.bossKillsThisRun);
  else trialSave.endlessBest = Math.max(trialSave.endlessBest, trial.bossKillsThisRun);
  persistTrial();
  SFX.defeat();
  showTrialResult(false);
}

// ---------------------------------------------------------------------
// 主循环更新
// ---------------------------------------------------------------------
function updateTrial(dt) {
  if (!trial) return;
  trial.elapsed += dt;

  if (trial.pending || trial.stage === "victory" || trial.stage === "defeat") {
    updateTrialParticles(dt);
    updateTrialFloaters(dt);
    return;
  }

  updateTrialPlayer(dt);
  updateTrialClones(dt);
  updateTrialGuardians(dt);

  if (trial.stage === "mobs") {
    updateTrialMobs(dt);
    if (trial.mobs.length && trial.mobs.every(m => m.hp <= 0)) trialOnWaveClear();
  } else if (trial.stage === "boss") {
    updateTrialBoss(dt);
  }

  updateTrialParticles(dt);
  updateTrialFloaters(dt);

  // 胜负与推进判定
  if (trial.stage === "boss" && trial.boss && trial.boss.hp <= 0) trialOnBossDefeated();
  if (trial.player.hp <= 0) trialOnDefeat();

  updateTrialHud();
}

function updateTrialPlayer(dt) {
  const p = trial.player;
  if (p.attackCooldown > 0) p.attackCooldown -= dt;
  if (p.attacking > 0) p.attacking -= dt;
  if (p.invincible > 0) p.invincible -= dt;
  if (p.atkBuff > 0) p.atkBuff -= dt;
  if (p.fireShield > 0) p.fireShield -= dt;
  if (p.slowTimer > 0) p.slowTimer -= dt;
  if (p.knockback > 0) p.knockback -= dt;
  for (let i = 0; i < 2; i++) if (p.skillCd[i] > 0) p.skillCd[i] -= dt;

  const slow = p.slowTimer > 0 ? p.slowFactor : 1;
  const speed = MOVE_SPEED * p.moveSpeedMult * slow;
  p.x += (p.moveDir || 0) * speed * dt;
  if (p.knockback > 0) p.x += (p.knockbackVx || 0) * dt;

  // 跳跃物理
  if (p.jumping || p.y < BATTLE_GROUND) {
    p.y += p.vy * dt;
    p.vy += GRAVITY * dt;
    if (p.y >= BATTLE_GROUND) { p.y = BATTLE_GROUND; p.vy = 0; p.jumping = false; }
  }

  p.x = Math.max(40, Math.min(TRIAL_W - 40, p.x));
}

function updateTrialClones(dt) {
  const p = trial.player;
  for (const c of p.clones) {
    if (!c.active) continue;
    if (c.attackCooldown > 0) c.attackCooldown -= dt;
    if (c.attacking > 0) c.attacking -= dt;
    c.timer -= dt;
    if (c.timer <= 0) { c.active = false; continue; }
    let target = null, bd = Infinity;
    for (const m of trial.mobs) if (m.active && m.hp > 0) { const d = Math.abs(m.x - c.x); if (d < bd) { bd = d; target = m; } }
    if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0) { const d = Math.abs(trial.boss.x - c.x); if (d < bd) { bd = d; target = trial.boss; } }
    if (target) {
      c.facing = target.x >= c.x ? 1 : -1;
      if (Math.abs(target.x - c.x) > 60) c.x += c.facing * 200 * dt;
      else if (c.attackCooldown <= 0) {
        c.attackCooldown = 0.8; c.attacking = TRIAL_ATTACK_DUR;
        const dmg = Math.round(c.attack * 0.5);
        target.hp -= dmg;
        trialSpawnFloater(target.x, target.y - 60, "-" + dmg, false);
        if (target !== trial.boss && target.hp <= 0) trialKillMob(target);
      }
    }
    c.x = Math.max(30, Math.min(TRIAL_W - 30, c.x));
  }
}

function updateTrialMobs(dt) {
  const p = trial.player;
  for (const m of trial.mobs) {
    if (!m.active || m.hp <= 0) continue;
    if (m.stun > 0) m.stun -= dt;
    if (m.slowTimer > 0) m.slowTimer -= dt;
    if (m.hitCooldown > 0) m.hitCooldown -= dt;
    if (m.attacking > 0) m.attacking -= dt;
    if (m.attackTimer > 0) m.attackTimer -= dt;
    if (m.knockback > 0) { m.knockback -= dt; m.x += (m.knockbackVx || 0) * dt; }
    if (m.stun > 0) continue;

    const sp = m.speed * (m.slowTimer > 0 ? m.slowFactor : 1);
    const dir = p.x > m.x ? 1 : -1;
    const dist = Math.abs(p.x - m.x);
    if (dist > MOB_ATTACK_REACH + MOB_BODY_HALF + PLAYER_BODY_HALF - 6) m.x += dir * sp * dt;
    m.x = Math.max(30, Math.min(TRIAL_W - 30, m.x));

    if (m.windup > 0) {
      m.windup -= dt;
      if (m.windup <= 0) {
        if (Math.abs(p.x - m.x) <= MOB_ATTACK_REACH + MOB_BODY_HALF + PLAYER_BODY_HALF) trialDamagePlayer(m.attack, m);
      }
    } else if (m.attackTimer <= 0 && dist <= MOB_ATTACK_REACH + MOB_BODY_HALF + PLAYER_BODY_HALF) {
      m.windup = MOB_ATTACK_WINDUP;
      m.attacking = MOB_ATTACK_WINDUP;
      m.attackTimer = m.attackCooldown;
    }
  }
}

function updateTrialBoss(dt) {
  const b = trial.boss, p = trial.player;
  if (b.hitCooldown > 0) b.hitCooldown -= dt;
  if (b.stun > 0) b.stun -= dt;
  if (b.slowTimer > 0) b.slowTimer -= dt;
  if (b.attacking > 0) b.attacking -= dt;
  if (b.attackTimer > 0) b.attackTimer -= dt;
  if (b.attackCooldown > 0) b.attackCooldown -= dt;

  updateTrialEnrageMechanics(dt);

  if (b.stun > 0) return;
  const sp = b.baseSpeed * (b.enraged ? 1.25 : 1) * (b.slowTimer > 0 ? b.slowFactor : 1);
  const dir = p.x > b.x ? 1 : -1;
  const dist = Math.abs(p.x - b.x);
  if (dist > BOSS_ATTACK_REACH + BOSS_BODY_HALF + PLAYER_BODY_HALF - 10) b.x += dir * sp * dt;
  b.x = Math.max(40, Math.min(TRIAL_W - 40, b.x));

  if (b.windup > 0) {
    b.windup -= dt;
    if (b.windup <= 0) {
      if (Math.abs(p.x - b.x) <= BOSS_ATTACK_REACH + BOSS_BODY_HALF + PLAYER_BODY_HALF) {
        trialDamagePlayer(Math.round(b.baseDamage * (b.enraged ? 1.3 : 1)), b);
      }
      b.attackCooldown = b.baseCooldown * (b.enraged ? 0.7 : 1);
    }
  } else if (b.attackCooldown <= 0 && dist <= BOSS_ATTACK_REACH + BOSS_BODY_HALF + PLAYER_BODY_HALF) {
    b.windup = BOSS_ATTACK_WINDUP;
    b.attacking = BOSS_ATTACK_WINDUP;
  }
}

function updateTrialParticles(dt) {
  for (const pt of trial.particles) {
    pt.life -= dt;
    if (pt.vx !== undefined) pt.x += pt.vx * dt;
    if (pt.vy !== undefined) { pt.y += pt.vy * dt; pt.vy += 220 * dt; }
    if (pt.vr !== undefined) pt.r = (pt.r || 0) + pt.vr * dt;
  }
  trial.particles = trial.particles.filter(pt => pt.life > 0);
}

function updateTrialFloaters(dt) {
  for (const f of trial.floaters) { f.life -= dt; f.y -= 26 * dt; }
  trial.floaters = trial.floaters.filter(f => f.life > 0);
}

// ---------------------------------------------------------------------
// 输入
// ---------------------------------------------------------------------
function trialJump() {
  if (!trial || trial.pending || trial.stage === "victory" || trial.stage === "defeat") return;
  const p = trial.player;
  if (p.jumping) return;
  p.jumping = true;
  p.vy = -PLAYER_JUMP_VELOCITY;
  SFX.jump();
}

function trialAttack() {
  if (!trial || trial.pending || trial.stage === "victory" || trial.stage === "defeat") return;
  const p = trial.player;
  const cd = TRIAL_ATTACK_COOLDOWN * (1 - (p.attackSpeedPct || 0) / 100);
  if (p.attackCooldown > 0) return;
  p.attackCooldown = cd;
  p.attacking = p.attackDur;
  const roll = trialRollHit(p);
  const dmg = roll.dmg + (p.jumping ? 5 : 0);
  const swingStart = p.x;
  const swingEnd = p.x + p.facing * (PLAYER_BODY_HALF + PLAYER_ATTACK_REACH);
  const lo = Math.min(swingStart, swingEnd), hi = Math.max(swingStart, swingEnd);
  const hitBy = (x, half) => !(x + half < lo || x - half > hi);
  const reachable = [];
  if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0 && hitBy(trial.boss.x, BOSS_BODY_HALF)) reachable.push({ kind: "boss", obj: trial.boss });
  for (const m of trial.mobs) if (m.active && m.hp > 0 && hitBy(m.x, MOB_BODY_HALF)) reachable.push({ kind: "mob", obj: m });
  if (!reachable.length) { SFX.slash(); return; }
  const hit = reachable.sort((a, b) => Math.abs(a.obj.x - p.x) - Math.abs(b.obj.x - p.x))[0];
  trialDamageEnemy(hit.obj, dmg, roll.crit);
  if (hit.kind === "mob" && hit.obj.hp <= 0) trialKillMob(hit.obj);
  else if (hit.kind === "boss") trialCheckEnrage();
  SFX[roll.crit ? "crit" : "hit"]();
  updateTrialHud();
}

function trialCastSkill(index) {
  if (!trial || trial.pending || trial.stage === "victory" || trial.stage === "defeat") return;
  const p = trial.player;
  if (!p.skillsUnlocked[index]) return;
  const skills = HERO_SKILLS[p.heroId] || HERO_SKILLS.guanyu;
  const sk = skills[index];
  if (!sk) return;
  if (p.skillCd[index] > 0) { showToast(`${sk.name}冷却中（${p.skillCd[index].toFixed(1)}s）`); return; }
  const reduction = Math.min((p.cdReduction || 0) + (p.talentCdReduction || 0), 60);
  p.skillCd[index] = sk.cd * (1 - reduction / 100);
  const hits = trialSkillEffect(sk.id);
  if (p.skillHitCd && hits > 0) p.skillCd[index] = Math.max(0, p.skillCd[index] - 1);
  SFX.crit();
  updateTrialHud();
}

// ---------------------------------------------------------------------
// 绘制（临时切换全局画布/上下文/battle 到试炼态，绘制后还原）
// ---------------------------------------------------------------------
function drawTrial() {
  if (!trial || !trialCanvas || !trialContext) return;
  const savedBattle = battle;
  const savedCanvas = battleCanvas;
  const savedCtx = battleContext;
  try {
    battleCanvas = trialCanvas;
    battleContext = trialContext;
    battle = trial;

    const w = trialCanvas.width, h = trialCanvas.height;
    trialContext.clearRect(0, 0, w, h);
    drawSceneBackground();

    for (const m of trial.mobs) if (m.active && m.hp > 0) drawMob(m);
    for (const c of trial.cavalry) drawCavalry(c);
    if (trial.boss) {
      for (const sw of trial.boss.shockwaves) drawShockwave(sw);
      for (const c of trial.boss.chitu) drawChitu(c);
      for (const f of trial.boss.fireBelts) drawFireBelt(f);
    }
    if (trial.stage === "boss" && trial.boss && trial.boss.hp > 0) drawTrialBoss(trial.boss);
    drawTrialHero(trial.player);
    for (const c of (trial.player.clones || [])) if (c.active) drawSunwukong(c);
    for (const gd of trial.guardians) {
      const type = GUARD_TYPE_MAP[gd.id] || gd.id;
      const g = { type, x: trial.player.x, y: trial.player.y, time: trial.elapsed, level: gd.level };
      if (type === "fire") { g.active = trial.player.fireShield > 0; g.life = trial.player.fireShield; }
      drawTrialGuard(g);
    }

    drawTrialParticles();
    drawTrialFloaters();
  } finally {
    battle = savedBattle;
    battleCanvas = savedCanvas;
    battleContext = savedCtx;
  }
}

function drawTrialHero(p) {
  switch (p.draw) {
    case "wusong": drawWusong(p); break;
    case "sunwukong": drawSunwukong(p); break;
    case "zhaoyun": drawZhaoyun(p); break;
    case "liubei": drawLiubei(p); break;
    case "zhouyu": drawZhouyu(p); break;
    case "linchong": drawLinchong(p); break;
    case "songjiang": drawSongjiang(p); break;
    case "yanqing": drawYanqing(p); break;
    default: drawGuanyu(p);
  }
}

function drawTrialBoss(b) {
  switch (trial.currentBoss && trial.currentBoss.draw) {
    case "huaxiong": drawHuaxiong(b); break;
    case "zhanghe": drawZhanghe(b); break;
    case "lvbu": drawLvbu(b); break;
    case "caocao": drawCaoCao(b); break;
    case "nezha": drawNezha(b); break;
    case "baigujing": drawBaigujing(b); break;
    case "niuwang": drawNiuMowang(b); break;
    case "dapeng": drawDapeng(b); break;
    case "laohu": drawLaohu(b); break;
    case "luqian": drawLuqian(b); break;
    case "luanyuting": drawLuanyuting(b); break;
    case "renyuan": drawRenyuan(b); break;
    default: drawWarlordBoss(b);
  }
}

function drawTrialParticles() {
  for (const pt of trial.particles) {
    if (pt.kind === "spark") { trialContext.globalAlpha = Math.max(0, pt.life / .4); trialContext.fillStyle = pt.color; trialContext.fillRect(pt.x - 2, pt.y - 2, 4, 4); }
    else if (pt.kind === "slash") { trialContext.globalAlpha = Math.max(0, pt.life / .16); trialContext.strokeStyle = pt.crit ? "#ff7862" : "#fff0aa"; trialContext.lineWidth = 3; trialContext.beginPath(); trialContext.moveTo(pt.x, pt.y); trialContext.lineTo(pt.targetX, pt.y - 20); trialContext.stroke(); }
    else if (pt.kind === "flame") { trialContext.globalAlpha = Math.max(0, pt.life / .6); trialContext.fillStyle = pt.color; trialContext.beginPath(); trialContext.arc(pt.x, pt.y, 4 + (0.6 - pt.life) * 6, 0, Math.PI * 2); trialContext.fill(); }
    else if (pt.kind === "ring") { trialContext.globalAlpha = Math.max(0, pt.life / .45); trialContext.strokeStyle = pt.color; trialContext.lineWidth = 4; trialContext.beginPath(); trialContext.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); trialContext.stroke(); }
    else if (pt.kind === "beam") { trialContext.globalAlpha = Math.max(0, pt.life / .35); const g = trialContext.createLinearGradient(pt.x, pt.y, pt.x, pt.y + pt.h); g.addColorStop(0, pt.color); g.addColorStop(1, "rgba(255,255,255,0)"); trialContext.fillStyle = g; trialContext.fillRect(pt.x - pt.w / 2, pt.y, pt.w, pt.h); }
    else if (pt.kind === "glow") { trialContext.globalAlpha = Math.max(0, pt.life / .8); trialContext.fillStyle = pt.color; trialContext.beginPath(); trialContext.arc(pt.x, pt.y, pt.r * (1 - pt.life / .8) + 6, 0, Math.PI * 2); trialContext.fill(); }
  }
  trialContext.globalAlpha = 1;
}

function drawTrialFloaters() {
  for (const f of trial.floaters) {
    trialContext.globalAlpha = Math.max(0, f.life / .9);
    trialContext.fillStyle = f.levelUp ? "#d7f36a" : f.crit ? "#ff7862" : "#fff0aa";
    trialContext.font = f.levelUp ? "700 18px 'DM Mono', monospace" : "700 15px 'DM Mono', monospace";
    trialContext.textAlign = "center";
    trialContext.fillText(f.text, f.x, f.y);
  }
  trialContext.textAlign = "left";
  trialContext.globalAlpha = 1;
}

// ---------------------------------------------------------------------
// 主循环
// ---------------------------------------------------------------------
function trialFrame(now) {
  if (!trial) return;
  const dt = Math.min((now - trialLastFrame) / 1000, 0.04);
  trialLastFrame = now;
  updateTrial(dt);
  drawTrial();
  if (trial) trialAnimation = requestAnimationFrame(trialFrame);
}

// ---------------------------------------------------------------------
// 开始 / 停止
// ---------------------------------------------------------------------
function startTrial(heroId, mode) {
  const hero = TRIAL_HEROES[heroId];
  if (!hero) return;
  if (!trialSave.unlockedHeroes.includes(heroId)) { showToast("该角色尚未解锁。"); return; }
  mode = mode || "normal";
  if (mode === "endless" && !trialSave.endlessUnlocked) { showToast("先通关 5 轮解锁无尽模式。"); return; }

  trialCanvas = document.getElementById("trial-canvas");
  trialContext = trialCanvas && trialCanvas.getContext ? trialCanvas.getContext("2d") : null;
  if (!trialCanvas || !trialContext) return;

  trial = {
    mode: mode,
    hero: hero,
    scenarioId: "wusheng",
    stage: "mobs",
    round: 1,
    wave: 1,
    bossKillsThisRun: 0,
    runCoins: 0,
    player: makeTrialPlayer(hero),
    boss: null,
    currentBoss: null,
    bossPool: trialShuffle(TRIAL_BOSSES.slice()),
    bossIndex: 0,
    mobs: [],
    cavalry: [],
    allies: [],
    particles: [],
    floaters: [],
    guardians: [],
    pending: null,
    elapsed: 0,
  };
  trialSave.stats.totalRuns++;
  persistTrial();

  const choice = document.getElementById("trial-choice-overlay");
  const result = document.getElementById("trial-result-overlay");
  if (choice) choice.classList.remove("show");
  if (result) result.classList.remove("show");
  showView("trial-view");
  trialEnterRound(1);

  cancelAnimationFrame(trialAnimation);
  trialLastFrame = performance.now();
  trialAnimation = requestAnimationFrame(trialFrame);
}

function stopTrial() {
  cancelAnimationFrame(trialAnimation);
  trialAnimation = 0;
  trial = null;
}

// ---------------------------------------------------------------------
// HUD / 界面渲染
// ---------------------------------------------------------------------
function trialStageLabel() {
  if (!trial) return "";
  if (trial.stage === "mobs") return `第 ${trial.round} 轮 · 第 ${trial.wave} 波`;
  if (trial.stage === "boss") return `第 ${trial.round} 轮 · Boss ${trial.currentBoss ? trial.currentBoss.name : ""}`;
  if (trial.stage === "reward") return "奖励选择";
  if (trial.stage === "victory") return "试炼通关";
  if (trial.stage === "defeat") return "试炼结束";
  return "";
}

function updateTrialHud() {
  if (!trial) return;
  const p = trial.player;
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText("trial-scenario", `试炼 · 第 ${trial.round} 轮`);
  setText("trial-stage", trialStageLabel());
  setText("trial-hero-name", `${trial.hero.name}`);
  const hpEl = document.getElementById("trial-hero-hp");
  if (hpEl) hpEl.style.width = Math.max(0, p.hp / p.maxHp * 100) + "%";
  setText("trial-hero-hp-text", `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`);

  const bossNameEl = document.getElementById("trial-boss-name");
  const bossHpEl = document.getElementById("trial-boss-hp");
  const bossHpTextEl = document.getElementById("trial-boss-hp-text");
  if (trial.stage === "boss" && trial.boss) {
    if (bossNameEl) bossNameEl.textContent = trial.currentBoss ? trial.currentBoss.name : "Boss";
    if (bossHpEl) bossHpEl.style.width = Math.max(0, trial.boss.hp / trial.boss.maxHp * 100) + "%";
    if (bossHpTextEl) bossHpTextEl.textContent = `${Math.max(0, Math.ceil(trial.boss.hp))} / ${trial.boss.maxHp}`;
  } else {
    if (bossNameEl) bossNameEl.textContent = "—";
    if (bossHpEl) bossHpEl.style.width = "0%";
    if (bossHpTextEl) bossHpTextEl.textContent = "—";
  }

  setText("trial-wave", `${trial.wave} / 5`);
  setText("trial-atk", p.attack);
  setText("trial-crit", `${p.critRate}%`);
  setText("trial-critdmg", `${p.critDamage}%`);
  setText("trial-skilldmg", `+${p.skillDamage}%`);
  setText("trial-coins-run", trial.runCoins);

  renderTrialBuffList();
  renderTrialGuardianBar();
  renderTrialSkillBar();
}

function renderTrialBuffList() {
  const el = document.getElementById("trial-buff-list");
  if (!el) return;
  el.replaceChildren();
  const p = trial.player;
  const entries = [];
  if (p.attack > 0) entries.push(`攻${p.attack}`);
  if (p.critRate > TRIAL_CRIT_BASE) entries.push(`暴率${p.critRate}%`);
  if (p.critDamage > 100) entries.push(`暴伤${p.critDamage}%`);
  if (p.skillDamage > 0) entries.push(`技伤+${p.skillDamage}%`);
  if (p.lifesteal > 0) entries.push(`吸血${Math.round(p.lifesteal * 100)}%`);
  if (p.thorns > 0) entries.push(`反伤${p.thorns}`);
  if (p.moveSpeedMult > 1) entries.push(`移速+${Math.round((p.moveSpeedMult - 1) * 100)}%`);
  if (p.attackSpeedPct > 0) entries.push(`攻速+${p.attackSpeedPct}%`);
  if (p.shield > 0) entries.push(`护盾${Math.floor(p.shield)}`);
  el.textContent = entries.join(" · ");
}

function renderTrialGuardianBar() {
  const el = document.getElementById("trial-guardians");
  if (!el) return;
  el.replaceChildren();
  for (const g of trial.guardians) {
    const chip = document.createElement("span");
    chip.className = "trial-guardian";
    chip.textContent = `${g.def.icon}${g.def.name} Lv.${g.level}`;
    el.appendChild(chip);
  }
}

function renderTrialSkillBar() {
  const bar = document.getElementById("trial-skill-bar");
  if (!bar) return;
  bar.replaceChildren();
  const skills = HERO_SKILLS[trial.player.heroId] || HERO_SKILLS.guanyu;
  for (let i = 0; i < 2; i++) {
    const sk = skills[i];
    const btn = document.createElement("button");
    btn.className = "skill-btn";
    const unlocked = trial.player.skillsUnlocked[i];
    const cd = trial.player.skillCd[i];
    if (cd > 0) btn.classList.add("cooling");
    btn.disabled = !unlocked;
    const key = document.createElement("span"); key.className = "skill-key"; key.textContent = sk.key;
    const name = document.createElement("span"); name.className = "skill-name"; name.textContent = unlocked ? sk.name : "未解锁";
    const cds = document.createElement("span"); cds.className = "skill-cd"; cds.textContent = cd > 0 ? cd.toFixed(1) + "s" : (unlocked ? "就绪" : "—");
    btn.append(key, name, cds);
    btn.addEventListener("click", () => trialCastSkill(i));
    bar.appendChild(btn);
  }
}

function renderTrialChoice() {
  const overlay = document.getElementById("trial-choice-overlay");
  const title = document.getElementById("trial-choice-title");
  const opts = document.getElementById("trial-choice-options");
  if (!overlay || !title || !opts) return;
  const pend = trial && trial.pending;
  if (!pend) { overlay.classList.remove("show"); return; }
  opts.replaceChildren();
  if (pend.type === "skill") {
    title.textContent = "选择要解锁的技能";
    const skills = HERO_SKILLS[trial.player.heroId] || HERO_SKILLS.guanyu;
    for (const opt of pend.options) {
      const idx = opt.slot === "Q" ? 0 : 1;
      const sk = skills[idx];
      const btn = document.createElement("button");
      btn.className = "button trial-choice-btn";
      btn.textContent = `${opt.slot} · ${sk.name}：${sk.desc}`;
      btn.addEventListener("click", () => trialPickSkill(opt.slot));
      opts.appendChild(btn);
    }
  } else if (pend.type === "buff") {
    title.textContent = "选择一项强化";
    for (const opt of pend.options) {
      const btn = document.createElement("button");
      btn.className = "button trial-choice-btn";
      btn.textContent = `${opt.name}${opt.tier ? "（" + opt.tier + "）" : ""} · ${opt.desc}`;
      btn.addEventListener("click", () => trialPickBuff(opt.id));
      opts.appendChild(btn);
    }
  } else if (pend.type === "guardian") {
    title.textContent = "选择守护";
    for (const opt of pend.options) {
      const held = trial.guardians.find(g => g.id === opt.id);
      const btn = document.createElement("button");
      btn.className = "button trial-choice-btn";
      btn.textContent = `${opt.icon} ${opt.name}${held ? "（升级 Lv." + (held.level + 1) + "）" : ""} · ${opt.desc}`;
      btn.addEventListener("click", () => trialPickGuardian(opt.id));
      opts.appendChild(btn);
    }
  }
  overlay.classList.add("show");
}

function hideTrialChoice() {
  const overlay = document.getElementById("trial-choice-overlay");
  if (overlay) overlay.classList.remove("show");
}

function showTrialResult(win) {
  const overlay = document.getElementById("trial-result-overlay");
  const title = document.getElementById("trial-result-title");
  const detail = document.getElementById("trial-result-detail");
  const stats = document.getElementById("trial-result-stats");
  const nextBtn = document.getElementById("trial-endless-next");
  if (title) title.textContent = win ? "试炼通关！" : "试炼结束";
  if (detail) detail.textContent = win ? "五轮试炼全部完成，无尽模式已解锁" : `止步于第 ${trial.round} 轮`;
  if (stats) stats.textContent = `本轮击败 Boss：${trial.bossKillsThisRun} · 获得试炼币：${trial.runCoins} · 无尽最高轮：${trialSave.endlessBest}`;
  if (nextBtn) nextBtn.hidden = !trialSave.endlessUnlocked;
  if (overlay) overlay.classList.add("show");
}

// ---------------------------------------------------------------------
// 入口页 / 天赋页渲染
// ---------------------------------------------------------------------
function renderTrialHub() {
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText("trial-hub-coins", trialSave.trialCoins);
  setText("trial-hub-best", `${trialSave.bestRound} / 5 轮`);
  setText("trial-hub-endless", `无尽最高 ${trialSave.endlessBest} 轮`);
  const endlessBtn = document.getElementById("trial-endless-button");
  if (endlessBtn) {
    endlessBtn.disabled = !trialSave.endlessUnlocked;
    endlessBtn.textContent = trialSave.endlessUnlocked ? "♾ 无尽模式" : "🔒 无尽模式（通关 5 轮解锁）";
  }
  const grid = document.getElementById("trial-hub-heroes");
  if (!grid) return;
  grid.replaceChildren();
  for (const hero of Object.values(TRIAL_HEROES)) {
    const unlocked = trialSave.unlockedHeroes.includes(hero.id);
    const card = document.createElement("button");
    card.className = "trial-hero-card";
    if (!unlocked) card.classList.add("locked");
    const title = document.createElement("span");
    title.className = "trial-hero-name";
    title.textContent = hero.name;
    const meta = document.createElement("span");
    meta.className = "trial-hero-meta";
    meta.textContent = unlocked ? `生命 ${hero.hp} · 攻击 ${hero.attack} · 暴伤 ${hero.critDamage}%` : `${hero.cost} 试炼币解锁`;
    card.append(title, meta);
    card.addEventListener("click", () => {
      if (!unlocked) { if (unlockHero(hero.id)) renderTrialHub(); return; }
      startTrial(hero.id, trialEndlessMode ? "endless" : "normal");
    });
    grid.appendChild(card);
  }
}

function renderTalentTree() {
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText("talent-coins", trialSave.trialCoins);
  const container = document.getElementById("talent-list");
  if (!container) return;
  container.replaceChildren();
  const schools = [
    { id: "pojun", name: "破军 · 攻击", cls: "coral" },
    { id: "wushuang", name: "无双 · 暴击", cls: "purple" },
    { id: "panshi", name: "磐石 · 生命", cls: "jade" },
    { id: "shenji", name: "神机 · 技能", cls: "gold" },
  ];
  for (const s of schools) {
    const col = document.createElement("div");
    col.className = "talent-column " + s.cls;
    const head = document.createElement("div");
    head.className = "talent-school";
    head.textContent = s.name;
    col.appendChild(head);
    for (let lv = 1; lv <= 5; lv++) {
      const t = getTalent(s.id + "_l" + lv);
      const unlocked = !!trialSave.talents[t.id];
      const node = document.createElement("button");
      node.className = "talent-node";
      if (unlocked) node.classList.add("unlocked");
      const canUnlock = trialCanUnlockTalent(t.id);
      node.disabled = unlocked || !canUnlock;
      const name = document.createElement("span");
      name.className = "talent-node-name";
      name.textContent = t.name;
      const info = document.createElement("span");
      info.className = "talent-node-info";
      info.textContent = unlocked ? "已解锁" : `${t.cost} 币`;
      node.append(name, info);
      node.title = t.desc;
      node.addEventListener("click", () => unlockTalent(t.id));
      col.appendChild(node);
    }
    container.appendChild(col);
  }
}

// ---------------------------------------------------------------------
// 事件绑定（在 main.js 加载前执行，故需自行绑定）
// ---------------------------------------------------------------------
function bindTrialEvents() {
  const trialButton = document.getElementById("trial-button");
  if (trialButton) trialButton.addEventListener("click", () => { renderTrialHub(); showView("trial-hub-view"); });

  const startBtn = document.getElementById("trial-start-button");
  if (startBtn) startBtn.addEventListener("click", () => { trialEndlessMode = false; renderTrialHub(); });

  const talentBtn = document.getElementById("trial-talent-button");
  if (talentBtn) talentBtn.addEventListener("click", () => { renderTalentTree(); showView("talent-view"); });

  const endlessBtn = document.getElementById("trial-endless-button");
  if (endlessBtn) endlessBtn.addEventListener("click", () => { if (trialSave.endlessUnlocked) { trialEndlessMode = true; renderTrialHub(); showToast("选择角色进入无尽模式"); } });

  const quitBtn = document.getElementById("trial-quit");
  if (quitBtn) quitBtn.addEventListener("click", () => { stopTrial(); showView("home-view"); });

  const retryBtn = document.getElementById("trial-retry");
  if (retryBtn) retryBtn.addEventListener("click", () => { const heroId = trial && trial.hero ? trial.hero.id : "guanyu"; const mode = trial && trial.mode ? trial.mode : "normal"; stopTrial(); startTrial(heroId, mode); });

  const homeBtn = document.getElementById("trial-home");
  if (homeBtn) homeBtn.addEventListener("click", () => { stopTrial(); showView("home-view"); });

  const endlessNextBtn = document.getElementById("trial-endless-next");
  if (endlessNextBtn) endlessNextBtn.addEventListener("click", () => { const heroId = trial && trial.hero ? trial.hero.id : "guanyu"; stopTrial(); startTrial(heroId, "endless"); });

  // 触屏
  const bindTouch = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 忽略 */ } fn(); });
    // attack/jump 为瞬时动作，无方向副作用，无需处理释放事件
  };
  // 方向键独立状态：左右分别跟踪，组合得出 moveDir（同时按/松开任一时不误清零）
  const trialDir = { left: false, right: false };
  const trialApplyDir = () => {
    if (!trial || !trial.player) return;
    const dir = (trialDir.right ? 1 : 0) - (trialDir.left ? 1 : 0);
    trial.player.moveDir = dir;
    if (dir !== 0) trial.player.facing = dir;
  };
  const bindDirTouch = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch { /* 忽略 */ }
      trialDir[key] = true;
      trialApplyDir();
    });
    const release = () => { trialDir[key] = false; trialApplyDir(); };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("lostpointercapture", release);
  };
  bindDirTouch("trial-touch-left", "left");
  bindDirTouch("trial-touch-right", "right");
  bindTouch("trial-touch-attack", () => trialAttack());
  bindTouch("trial-touch-jump", () => trialJump());

  const canvas = document.getElementById("trial-canvas");
  if (canvas) canvas.addEventListener("pointerdown", () => trialAttack());

  // 键盘
  window.addEventListener("keydown", event => {
    if (!trial) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") { trialDir.left = true; trialApplyDir(); }
    if (event.code === "ArrowRight" || event.code === "KeyD") { trialDir.right = true; trialApplyDir(); }
    if (event.code === "KeyJ" || event.code === "Space") { event.preventDefault(); trialAttack(); }
    if (event.code === "KeyW" || event.code === "ArrowUp" || event.code === "KeyK") { event.preventDefault(); trialJump(); }
    if (event.code === "KeyQ") { event.preventDefault(); trialCastSkill(0); }
    if (event.code === "KeyE") { event.preventDefault(); trialCastSkill(1); }
  });
  window.addEventListener("keyup", event => {
    if (!trial) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") { trialDir.left = false; trialApplyDir(); }
    if (event.code === "ArrowRight" || event.code === "KeyD") { trialDir.right = false; trialApplyDir(); }
  });

  // 页面可见性：切后台/失焦时暂停试炼，恢复时重置时间戳避免追帧
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (trial) trialLastFrame = performance.now();
  });
}

bindTrialEvents();
