# 群英列传：AI 项目上下文

## 项目目标与玩法

单页网页游戏，含两大玩法：**经典跑酷模式**（玩家通过跳跃、下蹲躲避障碍，收集金币提升距离纪录）与**挑战模式**（名著副本对战，汇聚三国演义、西游记等英雄，一卷一英雄）。支持键盘和触屏操作，进度保存在当前浏览器。

## 技术栈与目录

- 原生 HTML、CSS、JavaScript；Canvas 2D 绘制，无框架、构建工具或第三方运行时依赖。
- 项目已模块化拆分（2026-11-14）：
  - `index.html` — 页面结构薄壳（视图 DOM、Canvas、云 SDK 与模块脚本引用）
  - `styles.css` — 全部样式
  - `js/audio.js` — 音效系统（Web Audio 合成）
  - `js/battle.js` — 挑战模式副本对战（剧本配置、三英 AI、吕布六能力、骑兵、击飞、奖励）
  - `js/runner.js` — 跑酷玩法（恐龙、障碍、金币、商店、排行榜、存档）
  - `js/draw.js` — 角色 / Boss / 小怪 / 骑兵 / 场景 / 特效绘制
  - `js/main.js` — 事件绑定入口
- 脚本加载顺序必须为 `audio → battle → runner → draw → main`（共享全局作用域，依赖先加载）。
- 游戏画面和角色由 Canvas/CSS 绘制；字体通过 CSS 从 Google Fonts 加载。没有独立素材目录。

## 常用命令

- 无需安装依赖；当前没有 `package.json`，不要使用 npm 命令。
- 开发预览：`python -m http.server 8000`，然后打开 `http://localhost:8000`；也可运行 `star_game.bat`。
- 构建、自动化测试和部署目前均未配置。项目是静态网页；不要假定已选定 GitHub Pages、Vercel 或 Netlify，也不要声称已部署。
- 修改后至少在浏览器检查主界面、开始游戏、键盘/触屏操作、商店和本地存档。

## 核心模块

游戏逻辑已拆分到 `js/` 目录（见「技术栈与目录」）。各模块共享全局作用域，函数/常量跨文件可见：

- 游戏循环：`requestAnimationFrame` 驱动 `frame`、`updateGame` 和 `drawGame`（`js/runner.js`）。
- 玩家控制：`jump`、`duck`、`activateFlight`、`activateDouble`；支持 Space/方向键、F/G 和触屏按钮。
- 障碍物与金币：`spawnObstacle`、`spawnCoins` 按距离生成。
- 碰撞检测：`hitObstacle` 按障碍类型、跳跃/下蹲/飞行状态判定。
- 计分与存档：`collectCoin`、`finishRun` 更新金币和纪录；`loadSave`、`persist` 使用 `localStorage`。
- 商店、排行榜和界面切换：`renderShop`、`purchase`、`renderLeaderboard`、`showView`。
- 挑战模式：`startScenario`、`updateBattle`、`updateAllies`、`updateLvbuAbilities`（`js/battle.js`）。
- 绘制：`drawBattle`、`drawGuanyu`/`drawZhaoyun`/`drawLiubei`/`drawZhangfei`、`drawMob`、`drawBoss` 等（`js/draw.js`）。
- 音效：Web Audio 合成，`playTone`/`playNoise`/`SFX`（`js/audio.js`）。

## 代码约定

- 缩进使用 2 个空格；JavaScript 使用双引号并加分号。修改时沿用 `index.html` 的现有格式。
- 函数和变量使用 `camelCase`，常量使用 `UPPER_SNAKE_CASE`；DOM 元素按现有 `id` / `class` 命名。
- 保持模块化组织方式（`styles.css` + `js/*.js`）；新增代码放入对应职责模块，新增模块时在 `index.html` 按依赖顺序引用。
- 不要忽略或移除源码、游戏画面或未来添加的素材；`.gitignore` 不应屏蔽源码、`public` 静态资源或 `.env.example` 等模板。
- 不要改动 `star_game.bat`、`README.md` 或 `.gitignore`，除非任务确实涉及对应文件；不要添加密钥、密码或真实环境变量。

## 当前进度与待办

- 已实现：主界面、跑酷循环、障碍和金币、碰撞、距离/金币计分、排行榜、升级商店、浏览器本地存档及键盘/触屏控制。
- 尚未配置：自动化测试、构建流程和部署平台；当前没有独立音效或本地素材加载模块。
- 仓库未记录正式待办清单。接到新需求时先核对现状，不要把建议当作已确认任务。

## 给 AI 的协作规则

1. 修改前先阅读本文件、`README.md`、`index.html`；涉及启动、忽略规则或部署时，再阅读 `star_game.bat`、`.gitignore` 及相关现有配置。
2. 优先复用原生浏览器能力和现有代码；未经用户明确要求，不引入依赖，不新增框架、构建工具或配置。
3. 保持玩法、触屏适配、本地存档和现有部署可用；不要覆盖或重置用户已有的本地进度。
4. 修改范围尽量小；不要改无关文件。没有明确要求时，不创建或改动构建、测试、部署配置。
5. 完成后说明改了什么、如何验证；若未能运行浏览器检查，明确说明未验证的部分。
6. 不要在文件、示例或输出中写入任何密钥、密码或真实 `.env` 内容。
