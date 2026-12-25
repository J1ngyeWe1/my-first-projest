# 群英列传 · HEROES OF THE CLASSICS

> 千秋人物，皆入此卷。

一款用原生 **HTML + CSS + JavaScript** 开发的网页游戏，以 **Canvas 2D** 绘制画面，主打「名著英雄」题材。内置经典跑酷、名著副本对战，以及轻肉鸽玩法的「英雄试炼」三大模式，支持本地存档与云端排行榜。

## 🎮 在线体验

[![开始游戏](https://img.shields.io/badge/开始游戏-立即体验-红?style=for-the-badge&logo=google-chrome&logoColor=white)](https://J1ngyeWe1.github.io/my-first-projest/)

> 推荐使用桌面端 Chrome / Edge 浏览器获得最佳体验。

## 📸 游戏截图

### 主界面

![主界面](docs/screenshots/home.png)

### 英雄试炼 · 大厅

![英雄试炼大厅](docs/screenshots/trial-hub.png)

### 英雄试炼 · 天赋树

![天赋树](docs/screenshots/talent.png)

## 🕹️ 玩法一览

### 经典跑酷

无尽奔跑，躲避障碍、收集金币、购买道具、刷新纪录。支持飞行与双倍金币等增益。

### 名著副本对战

操控名著英雄逐关挑战 Boss，释放技能、推进剧本。已收录三大名著、各 4 关：

- **三国演义**：武圣之威 → 单骑救主 → 三英战吕布 → 赤壁鏖战
- **西游降魔**：大闹天宫 → 三打白骨精 → 火焰山 → 狮驼岭
- **水浒传**：武松打虎 → 风雪山神庙 → 三打祝家庄 → 燕青打擂

### 英雄试炼（轻肉鸽）

全新轻肉鸽模式：选择英雄 → 迎战 5 波小怪 → 每波小强化三选一 → 挑战随机 Boss → 大强化守护三选一，共 5 轮。通关后解锁**无尽模式**。

- **天赋树**：破军（攻击）/ 无双（暴击）/ 磐石（生命）/ 神机（技能）四大流派，共 20 个天赋
- **9 名英雄**：关羽、武松、孙悟空初始解锁，赵云、刘备、周瑜、林冲、宋江、燕青用试炼币解锁
- **五大守护**：雷（直伤）、火（护盾+灼烧）、风（击退）、木（定身）、土（减速）
- **12 个 Boss** 混抽不重复，每轮递增强度

## ⌨️ 快捷键

| 模式 | 操作 |
|------|------|
| 跑酷 | `Space` / `↑` 跳跃，`↓` 下蹲，`F` 飞行，`G` 双倍金币 |
| 副本 / 试炼 | `A` / `←`、`D` / `→` 移动，`W` / `↑` 跳跃，`J` / `Space` 攻击，`Q` / `E` 技能 |

> 同时支持手机触屏操作。

## 🚀 本地运行

由于项目按相对路径加载 CSS / JavaScript，请通过本地静态服务器运行：

```bash
python -m http.server 8000
```

浏览器打开 <http://localhost:8000/>。

Windows 用户也可直接双击 `star_game.bat`。

## 🧪 测试

项目提供零依赖回归测试脚本（覆盖跑酷、三国/西游/水浒副本与英雄试炼模式）：

```bash
node test-regression.js
```

## 📁 项目结构

```
群雄列传/
├── index.html          # 入口页面（主界面 + 三大模式视图）
├── styles.css          # 全局样式（古典水墨朱砂红主题）
├── js/
│   ├── main.js         # 主界面与模式入口逻辑
│   ├── runner.js       # 跑酷模式
│   ├── battle.js       # 副本对战核心
│   ├── trial.js        # 英雄试炼模式（轻肉鸽）
│   ├── draw.js         # Canvas 绘制与特效
│   └── audio.js        # Web Audio 音效
├── design/             # 设计文档
├── 建模/               # 角色建模
├── docs/screenshots/   # 游戏截图
└── test-regression.js  # 回归测试
```

## 🛠️ 技术栈

- HTML5 / CSS3 / JavaScript
- Canvas 2D
- Web Audio API
- WorkBuddy 云排行榜服务

## 📄 许可证

本项目采用 [MIT License](LICENSE)。
