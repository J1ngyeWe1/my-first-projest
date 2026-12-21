# 群英列传 | 名著英雄对战

一款原生 HTML、CSS 和 JavaScript 开发的网页游戏，使用 Canvas 2D 绘制画面。包含经典跑酷、名著副本对战、道具商城、本地存档和云端排行榜。

## 在线体验

点击进入：[开始游戏](https://J1ngyeWe1.github.io/my-first-projest/)

## 主要玩法

- **经典跑酷**：躲避障碍、收集金币、购买道具、刷新纪录。
- **副本对战**：操控名著英雄挑战 Boss，释放技能并完成剧本。
- **触屏支持**：支持键盘与手机触屏操作。
- **进度保存**：游戏进度保存在浏览器本地存储中。

## 快捷键

| 模式 | 操作 |
|------|------|
| 跑酷 | `Space` / `↑` 跳跃，`↓` 下蹲，`F` 飞行，`G` 双倍金币 |
| 副本 | `A` / `←`、`D` / `→` 移动，`W` / `↑` 跳跃，`J` / `Space` 攻击，`Q` / `E` 技能 |

## 本地运行

由于项目需要加载相对路径下的 CSS 和 JavaScript，请通过本地静态服务器运行。

```bash
python -m http.server 8000
```

然后在浏览器打开：<http://localhost:8000/>

Windows 用户也可以直接双击 `star_game.bat`。

## 测试

项目提供零依赖回归测试脚本：

```bash
node test-regression.js
```

## 技术栈

- HTML5
- CSS3
- JavaScript
- Canvas 2D
- Web Audio API
- WorkBuddy 云排行榜服务

## 许可证

本项目采用 [MIT License](LICENSE)。


