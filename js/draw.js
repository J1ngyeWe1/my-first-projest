function drawBattle() {
        const w = battleCanvas.width, h = battleCanvas.height;
        battleContext.clearRect(0, 0, w, h);
        drawSceneBackground();

        const p = battle.player;
        // 攻击范围圈（反映真实挥刀命中范围：身体 + 刀延伸）
        const attackReachRadius = PLAYER_BODY_HALF + PLAYER_ATTACK_REACH;
        battleContext.strokeStyle = "rgba(215,243,106,.22)"; battleContext.lineWidth = 1;
        battleContext.setLineDash([6, 6]);
        battleContext.beginPath(); battleContext.arc(p.x, p.y - 40, attackReachRadius, 0, Math.PI * 2); battleContext.stroke();
        battleContext.setLineDash([]);

        // 小怪
        for (const m of battle.mobs) if (m.active && m.hp > 0) drawMob(m);
        // 骑兵（张郃狂暴召唤）
        for (const c of battle.cavalry) drawCavalry(c);
        // 震地波（吕布）：地面扩散的冲击波
        for (const sw of battle.boss.shockwaves) drawShockwave(sw);
        // 赤兔马（吕布）：冲锋的火红战马
        for (const c of battle.boss.chitu) drawChitu(c);
        // 水浒：火烧草料场火焰带（陆谦狂暴，贴地蔓延）
        if (battle.boss && battle.boss.fireBelts) {
          for (const f of battle.boss.fireBelts) drawFireBelt(f);
        }
        // Boss
        if (battle.stage === "boss" && battle.boss.hp > 0) drawBoss(battle.boss);
        // 三英 AI 队友（关羽、张飞）
        for (const a of battle.allies) if (a.hp > 0) drawAlly(a);
        // 玩家（按剧本绘制英雄）
        drawHero(p);
        // 分身（孙悟空身外身 / 宋江梁山兄弟）
        for (const c of (p.clones || [])) if (c.active) {
          if (battle.scenarioId === "zhujiazhuang") drawLiangshanBrother(c);
          else drawSunwukong(c);
        }
        // 水浒：盘陀路迷阵迷雾（栾廷玉狂暴，暗色 overlay）
        if (battle.boss && battle.boss.pantuoluFogActive > 0) drawFogOverlay();

        // —— 受击框调试可视化（hitbox debug，默认隐藏）——
        if (SHOW_HITBOXES) drawHitboxes();

        // 粒子
        for (const pt of battle.particles) {
          if (pt.kind === "spark") { battleContext.globalAlpha = Math.max(0, pt.life / .4); battleContext.fillStyle = pt.color; battleContext.fillRect(pt.x - 2, pt.y - 2, 4, 4); }
          else if (pt.kind === "slash") { battleContext.globalAlpha = Math.max(0, pt.life / .16); battleContext.strokeStyle = pt.crit ? "#ff7862" : "#fff0aa"; battleContext.lineWidth = 3; battleContext.beginPath(); battleContext.moveTo(pt.x, pt.y); battleContext.lineTo(pt.targetX, pt.y - 20); battleContext.stroke(); }
          else if (pt.kind === "flame") { battleContext.globalAlpha = Math.max(0, pt.life / .6); battleContext.fillStyle = pt.color; battleContext.beginPath(); battleContext.arc(pt.x, pt.y, 4 + (0.6 - pt.life) * 6, 0, Math.PI * 2); battleContext.fill(); }
          else if (pt.kind === "ring") { battleContext.globalAlpha = Math.max(0, pt.life / .45); battleContext.strokeStyle = pt.color; battleContext.lineWidth = 4; battleContext.beginPath(); battleContext.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); battleContext.stroke(); }
          else if (pt.kind === "beam") { battleContext.globalAlpha = Math.max(0, pt.life / .35); const g = battleContext.createLinearGradient(pt.x, pt.y, pt.x, pt.y + pt.h); g.addColorStop(0, pt.color); g.addColorStop(1, "rgba(255,255,255,0)"); battleContext.fillStyle = g; battleContext.fillRect(pt.x - pt.w / 2, pt.y, pt.w, pt.h); }
          else if (pt.kind === "glow") { battleContext.globalAlpha = Math.max(0, pt.life / .8); battleContext.fillStyle = pt.color; battleContext.beginPath(); battleContext.arc(pt.x, pt.y, pt.r * (1 - pt.life / .8) + 6, 0, Math.PI * 2); battleContext.fill(); }
        }
        battleContext.globalAlpha = 1;

        // 飘字
        for (const f of battle.floaters) {
          battleContext.globalAlpha = Math.max(0, f.life / .9);
          battleContext.fillStyle = f.levelUp ? "#d7f36a" : f.crit ? "#ff7862" : "#fff0aa";
          battleContext.font = f.levelUp ? "700 18px 'DM Mono', monospace" : "700 15px 'DM Mono', monospace";
          battleContext.textAlign = "center";
          battleContext.fillText(f.text, f.x, f.y);
        }
        battleContext.textAlign = "left";
        battleContext.globalAlpha = 1;
      }

      // ============================================================
      //  场景背景统一入口：按 scenarioId 分发到各专属背景
      // ============================================================
      function drawSceneBackground() {
        const id = battle.scenarioId;
        switch (id) {
          case "hulaoguan":   drawBgHulaoguan(); break;   // 1-3 虎牢关
          case "changban":    drawBgChangban(); break;    // 1-2 长坂坡
          case "chibi":       drawBgChibi(); break;       // 1-4 赤壁鏖战
          case "danao":       drawBgTiangong(); break;    // 2-1 大闹天宫
          case "baigujing":   drawBgBaigujing(); break;   // 2-2 三打白骨精
          case "huoyanshan":  drawBgHuoyanshan(); break;  // 2-3 火焰山
          case "shituoling":  drawBgShituoling(); break;  // 2-4 狮驼岭
          case "jingyanggang": drawBgJingyanggang(); break;  // 3-1 景阳冈
          case "shanshenmiao": drawBgShanshenmiao(); break;  // 3-2 山神庙
          case "zhujiazhuang": drawBgZhujiazhuang(); break;  // 3-3 祝家庄
          case "leitai":       drawBgLeitai(); break;        // 3-4 泰安州擂
          default:            drawBgSishui(); break;      // 1-1 汜水关（默认）
        }
      }

      // —— 1-1 汜水关 · 黄昏战场（关羽温酒斩华雄）——
      function drawBgSishui() {
        const w = battleCanvas.width, h = battleCanvas.height;
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#e8a86a"); sky.addColorStop(.5, "#edc994"); sky.addColorStop(1, "#d9a269");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        battleContext.fillStyle = "rgba(255,176,110,.75)";
        battleContext.beginPath(); battleContext.arc(700, 105, 46, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(255,210,140,.4)";
        battleContext.beginPath(); battleContext.arc(700, 105, 62, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#a97e58";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(120, 235); battleContext.lineTo(290, BATTLE_GROUND); battleContext.lineTo(455, 248); battleContext.lineTo(640, BATTLE_GROUND); battleContext.lineTo(815, 238); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        battleContext.fillStyle = "#8a6746";
        battleContext.beginPath(); battleContext.moveTo(0, 292); battleContext.lineTo(180, 268); battleContext.lineTo(360, 296); battleContext.lineTo(560, 270); battleContext.lineTo(760, 292); battleContext.lineTo(960, 274); battleContext.lineTo(960, BATTLE_GROUND); battleContext.lineTo(0, BATTLE_GROUND); battleContext.fill();
        drawGateTower(720, BATTLE_GROUND);
        battleContext.fillStyle = "#6b4f35"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#59422b"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.strokeStyle = "rgba(24,37,30,.25)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const gx = (i * 173) % w;
          battleContext.beginPath(); battleContext.moveTo(gx, BATTLE_GROUND + 14); battleContext.lineTo(gx + 26, BATTLE_GROUND + 30); battleContext.stroke();
        }
        battleContext.fillStyle = "rgba(24,37,30,.4)";
        for (let i = 0; i < 10; i++) {
          const ax = (i * 211 + 40) % w, ay = BATTLE_GROUND + 18 + (i % 4) * 8;
          battleContext.save(); battleContext.translate(ax, ay); battleContext.rotate(i * 1.3);
          battleContext.fillRect(-8, -1, 16, 2); battleContext.fillRect(-8, -1, 3, 4); battleContext.restore();
        }
      }

      // —— 1-2 长坂坡 · 冷色平原黄昏（赵云七进七出）——
      function drawBgChangban() {
        const w = battleCanvas.width, h = battleCanvas.height;
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#8fb0c4"); sky.addColorStop(.5, "#c4cfd8"); sky.addColorStop(1, "#d9b894");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        battleContext.fillStyle = "rgba(240,235,220,.7)";
        battleContext.beginPath(); battleContext.arc(680, 100, 44, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(230,220,200,.35)";
        battleContext.beginPath(); battleContext.arc(680, 100, 60, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#7a8a78";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(150, 232); battleContext.lineTo(320, BATTLE_GROUND); battleContext.lineTo(500, 244); battleContext.lineTo(680, BATTLE_GROUND); battleContext.lineTo(850, 236); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        battleContext.fillStyle = "#5f6f5e";
        battleContext.beginPath(); battleContext.moveTo(0, 294); battleContext.lineTo(200, 266); battleContext.lineTo(420, 296); battleContext.lineTo(640, 268); battleContext.lineTo(960, 288); battleContext.lineTo(960, BATTLE_GROUND); battleContext.lineTo(0, BATTLE_GROUND); battleContext.fill();
        drawDangyangBridge(150, BATTLE_GROUND);
        battleContext.fillStyle = "#6f6754"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#59523f"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.strokeStyle = "rgba(30,40,35,.25)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const gx = (i * 173) % w;
          battleContext.beginPath(); battleContext.moveTo(gx, BATTLE_GROUND + 14); battleContext.lineTo(gx + 24, BATTLE_GROUND + 30); battleContext.stroke();
        }
        battleContext.fillStyle = "rgba(70,90,60,.5)";
        for (let i = 0; i < 8; i++) {
          const gx = (i * 137 + 60) % w, gy = BATTLE_GROUND + 10 + (i % 3) * 10;
          battleContext.fillRect(gx, gy - 8, 2, 8); battleContext.fillRect(gx + 3, gy - 6, 2, 6);
        }
      }

      // —— 1-3 虎牢关 · 血色黄昏战场（三英战吕布）——
      function drawBgHulaoguan() {
        const w = battleCanvas.width, h = battleCanvas.height;
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#c86a4a"); sky.addColorStop(.5, "#d98a5a"); sky.addColorStop(1, "#b05a3a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        battleContext.fillStyle = "rgba(255,140,90,.8)";
        battleContext.beginPath(); battleContext.arc(640, 100, 50, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(255,180,120,.4)";
        battleContext.beginPath(); battleContext.arc(640, 100, 68, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#8a5a44";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(140, 220); battleContext.lineTo(310, BATTLE_GROUND); battleContext.lineTo(470, 232); battleContext.lineTo(660, BATTLE_GROUND); battleContext.lineTo(830, 226); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        battleContext.fillStyle = "#6a4634";
        battleContext.beginPath(); battleContext.moveTo(0, 296); battleContext.lineTo(190, 260); battleContext.lineTo(400, 298); battleContext.lineTo(620, 262); battleContext.lineTo(960, 290); battleContext.lineTo(960, BATTLE_GROUND); battleContext.lineTo(0, BATTLE_GROUND); battleContext.fill();
        drawGateTower(760, BATTLE_GROUND);
        battleContext.fillStyle = "#6a4430"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#543420"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.strokeStyle = "rgba(40,20,10,.3)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const gx = (i * 173) % w;
          battleContext.beginPath(); battleContext.moveTo(gx, BATTLE_GROUND + 14); battleContext.lineTo(gx + 26, BATTLE_GROUND + 30); battleContext.stroke();
        }
        battleContext.fillStyle = "rgba(255,140,60,.5)";
        for (let i = 0; i < 6; i++) {
          const fx2 = (i * 257 + 80) % w, fy = BATTLE_GROUND + 20 + (i % 3) * 10;
          battleContext.beginPath(); battleContext.arc(fx2, fy, 2, 0, Math.PI * 2); battleContext.fill();
        }
      }

      // —— 1-4 赤壁鏖战 · 长江水寨 + 火攻连环船（周瑜 vs 曹操）——
      function drawBgChibi() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 江天夜色（暖橙，火光冲天）
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#2a2230"); sky.addColorStop(.45, "#6b3a2a"); sky.addColorStop(.8, "#c86a3a"); sky.addColorStop(1, "#e09050");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 江心明月（被火光映红的月亮）
        battleContext.fillStyle = "rgba(255,200,140,.55)";
        battleContext.beginPath(); battleContext.arc(760, 90, 34, 0, Math.PI * 2); battleContext.fill();
        // 远处山影（江北岸）
        battleContext.fillStyle = "#4a3240";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(140, 250); battleContext.lineTo(300, BATTLE_GROUND); battleContext.lineTo(460, 246); battleContext.lineTo(620, BATTLE_GROUND); battleContext.lineTo(800, 252); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        // —— 连环战船（铁索相连，右侧，起火）——
        drawWarship(620, BATTLE_GROUND - 20);
        drawWarship(820, BATTLE_GROUND - 20);
        // —— 江面（战船下方，波光粼粼，火光倒映）——
        const river = battleContext.createLinearGradient(0, BATTLE_GROUND, 0, h);
        river.addColorStop(0, "#8a4a30"); river.addColorStop(.5, "#5a3628"); river.addColorStop(1, "#3a2620");
        battleContext.fillStyle = river; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        // 江面波纹 + 火光倒影
        battleContext.strokeStyle = "rgba(255,170,90,.4)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          const wx2 = (i * 151) % w, wy = BATTLE_GROUND + 14 + (i % 4) * 16;
          battleContext.beginPath(); battleContext.moveTo(wx2, wy); battleContext.quadraticCurveTo(wx2 + 18, wy - 4, wx2 + 36, wy); battleContext.stroke();
        }
        // 岸线
        battleContext.fillStyle = "#6a4a30"; battleContext.fillRect(0, BATTLE_GROUND, w, 5);
        // 火星飞散（战船燃烧的火星）
        battleContext.fillStyle = "rgba(255,150,50,.8)";
        for (let i = 0; i < 12; i++) {
          const ex = (i * 173 + 30) % w, ey = 180 + (i * 53) % 120;
          battleContext.beginPath(); battleContext.arc(ex, ey, 1.5 + (i % 3), 0, Math.PI * 2); battleContext.fill();
        }
      }

      // —— 2-1 大闹天宫 · 天宫云海（孙悟空 vs 哪吒）——
      function drawBgTiangong() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 天宫：金云 + 琉璃蓝紫天
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#3a4a7a"); sky.addColorStop(.5, "#7a6ab0"); sky.addColorStop(1, "#e8b890");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 祥云（金边云朵，漂浮）
        battleContext.fillStyle = "rgba(255,240,210,.85)";
        for (let i = 0; i < 8; i++) {
          const cx = (i * 167 + 40) % w, cy = 60 + (i % 4) * 46;
          battleContext.beginPath(); battleContext.arc(cx, cy, 26, 0, Math.PI * 2); battleContext.fill();
          battleContext.beginPath(); battleContext.arc(cx + 22, cy + 6, 20, 0, Math.PI * 2); battleContext.fill();
          battleContext.beginPath(); battleContext.arc(cx - 20, cy + 8, 18, 0, Math.PI * 2); battleContext.fill();
        }
        // 南天门（白玉牌楼，左侧远景）
        drawNantianmen(150, BATTLE_GROUND);
        // 凌霄殿（金色琉璃屋顶，右侧远景）
        drawLingxiaoDian(780, BATTLE_GROUND);
        // 云海地面（软白云）
        battleContext.fillStyle = "#e8e2d8"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#cfc8bc"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.fillStyle = "rgba(255,250,240,.8)";
        for (let i = 0; i < 10; i++) {
          const cx = (i * 139 + 20) % w, cy = BATTLE_GROUND + 16 + (i % 3) * 14;
          battleContext.beginPath(); battleContext.arc(cx, cy, 18, 0, Math.PI * 2); battleContext.fill();
        }
      }

      // —— 2-2 三打白骨精 · 白虎岭阴森山野（孙悟空 vs 白骨精）——
      function drawBgBaigujing() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 阴森山岭：暗紫夜色 + 惨白月光
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1e1830"); sky.addColorStop(.55, "#3a2a4a"); sky.addColorStop(1, "#5a4658");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 惨白月亮（带月晕）
        battleContext.fillStyle = "rgba(230,230,240,.75)";
        battleContext.beginPath(); battleContext.arc(680, 92, 40, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(200,210,230,.2)";
        battleContext.beginPath(); battleContext.arc(680, 92, 62, 0, Math.PI * 2); battleContext.fill();
        // 嶙峋白骨岭（灰白山石）
        battleContext.fillStyle = "#3a3444";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(130, 210); battleContext.lineTo(240, 250); battleContext.lineTo(340, 190); battleContext.lineTo(470, 250); battleContext.lineTo(610, 210); battleContext.lineTo(760, 250); battleContext.lineTo(880, 220); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        // 嶙峋怪石高光
        battleContext.fillStyle = "#5a5266";
        battleContext.beginPath(); battleContext.moveTo(130, 210); battleContext.lineTo(240, 250); battleContext.lineTo(180, 250); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(340, 190); battleContext.lineTo(470, 250); battleContext.lineTo(400, 250); battleContext.closePath(); battleContext.fill();
        // 枯树（阴森枯枝）
        drawDeadTree(820, BATTLE_GROUND);
        drawDeadTree(100, BATTLE_GROUND);
        // 地面（阴冷土）
        battleContext.fillStyle = "#3a3640"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#2c2830"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 森森鬼火（漂浮）
        battleContext.fillStyle = "rgba(160,220,160,.6)";
        for (let i = 0; i < 7; i++) {
          const gx = (i * 197 + 60) % w, gy = BATTLE_GROUND + 30 + (i % 3) * 16;
          battleContext.beginPath(); battleContext.arc(gx, gy, 3, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "rgba(160,220,160,.25)";
          battleContext.beginPath(); battleContext.arc(gx, gy, 7, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "rgba(160,220,160,.6)";
        }
      }

      // —— 2-3 火焰山 · 烈焰戈壁（孙悟空 vs 牛魔王）——
      function drawBgHuoyanshan() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 烈焰灼天：橙红火云
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#3a1a14"); sky.addColorStop(.5, "#a83a1e"); sky.addColorStop(1, "#e8722a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 火红的太阳（或熔岩之眼）
        battleContext.fillStyle = "rgba(255,120,40,.9)";
        battleContext.beginPath(); battleContext.arc(680, 90, 48, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(255,170,80,.45)";
        battleContext.beginPath(); battleContext.arc(680, 90, 66, 0, Math.PI * 2); battleContext.fill();
        // 火焰山（锯齿状山体，顶部喷火）
        battleContext.fillStyle = "#5a2a18";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(150, 200); battleContext.lineTo(260, 150); battleContext.lineTo(360, 210); battleContext.lineTo(500, 160); battleContext.lineTo(620, 220); battleContext.lineTo(760, 170); battleContext.lineTo(880, 230); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        // 山顶火焰
        battleContext.fillStyle = "rgba(255,150,40,.85)";
        battleContext.beginPath(); battleContext.moveTo(230, 150); battleContext.lineTo(260, 96); battleContext.lineTo(290, 150); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(470, 160); battleContext.lineTo(500, 102); battleContext.lineTo(530, 160); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(730, 170); battleContext.lineTo(760, 110); battleContext.lineTo(790, 170); battleContext.closePath(); battleContext.fill();
        // 熔岩裂纹（山体发光的裂缝）
        battleContext.strokeStyle = "rgba(255,140,50,.7)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const lx = 80 + i * 140;
          battleContext.beginPath(); battleContext.moveTo(lx, 250); battleContext.lineTo(lx + 20, 280); battleContext.lineTo(lx + 8, 310); battleContext.stroke();
        }
        // 地面（焦黑戈壁 + 熔岩裂缝）
        battleContext.fillStyle = "#4a2418"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#33160e"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.strokeStyle = "rgba(255,120,40,.8)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const lx = (i * 173 + 40) % w;
          battleContext.beginPath(); battleContext.moveTo(lx, BATTLE_GROUND + 8); battleContext.lineTo(lx + 14, BATTLE_GROUND + 22); battleContext.lineTo(lx + 6, BATTLE_GROUND + 34); battleContext.stroke();
        }
        // 火星四溅
        battleContext.fillStyle = "rgba(255,140,50,.8)";
        for (let i = 0; i < 10; i++) {
          const ex = (i * 131 + 25) % w, ey = BATTLE_GROUND + 40 + (i % 4) * 18;
          battleContext.beginPath(); battleContext.arc(ex, ey, 2, 0, Math.PI * 2); battleContext.fill();
        }
      }

      // —— 2-4 狮驼岭 · 妖雾狮驼洞（孙悟空 vs 大鹏金翅雕）——
      function drawBgShituoling() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 妖雾弥漫：暗绿紫 + 阴森黄雾
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1a2018"); sky.addColorStop(.5, "#3a4030"); sky.addColorStop(1, "#6a6a3a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 妖雾（黄色毒雾层）
        battleContext.fillStyle = "rgba(200,200,120,.18)";
        for (let i = 0; i < 5; i++) {
          const fx2 = (i * 203 + 30) % w, fy = 100 + (i % 3) * 60;
          battleContext.beginPath(); battleContext.arc(fx2, fy, 70, 0, Math.PI * 2); battleContext.fill();
        }
        // 狮驼洞（右侧山壁洞窟）
        drawShituoDong(830, BATTLE_GROUND);
        // 嶙峋山壁（左/中）
        battleContext.fillStyle = "#3a3a2c";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(140, 220); battleContext.lineTo(280, 250); battleContext.lineTo(420, 200); battleContext.lineTo(560, 250); battleContext.lineTo(660, 210); battleContext.lineTo(760, BATTLE_GROUND); battleContext.fill();
        // 妖气冲天（洞窟上方绿色妖气柱）
        battleContext.fillStyle = "rgba(140,200,120,.25)";
        battleContext.beginPath(); battleContext.moveTo(780, 200); battleContext.lineTo(840, 60); battleContext.lineTo(900, 200); battleContext.closePath(); battleContext.fill();
        // 地面（乱石地）
        battleContext.fillStyle = "#4a4634"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#38331f"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 乱石
        battleContext.fillStyle = "rgba(30,40,30,.5)";
        for (let i = 0; i < 10; i++) {
          const rx = (i * 149 + 30) % w, ry = BATTLE_GROUND + 14 + (i % 3) * 16;
          battleContext.beginPath(); battleContext.arc(rx, ry, 4 + (i % 3) * 2, 0, Math.PI * 2); battleContext.fill();
        }
      }

      // —— 3-1 景阳冈 · 密林乱石冈，暮色昏黄，林间透光（武松打虎）——
      function drawBgJingyanggang() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 暮色昏黄天空
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#6a7a4a"); sky.addColorStop(.5, "#9a8a5a"); sky.addColorStop(1, "#c8a05a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 昏黄落日
        battleContext.fillStyle = "rgba(240,190,110,.85)";
        battleContext.beginPath(); battleContext.arc(720, 96, 40, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(240,200,120,.4)";
        battleContext.beginPath(); battleContext.arc(720, 96, 56, 0, Math.PI * 2); battleContext.fill();
        // 密林远山（深绿）
        battleContext.fillStyle = "#2e4a2e";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(120, 210); battleContext.lineTo(260, 250); battleContext.lineTo(400, 200); battleContext.lineTo(560, 246); battleContext.lineTo(720, 210); battleContext.lineTo(880, 240); battleContext.lineTo(960, BATTLE_GROUND); battleContext.closePath(); battleContext.fill();
        // 树冠层次（密林）
        battleContext.fillStyle = "#3a5a36";
        for (let i = 0; i < 8; i++) {
          const tx = 40 + i * 130, ty = 150 + (i % 3) * 50;
          battleContext.beginPath(); battleContext.arc(tx, ty, 40, 0, Math.PI * 2); battleContext.fill();
          battleContext.beginPath(); battleContext.arc(tx + 34, ty + 16, 32, 0, Math.PI * 2); battleContext.fill();
          battleContext.beginPath(); battleContext.arc(tx - 30, ty + 18, 30, 0, Math.PI * 2); battleContext.fill();
        }
        // 林间透光（昏黄光柱）
        battleContext.fillStyle = "rgba(240,210,140,.16)";
        for (let i = 0; i < 5; i++) {
          const bx = 140 + i * 180;
          battleContext.beginPath(); battleContext.moveTo(bx, 120); battleContext.lineTo(bx + 30, 280); battleContext.lineTo(bx + 8, 280); battleContext.closePath(); battleContext.fill();
        }
        // 乱石冈地面
        battleContext.fillStyle = "#6a5a42"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#57482f"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 乱石（散落冈石）
        battleContext.fillStyle = "#8a7a5c";
        for (let i = 0; i < 12; i++) {
          const rx = (i * 157 + 30) % w, ry = BATTLE_GROUND + 12 + (i % 4) * 14;
          battleContext.beginPath(); battleContext.ellipse(rx, ry, 12 + (i % 3) * 6, 7 + (i % 2) * 3, 0, 0, Math.PI * 2); battleContext.fill();
          battleContext.strokeStyle = "rgba(40,32,20,.4)"; battleContext.lineWidth = 1; battleContext.stroke();
        }
        // 枯草
        battleContext.strokeStyle = "rgba(90,70,40,.6)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 9; i++) {
          const gx = (i * 197 + 20) % w, gy = BATTLE_GROUND + 16 + (i % 3) * 8;
          battleContext.beginPath(); battleContext.moveTo(gx, gy); battleContext.lineTo(gx - 4, gy - 14); battleContext.stroke();
          battleContext.beginPath(); battleContext.moveTo(gx + 5, gy); battleContext.lineTo(gx + 9, gy - 12); battleContext.stroke();
        }
      }

      // —— 3-2 山神庙 · 雪夜蓝灰 + 漫天飞雪 + 草料场火光（林冲）——
      function drawBgShanshenmiao() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 雪夜蓝灰天空
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1a2434"); sky.addColorStop(.55, "#2e3a4e"); sky.addColorStop(1, "#46546a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 冷月
        battleContext.fillStyle = "rgba(220,230,240,.7)";
        battleContext.beginPath(); battleContext.arc(180, 80, 30, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(200,215,230,.25)";
        battleContext.beginPath(); battleContext.arc(180, 80, 46, 0, Math.PI * 2); battleContext.fill();
        // 远景草料场火光（红橙，冷暖对比，右侧）
        const fireGlow = battleContext.createRadialGradient(840, 150, 10, 840, 150, 130);
        fireGlow.addColorStop(0, "rgba(255,170,70,.9)"); fireGlow.addColorStop(.5, "rgba(230,110,40,.5)"); fireGlow.addColorStop(1, "rgba(200,80,30,0)");
        battleContext.fillStyle = fireGlow;
        battleContext.beginPath(); battleContext.arc(840, 150, 130, 0, Math.PI * 2); battleContext.fill();
        // 草料场火焰
        battleContext.fillStyle = "rgba(255,150,50,.9)";
        battleContext.beginPath(); battleContext.moveTo(820, 210); battleContext.lineTo(840, 120); battleContext.lineTo(860, 210); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(850, 220); battleContext.lineTo(870, 140); battleContext.lineTo(890, 220); battleContext.closePath(); battleContext.fill();
        // 残破山神庙剪影（左侧）
        drawShanshenmiao(120, BATTLE_GROUND);
        // 雪地地面（蓝灰）
        battleContext.fillStyle = "#4a5668"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#3a4456"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 雪地起伏
        battleContext.fillStyle = "#5a6678";
        battleContext.beginPath(); battleContext.ellipse(400, BATTLE_GROUND + 20, 140, 12, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.ellipse(720, BATTLE_GROUND + 30, 160, 10, 0, 0, Math.PI * 2); battleContext.fill();
        // 漫天飞雪
        battleContext.fillStyle = "rgba(240,246,252,.85)";
        for (let i = 0; i < 60; i++) {
          const sx = (i * 149 + 30) % w, sy = (i * 53 + 10) % h;
          battleContext.beginPath(); battleContext.arc(sx, sy, 1.5 + (i % 3), 0, Math.PI * 2); battleContext.fill();
        }
      }

      // 辅助：残破山神庙剪影
      function drawShanshenmiao(gx, ground) {
        battleContext.save();
        battleContext.fillStyle = "#1e2634";
        // 残破庙墙
        battleContext.fillRect(gx - 70, ground - 80, 140, 80);
        // 残破屋顶（缺角，倾斜）
        battleContext.beginPath(); battleContext.moveTo(gx - 82, ground - 80); battleContext.lineTo(gx - 10, ground - 130); battleContext.lineTo(gx + 60, ground - 82); battleContext.lineTo(gx + 40, ground - 80); battleContext.closePath(); battleContext.fill();
        // 庙门（残破洞口）
        battleContext.fillStyle = "#0e121a";
        battleContext.beginPath(); battleContext.moveTo(gx - 24, ground); battleContext.lineTo(gx - 24, ground - 44); battleContext.arc(gx, ground - 44, 24, Math.PI, 0); battleContext.lineTo(gx + 24, ground); battleContext.closePath(); battleContext.fill();
        // 断墙残砖
        battleContext.fillStyle = "#2a3446";
        battleContext.fillRect(gx - 70, ground - 20, 26, 20); battleContext.fillRect(gx + 48, ground - 16, 22, 16);
        battleContext.restore();
      }

      // —— 3-3 祝家庄 · 夜色山寨，旌旗鹿砦，土黄/赭防御工事（宋江）——
      function drawBgZhujiazhuang() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 夜色天空
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1a1820"); sky.addColorStop(.6, "#2e2830"); sky.addColorStop(1, "#4a3a2c");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 夜月（被云雾半遮）
        battleContext.fillStyle = "rgba(230,220,200,.55)";
        battleContext.beginPath(); battleContext.arc(760, 86, 32, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(40,34,44,.3)";
        battleContext.beginPath(); battleContext.arc(745, 80, 22, 0, Math.PI * 2); battleContext.fill();
        // 山寨围墙（土黄/赭色防御工事）
        battleContext.fillStyle = "#8a6a42";
        battleContext.fillRect(0, 210, w, 26);
        battleContext.strokeStyle = "#5c4428"; battleContext.lineWidth = 2; battleContext.strokeRect(0, 210, w, 26);
        // 墙垛（雉堞）
        battleContext.fillStyle = "#8a6a42";
        for (let i = 0; i < 24; i++) {
          battleContext.fillRect(i * 42, 200, 20, 10);
        }
        // 鹿砦（尖木桩，防御）
        battleContext.fillStyle = "#5c4428";
        for (let i = 0; i < 10; i++) {
          const px = 30 + i * 100;
          battleContext.beginPath(); battleContext.moveTo(px, 236); battleContext.lineTo(px + 6, 196); battleContext.lineTo(px + 12, 236); battleContext.closePath(); battleContext.fill();
        }
        // 旌旗（祝家庄旗，土黄底红字）
        for (let i = 0; i < 4; i++) {
          drawZhujiaBanner(150 + i * 220, 200);
        }
        // 盘陀路（蜿蜒土路）
        battleContext.fillStyle = "#6a5a3a"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#57482f"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        battleContext.strokeStyle = "rgba(80,66,40,.8)"; battleContext.lineWidth = 14;
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND + 40); battleContext.quadraticCurveTo(240, BATTLE_GROUND + 10, 480, BATTLE_GROUND + 46); battleContext.quadraticCurveTo(720, BATTLE_GROUND + 70, 960, BATTLE_GROUND + 30); battleContext.stroke();
        // 夜色灯火（山寨火把）
        battleContext.fillStyle = "rgba(255,170,70,.9)";
        for (let i = 0; i < 5; i++) {
          const fx2 = 60 + i * 210;
          battleContext.beginPath(); battleContext.arc(fx2, 190, 4, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "rgba(255,170,70,.3)";
          battleContext.beginPath(); battleContext.arc(fx2, 190, 12, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "rgba(255,170,70,.9)";
        }
      }

      // 辅助：祝家庄旌旗
      function drawZhujiaBanner(bx, by) {
        battleContext.save();
        battleContext.strokeStyle = "#4a3420"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(bx, by); battleContext.lineTo(bx, by - 34); battleContext.stroke();
        battleContext.fillStyle = "#c9a23a";
        battleContext.beginPath();
        battleContext.moveTo(bx, by - 34);
        battleContext.quadraticCurveTo(bx + 22, by - 30, bx + 34, by - 24);
        battleContext.lineTo(bx, by - 20);
        battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#8a2a20";
        battleContext.font = "bold 10px serif"; battleContext.textAlign = "center";
        battleContext.fillText("祝", bx + 12, by - 23);
        battleContext.textAlign = "left";
        battleContext.restore();
      }

      // —— 3-4 泰安州擂 · 市井彩旗擂台，暖黄灯火，人潮剪影（燕青）——
      function drawBgLeitai() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 暖黄市井夜空
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#2a2230"); sky.addColorStop(.6, "#5a3a2a"); sky.addColorStop(1, "#a86a3a");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 暖黄灯火（悬挂灯笼）
        for (let i = 0; i < 8; i++) {
          const lx = 60 + i * 120, ly = 70 + (i % 3) * 40;
          battleContext.fillStyle = "rgba(255,190,90,.9)";
          battleContext.beginPath(); battleContext.arc(lx, ly, 8, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "rgba(255,190,90,.25)";
          battleContext.beginPath(); battleContext.arc(lx, ly, 22, 0, Math.PI * 2); battleContext.fill();
        }
        // 擂台（木质高台）
        battleContext.fillStyle = "#6a4a2a";
        battleContext.fillRect(160, BATTLE_GROUND - 40, w - 320, 40);
        battleContext.strokeStyle = "#3f2f1a"; battleContext.lineWidth = 3; battleContext.strokeRect(160, BATTLE_GROUND - 40, w - 320, 40);
        // 擂台木板纹
        battleContext.strokeStyle = "rgba(40,28,14,.5)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          const sx = 180 + i * 80;
          battleContext.beginPath(); battleContext.moveTo(sx, BATTLE_GROUND - 40); battleContext.lineTo(sx, BATTLE_GROUND); battleContext.stroke();
        }
        // 擂台彩旗（市井彩旗，五彩）
        const flagColors = ["#c0392b", "#2a7a5a", "#c8a23a", "#4a5a8a", "#a04a8a"];
        for (let i = 0; i < 8; i++) {
          drawCaiqi(170 + i * 90, BATTLE_GROUND - 40, flagColors[i % flagColors.length]);
        }
        // 围观人潮剪影（前景，暗色）
        battleContext.fillStyle = "#241c1e";
        for (let i = 0; i < 20; i++) {
          const px = i * 52, ph = 34 + (i % 4) * 8;
          battleContext.beginPath(); battleContext.arc(px, BATTLE_GROUND + 18, 12, Math.PI, 0); battleContext.fill();
          battleContext.fillRect(px - 12, BATTLE_GROUND + 18, 24, ph);
        }
        // 地面（市集地面，暖黄）
        battleContext.fillStyle = "#7a5a3a"; battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#5c4428"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 人群喝彩飘带（彩带）
        battleContext.strokeStyle = "rgba(220,60,50,.5)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const bx = (i * 233 + 40) % w;
          battleContext.beginPath(); battleContext.moveTo(bx, 120); battleContext.quadraticCurveTo(bx + 20, 160, bx + 8, 200); battleContext.stroke();
        }
      }

      // 辅助：市井彩旗（三角小旗串）
      function drawCaiqi(bx, by, color) {
        battleContext.save();
        battleContext.strokeStyle = "#4a3420"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(bx, by); battleContext.lineTo(bx, by - 26); battleContext.stroke();
        battleContext.fillStyle = color;
        battleContext.beginPath();
        battleContext.moveTo(bx, by - 26);
        battleContext.lineTo(bx + 16, by - 22);
        battleContext.lineTo(bx, by - 18);
        battleContext.closePath(); battleContext.fill();
        battleContext.restore();
      }

      // 辅助：赤壁战船（连环船，起火）
      function drawWarship(sx, sy) {
        battleContext.save();
        battleContext.fillStyle = "#4a3020";
        battleContext.beginPath(); battleContext.roundRect(sx - 70, sy - 26, 140, 30, 6); battleContext.fill();
        battleContext.strokeStyle = "#2a1a10"; battleContext.lineWidth = 2; battleContext.stroke();
        // 船舱（起火）
        battleContext.fillStyle = "#6b4a2a";
        battleContext.fillRect(sx - 40, sy - 52, 80, 26);
        battleContext.fillStyle = "rgba(255,150,50,.9)";
        battleContext.beginPath(); battleContext.moveTo(sx - 36, sy - 52); battleContext.lineTo(sx - 18, sy - 78); battleContext.lineTo(sx, sy - 52); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(sx + 6, sy - 52); battleContext.lineTo(sx + 26, sy - 84); battleContext.lineTo(sx + 46, sy - 52); battleContext.closePath(); battleContext.fill();
        // 桅杆
        battleContext.strokeStyle = "#2a1a10"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(sx, sy - 26); battleContext.lineTo(sx, sy - 84); battleContext.stroke();
        // 铁索相连（连环船意象）
        battleContext.strokeStyle = "#8a7a5a"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(sx - 70, sy - 6); battleContext.lineTo(sx - 110, sy - 6); battleContext.stroke();
        battleContext.restore();
      }

      // 辅助：南天门（白玉牌楼）
      function drawNantianmen(gx, ground) {
        battleContext.save();
        // 白玉柱
        battleContext.fillStyle = "#e8e4dc";
        battleContext.fillRect(gx - 30, ground - 120, 14, 120);
        battleContext.fillRect(gx + 16, ground - 120, 14, 120);
        battleContext.strokeStyle = "#b8b2a6"; battleContext.lineWidth = 1; battleContext.strokeRect(gx - 30, ground - 120, 14, 120); battleContext.strokeRect(gx + 16, ground - 120, 14, 120);
        // 牌楼横梁
        battleContext.fillStyle = "#d8cfa8";
        battleContext.fillRect(gx - 40, ground - 136, 80, 16);
        battleContext.strokeStyle = "#a89a6a"; battleContext.strokeRect(gx - 40, ground - 136, 80, 16);
        // 金顶
        battleContext.fillStyle = "#e0b840";
        battleContext.beginPath(); battleContext.moveTo(gx - 46, ground - 136); battleContext.lineTo(gx, ground - 164); battleContext.lineTo(gx + 46, ground - 136); battleContext.closePath(); battleContext.fill();
        // 牌匾「南天门」
        battleContext.fillStyle = "#8a2a20";
        battleContext.fillRect(gx - 24, ground - 132, 48, 12);
        battleContext.fillStyle = "#f0e0b0"; battleContext.font = "bold 9px serif"; battleContext.textAlign = "center";
        battleContext.fillText("南天门", gx, ground - 122);
        battleContext.textAlign = "left";
        battleContext.restore();
      }

      // 辅助：凌霄殿（金色琉璃大殿）
      function drawLingxiaoDian(gx, ground) {
        battleContext.save();
        // 殿身
        battleContext.fillStyle = "#c8a86a";
        battleContext.fillRect(gx - 70, ground - 100, 140, 100);
        battleContext.strokeStyle = "#8a6a3a"; battleContext.lineWidth = 2; battleContext.strokeRect(gx - 70, ground - 100, 140, 100);
        // 殿柱
        battleContext.fillStyle = "#a02820";
        battleContext.fillRect(gx - 58, ground - 90, 8, 90);
        battleContext.fillRect(gx + 50, ground - 90, 8, 90);
        // 金色琉璃顶（多层飞檐）
        battleContext.fillStyle = "#e0b840";
        battleContext.beginPath(); battleContext.moveTo(gx - 84, ground - 100); battleContext.lineTo(gx, ground - 140); battleContext.lineTo(gx + 84, ground - 100); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#f0d060";
        battleContext.beginPath(); battleContext.moveTo(gx - 60, ground - 100); battleContext.lineTo(gx, ground - 124); battleContext.lineTo(gx + 60, ground - 100); battleContext.closePath(); battleContext.fill();
        // 殿顶宝珠
        battleContext.fillStyle = "#f0d060";
        battleContext.beginPath(); battleContext.arc(gx, ground - 146, 6, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
      }

      // 辅助：枯树（白骨岭阴森枯枝）
      function drawDeadTree(tx, ground) {
        battleContext.save();
        battleContext.strokeStyle = "#241c20"; battleContext.lineWidth = 4; battleContext.lineCap = "round";
        battleContext.beginPath(); battleContext.moveTo(tx, ground); battleContext.lineTo(tx, ground - 70); battleContext.stroke();
        battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(tx, ground - 50); battleContext.lineTo(tx - 22, ground - 78); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(tx, ground - 42); battleContext.lineTo(tx + 20, ground - 70); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(tx, ground - 60); battleContext.lineTo(tx - 14, ground - 90); battleContext.stroke();
        battleContext.restore();
      }

      // 辅助：狮驼洞（山壁洞窟）
      function drawShituoDong(gx, ground) {
        battleContext.save();
        // 山壁
        battleContext.fillStyle = "#3a3a2c";
        battleContext.beginPath(); battleContext.moveTo(gx - 120, ground); battleContext.lineTo(gx - 40, ground - 160); battleContext.lineTo(gx + 60, ground - 170); battleContext.lineTo(gx + 120, ground); battleContext.closePath(); battleContext.fill();
        // 洞窟口（黑洞，妖气）
        battleContext.fillStyle = "#120e10";
        battleContext.beginPath(); battleContext.moveTo(gx - 46, ground); battleContext.lineTo(gx - 30, ground - 90); battleContext.arc(gx, ground - 90, 30, Math.PI, 0); battleContext.lineTo(gx + 30, ground); battleContext.closePath(); battleContext.fill();
        // 洞口獠牙（石笋）
        battleContext.fillStyle = "#4a4a3a";
        battleContext.beginPath(); battleContext.moveTo(gx - 30, ground - 80); battleContext.lineTo(gx - 24, ground - 60); battleContext.lineTo(gx - 16, ground - 82); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(gx + 16, ground - 82); battleContext.lineTo(gx + 24, ground - 60); battleContext.lineTo(gx + 30, ground - 80); battleContext.closePath(); battleContext.fill();
        // 洞内幽光（绿色妖眼）
        battleContext.fillStyle = "rgba(160,220,120,.8)";
        battleContext.beginPath(); battleContext.arc(gx - 14, ground - 70, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(gx + 14, ground - 70, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
      }

      // 绘制汜水关城楼（关隘背景）
      function drawGateTower(gx, ground) {
        battleContext.save();
        // 城墙（土黄色夯土墙）
        battleContext.fillStyle = "#b8925c";
        battleContext.fillRect(gx - 90, ground - 150, 180, 150);
        battleContext.strokeStyle = "#7a5c38"; battleContext.lineWidth = 2;
        battleContext.strokeRect(gx - 90, ground - 150, 180, 150);
        // 城砖纹理
        battleContext.strokeStyle = "rgba(122,92,56,.6)"; battleContext.lineWidth = 1;
        for (let r = 0; r < 4; r++) { battleContext.beginPath(); battleContext.moveTo(gx - 90, ground - 120 + r * 30); battleContext.lineTo(gx + 90, ground - 120 + r * 30); battleContext.stroke(); }
        for (let c = 0; c < 5; c++) { battleContext.beginPath(); battleContext.moveTo(gx - 90 + c * 36, ground - 150); battleContext.lineTo(gx - 90 + c * 36, ground); battleContext.stroke(); }
        // 城楼（木构敌楼）
        battleContext.fillStyle = "#7a4a2e";
        battleContext.fillRect(gx - 60, ground - 196, 120, 46);
        battleContext.strokeStyle = "#4a2f1d"; battleContext.lineWidth = 2;
        battleContext.strokeRect(gx - 60, ground - 196, 120, 46);
        // 楼顶（庑殿顶）
        battleContext.fillStyle = "#3f5a3a";
        battleContext.beginPath(); battleContext.moveTo(gx - 72, ground - 196); battleContext.lineTo(gx, ground - 238); battleContext.lineTo(gx + 72, ground - 196); battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#2f4630"; battleContext.stroke();
        // 城门洞
        battleContext.fillStyle = "#3a2a1a";
        battleContext.beginPath(); battleContext.moveTo(gx - 28, ground); battleContext.lineTo(gx - 28, ground - 60); battleContext.arc(gx, ground - 60, 28, Math.PI, 0); battleContext.lineTo(gx + 28, ground); battleContext.closePath(); battleContext.fill();
        // 城楼上的旌旗
        drawBanner(gx - 40, ground - 238, "#c0392b");
        drawBanner(gx + 40, ground - 238, "#c0392b");
        battleContext.restore();
      }
      function drawBanner(bx, by, color) {
        battleContext.save();
        battleContext.strokeStyle = "#4a2f1d"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(bx, by); battleContext.lineTo(bx, by - 34); battleContext.stroke();
        battleContext.fillStyle = color;
        battleContext.beginPath();
        battleContext.moveTo(bx, by - 34);
        battleContext.quadraticCurveTo(bx + 22, by - 30, bx + 34, by - 24);
        battleContext.lineTo(bx, by - 20);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#8a2a20"; battleContext.lineWidth = 1;
        battleContext.beginPath(); battleContext.moveTo(bx, by - 34); battleContext.quadraticCurveTo(bx + 22, by - 30, bx + 34, by - 24); battleContext.stroke();
        battleContext.restore();
      }

      // 绘制当阳桥（长坂坡远景木桥）
      function drawDangyangBridge(bx, ground) {
        battleContext.save();
        // 桥面（木桥，横跨）
        battleContext.fillStyle = "#6b5236";
        battleContext.beginPath(); battleContext.roundRect(bx - 70, ground - 46, 140, 14, 3); battleContext.fill();
        battleContext.strokeStyle = "#3f2f1a"; battleContext.lineWidth = 2; battleContext.stroke();
        // 桥板缝隙
        battleContext.strokeStyle = "rgba(24,20,14,.4)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          const sx = bx - 58 + i * 28;
          battleContext.beginPath(); battleContext.moveTo(sx, ground - 46); battleContext.lineTo(sx, ground - 32); battleContext.stroke();
        }
        // 桥栏
        battleContext.strokeStyle = "#6b5236"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(bx - 66, ground - 46); battleContext.lineTo(bx - 66, ground - 60); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(bx + 66, ground - 46); battleContext.lineTo(bx + 66, ground - 60); battleContext.stroke();
        battleContext.strokeStyle = "#6b5236"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(bx - 66, ground - 58); battleContext.lineTo(bx + 66, ground - 58); battleContext.stroke();
        // 桥墩
        battleContext.fillStyle = "#4a3a28";
        battleContext.fillRect(bx - 70, ground - 14, 10, 14);
        battleContext.fillRect(bx + 60, ground - 14, 10, 14);
        // 桥头旗
        battleContext.strokeStyle = "#3f2f1a"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(bx + 66, ground - 60); battleContext.lineTo(bx + 66, ground - 82); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath();
        battleContext.moveTo(bx + 66, ground - 82);
        battleContext.quadraticCurveTo(bx + 82, ground - 78, bx + 90, ground - 72);
        battleContext.lineTo(bx + 66, ground - 70);
        battleContext.closePath(); battleContext.fill();
        battleContext.restore();
      }

      // ============================================================
      //  写实立绘可动骨架（所有角色复用）
      //  提供：人体比例锚点、攻击三段动画曲线、关节肢体绘制
      // ============================================================

      // 攻击三段曲线：0→1→0，由 attacking 计时驱动（t 为 0..1 的衰减进度）
      // 返回 {windup, strike, follow} 三个权重，供躯干前倾/手臂挥动/弓步使用
      function attackPhases(p) {
        if (!p || !(p.attacking > 0)) return { windup: 0, strike: 0, follow: 0, t: 0 };
        const t = p.attacking;                 // 剩余时间
        const dur = p.attackDur || 0.18;       // 总时长（玩家挥刀）
        const k = 1 - t / dur;                 // 0..1 进度
        // 三段：起手(0~.3) 蓄力后仰 → 挥出(.3~.6) 前冲劈砍 → 收式(.6~1) 回位
        const windup = Math.max(0, Math.sin(k / 0.3 * Math.PI));   // 起手蓄力
        const strike = Math.max(0, Math.sin((k - 0.3) / 0.3 * Math.PI)); // 挥出
        const follow = Math.max(0, Math.sin((k - 0.6) / 0.4 * Math.PI)); // 收式
        return { windup, strike, follow, t: k };
      }

      // 画椭圆肢体（上臂/小臂/大腿/小腿），带轮廓，用于可动关节
      function limb(cx, cy, len, ang, thick, fill, stroke) {
        battleContext.save();
        battleContext.translate(cx, cy);
        battleContext.rotate(ang);
        battleContext.fillStyle = fill;
        battleContext.strokeStyle = stroke || "#18251e";
        battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.ellipse(0, -len / 2, thick / 2, len / 2, 0, 0, Math.PI * 2);
        battleContext.fill(); battleContext.stroke();
        battleContext.restore();
      }

      // 画真实人脸（写实立绘：脸型 + 五官 + 表情），返回供后续叠加
      // 参数：cx,cy 脸中心；faceW 脸宽；skin 肤色；mood 表情（'idle'|'angry'|'fierce'）
      function face(cx, cy, faceW, skin, mood) {
        const h = faceW * 1.28;
        battleContext.save();
        // 脸型（略长椭圆，下巴收窄）
        battleContext.fillStyle = skin;
        battleContext.beginPath();
        battleContext.moveTo(cx - faceW / 2, cy - h * .1);
        battleContext.quadraticCurveTo(cx - faceW / 2, cy + h * .55, cx, cy + h * .62);
        battleContext.quadraticCurveTo(cx + faceW / 2, cy + h * .55, cx + faceW / 2, cy - h * .1);
        battleContext.quadraticCurveTo(cx, cy - h * .5, cx - faceW / 2, cy - h * .1);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5; battleContext.stroke();
        // 眉（怒目则上扬、专注则平）
        const browY = cy - h * .12;
        const browAng = mood === "angry" || mood === "fierce" ? -0.35 : 0.08;
        battleContext.strokeStyle = "#2a1a10"; battleContext.lineWidth = 2.2;
        battleContext.beginPath(); battleContext.moveTo(cx - faceW * .32, browY + browAng * 4); battleContext.quadraticCurveTo(cx - faceW * .12, browY - browAng * 6, cx - faceW * .02, browY); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(cx + faceW * .32, browY + browAng * 4); battleContext.quadraticCurveTo(cx + faceW * .12, browY - browAng * 6, cx + faceW * .02, browY); battleContext.stroke();
        // 眼（怒目圆睁或专注微睁）
        const eyeY = cy - h * .02;
        const eyeH = mood === "angry" ? 3.2 : 2.2;
        battleContext.fillStyle = "#fff";
        battleContext.beginPath(); battleContext.ellipse(cx - faceW * .16, eyeY, 3.2, eyeH, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.ellipse(cx + faceW * .16, eyeY, 3.2, eyeH, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#1a1208";
        battleContext.beginPath(); battleContext.arc(cx - faceW * .16, eyeY, 1.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(cx + faceW * .16, eyeY, 1.5, 0, Math.PI * 2); battleContext.fill();
        // 鼻
        battleContext.strokeStyle = "rgba(24,37,30,.55)"; battleContext.lineWidth = 1.4;
        battleContext.beginPath(); battleContext.moveTo(cx, cy - h * .02); battleContext.lineTo(cx - 1.5, cy + h * .16); battleContext.lineTo(cx + 1, cy + h * .18); battleContext.stroke();
        // 嘴（怒则抿紧/怒喝）
        if (mood === "angry" || mood === "fierce") {
          battleContext.fillStyle = "#7a2a1a";
          battleContext.beginPath(); battleContext.ellipse(cx, cy + h * .34, 4, 3, 0, 0, Math.PI * 2); battleContext.fill();
        } else {
          battleContext.strokeStyle = "rgba(120,42,26,.7)"; battleContext.lineWidth = 1.5;
          battleContext.beginPath(); battleContext.moveTo(cx - 3, cy + h * .32); battleContext.quadraticCurveTo(cx, cy + h * .36, cx + 3, cy + h * .32); battleContext.stroke();
        }
        battleContext.restore();
      }

      // 英雄绘制统一入口（按剧本分发）
      function drawHero(p) {
        const id = battle.scenarioId;
        if (id === "changban") drawZhaoyun(p);
        else if (id === "hulaoguan") drawLiubei(p);
        else if (id === "chibi") drawZhouyu(p);
        else if (id === "danao" || id === "huoyanshan" || id === "shituoling") drawSunwukong(p);
        else if (id === "baigujing") drawSunwukong(p);
        else if (id === "jingyanggang") drawWusong(p);
        else if (id === "shanshenmiao") drawLinchong(p);
        else if (id === "zhujiazhuang") drawSongjiang(p);
        else if (id === "leitai") drawYanqing(p);
        else drawGuanyu(p);
      }

      // 三英 AI 队友绘制（关羽 → drawGuanyu，张飞 → drawZhangfei）
      function drawAlly(a) {
        if (a.name === "张飞") drawZhangfei(a);
        else drawGuanyu(a);
      }

      // 孙悟空：齐天大圣，金箍棒 + 虎皮裙 + 凤翅紫金冠（大闹天宫/火焰山/狮驼岭/三打白骨精）
      function drawSunwukong(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 7) * 1.5;
        const ph = attackPhases(p);
        const moving = Math.abs(p.moveDir || 0) > 0;
        // 猴性灵动：攻击时低伏前冲，棍子横扫/劈下
        const lean = ph.strike * 0.3 * fx - ph.windup * 0.12 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 22, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 猴尾（卷曲，随动作甩动）
        const tailWag = Math.sin(battle.elapsed * 6) * 3 + ph.strike * 8 * fx;
        battleContext.strokeStyle = "#c88020"; battleContext.lineWidth = 4; battleContext.lineCap = "round";
        battleContext.beginPath();
        battleContext.moveTo(x - 12 * fx, feet - 20);
        battleContext.quadraticCurveTo(x - 24 * fx, feet - 34 + tailWag * .3, x - 28 * fx, feet - 16 + tailWag);
        battleContext.stroke();

        // 虎皮裙（黄底黑纹）
        battleContext.fillStyle = "#e8a830";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 52);
        battleContext.quadraticCurveTo(x - 20, feet - 20, x - 16, feet - 2);
        battleContext.lineTo(x + 16, feet - 2);
        battleContext.quadraticCurveTo(x + 20, feet - 20, x + 16, feet - 52);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "#6a4a10"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 12, feet - 40); battleContext.lineTo(x + 2, feet - 34); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 8, feet - 44); battleContext.lineTo(x + 14, feet - 30); battleContext.stroke();

        // 毛腿 + 草鞋（可动弓步）
        const lunge = ph.strike * 9;
        battleContext.fillStyle = "#d8a060";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#d8a060");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#d8a060");
        battleContext.fillStyle = "#8a6a2a";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 12, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 12, 4, 2); battleContext.fill();

        // 锁子黄金甲上身（随躯干前倾）
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGrad = battleContext.createLinearGradient(0, -16, 0, 8);
        armorGrad.addColorStop(0, "#f0d868"); armorGrad.addColorStop(.6, "#e8a830"); armorGrad.addColorStop(1, "#c88020");
        battleContext.fillStyle = armorGrad;
        battleContext.beginPath(); battleContext.roundRect(-16, -16, 32, 26, 7); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 虎皮护肩
        battleContext.fillStyle = "#e8a830";
        battleContext.beginPath(); battleContext.roundRect(-20, -18, 9, 12, 4); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -18, 9, 12, 4); battleContext.fill(); battleContext.stroke();

        // 持金箍棒手臂（可动：棍法横扫/劈下）
        const armAng = (ph.windup * 1.7 - ph.strike * 1.5 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#d8a060");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.5 - ph.strike * 1.9) * fx);
        limb(0, 0, 12, 0, 6, "#c88020");
        battleContext.fillStyle = "#d8a060";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 金箍棒（如意金箍棒，金色长棍，两端金箍）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.35 * fx);
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(16 * fx, -46); battleContext.stroke();
        battleContext.fillStyle = "#f0d868"; battleContext.strokeStyle = "#8a6a1a"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.roundRect(13 * fx, -48, 7, 7, 2); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(-3, -2, 7, 7, 2); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 猴脸（毛茸茸的雷公嘴 + 火眼金睛，随朝向镜像）
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .3;
        battleContext.fillStyle = "#d8a060";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 13, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#e8b070";
        battleContext.beginPath(); battleContext.arc(headX - 10 * fx, headY + 2, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(headX + 10 * fx, headY + 2, 4, 0, Math.PI * 2); battleContext.fill();
        // 火眼金睛（一双，攻击时更亮）
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.fillStyle = angry ? "#ffb020" : "#ffd020";
        battleContext.beginPath(); battleContext.arc(headX + 4 * fx, headY - 3, 2.6, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(headX + 10 * fx, headY - 3, 2.6, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 4 * fx, headY - 3, 1.3, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(headX + 10 * fx, headY - 3, 1.3, 0, Math.PI * 2); battleContext.fill();
        // 雷公嘴
        battleContext.fillStyle = "#c88020";
        battleContext.beginPath(); battleContext.moveTo(headX + 6 * fx, headY + 6); battleContext.lineTo(headX + 9 * fx, headY + 8); battleContext.lineTo(headX + 6 * fx, headY + 9); battleContext.closePath(); battleContext.fill();
        // 凤翅紫金冠（两根长翎，随动作摆动）
        battleContext.fillStyle = "#c88020";
        battleContext.beginPath(); battleContext.arc(headX, headY - 8, 9, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "#e03a2e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX - 6 * fx, headY - 12); battleContext.quadraticCurveTo(headX - 14 * fx, headY - 24 + idleBob, headX - 18 * fx, headY - 20); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 6 * fx, headY - 12); battleContext.quadraticCurveTo(headX + 14 * fx, headY - 24 + idleBob, headX + 18 * fx, headY - 20); battleContext.stroke();

        battleContext.restore();
      }

      // 周瑜：赤壁大都督，羽扇纶巾，儒将风范（赤壁鏖战）
      function drawZhouyu(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 5 + 2) * 1.2;
        const ph = attackPhases(p);
        // 儒将佩剑：挥出时剑前刺 + 身体前倾，羽扇后摆保持平衡
        const lean = ph.strike * 0.24 * fx - ph.windup * 0.08 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 22, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 白色儒袍（长袍，儒将标志）
        const robeSway = Math.sin(battle.elapsed * 4 + 2) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#f0ede0";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 20 + robeSway, x - 18, feet - 2);
        battleContext.lineTo(x + 18, feet - 2);
        battleContext.quadraticCurveTo(x + 22, feet - 20 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#9a9a8c"; battleContext.stroke();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(x, feet - 52); battleContext.lineTo(x, feet - 4); battleContext.stroke();

        // 双腿（可动弓步）
        const lunge = ph.strike * 8;
        battleContext.fillStyle = "#f0ede0";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.18 * fx, 9, "#f0ede0", "#9a9a8c");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.18 * fx, 9, "#f0ede0", "#9a9a8c");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 12, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 12, 4, 2); battleContext.fill();

        // 银甲（儒将轻甲，随躯干前倾）
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGrad = battleContext.createLinearGradient(0, -16, 0, 8);
        armorGrad.addColorStop(0, "#e4eaef"); armorGrad.addColorStop(1, "#c8d0d8");
        battleContext.fillStyle = armorGrad;
        battleContext.beginPath(); battleContext.roundRect(-15, -16, 30, 24, 6); battleContext.fill();
        battleContext.strokeStyle = "#7a8288"; battleContext.stroke();
        const mir = battleContext.createRadialGradient(-1, -6, 1, 0, -3, 6);
        mir.addColorStop(0, "#f0d868"); mir.addColorStop(1, "#c8a23a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -3, 5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#8a6a1a"; battleContext.stroke();

        // 羽扇（左手，攻击时后摆保持平衡）
        const fanAng = (-0.3 + ph.strike * 0.5) * fx;
        battleContext.save();
        battleContext.translate(-8 * fx, -10);
        battleContext.rotate(fanAng);
        limb(0, 0, 12, 0, 6, "#f0ede0", "#9a9a8c");
        battleContext.translate(0, -12);
        battleContext.strokeStyle = "#e8e0d0"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(0, -10); battleContext.stroke();
        battleContext.fillStyle = "#f0ede0"; battleContext.strokeStyle = "#9a9a8c"; battleContext.lineWidth = 1;
        battleContext.beginPath(); battleContext.ellipse(0, -14, 12, 7, 0, 0, Math.PI * 2); battleContext.fill(); battleContext.stroke();
        battleContext.restore();

        // 长剑（右手，儒将佩剑：前刺）
        const armAng = (ph.windup * 1.1 - ph.strike * 0.9 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(8 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#c8d0d8");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.4 - ph.strike * 1.2) * fx);
        limb(0, 0, 12, 0, 6, "#9aa2a8");
        battleContext.fillStyle = "#f5d0a8";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.translate(0, -13);
        battleContext.rotate(-0.15 * fx);
        battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(5 * fx, -30); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(5 * fx, -30); battleContext.lineTo(1 * fx, -38); battleContext.lineTo(6 * fx, -34); battleContext.lineTo(9 * fx, -38); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 俊美面容（白皙儒雅 + 细长凤眼）
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#f5d0a8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 11, 13, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(headX + 2, headY - 3 - (angry ? 1 : 0), 4, 2); battleContext.fillRect(headX - 7, headY - 3 - (angry ? 1 : 0), 4, 2);
        // 纶巾（青色儒巾 + 飘带）
        battleContext.fillStyle = "#3a7a5a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 8, 10, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "#3a7a5a"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX - 8, headY - 12); battleContext.quadraticCurveTo(headX - 16, headY - 16, headX - 20, headY - 8 + robeSway * .3); battleContext.stroke();

        battleContext.restore();
      }

      // 张飞：黑脸虬髯、丈八蛇矛（虎牢关 AI 队友）
      function drawZhangfei(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 6 + 1) * 1.2;
        const ph = attackPhases(p);
        // 张飞刚猛：蛇矛突刺 + 大幅前倾
        const lean = ph.strike * 0.3 * fx - ph.windup * 0.12 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 黑披风
        const capeSway = Math.sin(battle.elapsed * 3 + 1) * 4 + ph.strike * 12 * fx;
        battleContext.fillStyle = "#1a1a1a";
        battleContext.beginPath();
        battleContext.moveTo(x - 13, feet - 58);
        battleContext.quadraticCurveTo(x - 30 - capeSway, feet - 40, x - 34 - capeSway, feet - 8);
        battleContext.lineTo(x + 20 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 20, feet - 40, x + 15, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 玄甲下摆
        const robeSway = Math.sin(battle.elapsed * 5 + 1) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#2a2a30";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 22 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 17, feet - 2);
        battleContext.quadraticCurveTo(x + 21, feet - 22 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 双腿（可动弓步）
        const lunge = ph.strike * 10;
        battleContext.fillStyle = "#1a1a1a";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#1a1a1a");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#1a1a1a");
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // 玄铁甲上身（随躯干前倾）
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGradF = battleContext.createLinearGradient(0, -14, 0, 10);
        armorGradF.addColorStop(0, "#4e4e5c"); armorGradF.addColorStop(.55, "#3a3a44"); armorGradF.addColorStop(1, "#26262e");
        battleContext.fillStyle = armorGradF;
        battleContext.beginPath(); battleContext.roundRect(-16, -14, 32, 26, 7); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#2a2a30";
        battleContext.beginPath(); battleContext.roundRect(-19, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#8a8a9a";
        battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#3a3a44"; battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.stroke();

        // 持蛇矛手臂（可动：突刺）
        const armAng = (ph.windup * 1.5 - ph.strike * 0.9 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 8, "#3a3a44");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.5 - ph.strike * 1.1) * fx);
        limb(0, 0, 12, 0, 7, "#26262e");
        battleContext.fillStyle = "#4a3328";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 丈八蛇矛（蛇形波浪矛头）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.15 * fx);
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(6 * fx, -34); battleContext.stroke();
        battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(6 * fx, -34); battleContext.lineTo(12 * fx, -54); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.moveTo(12 * fx, -54);
        battleContext.lineTo(16 * fx, -62);
        battleContext.quadraticCurveTo(19 * fx, -66, 16 * fx, -70);
        battleContext.lineTo(13 * fx, -62);
        battleContext.quadraticCurveTo(10 * fx, -66, 8 * fx, -68);
        battleContext.lineTo(12 * fx, -58);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 黑脸（豹头环眼 + 怒目）
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#4a3328";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 环眼（怒目圆睁，攻击时更瞪大）
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 5, headY - 2, angry ? 3.5 : 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 5, headY - 2, 1.5, 0, Math.PI * 2); battleContext.fill();
        // 虬髯（浓密络腮胡）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX, headY + 6);
        battleContext.quadraticCurveTo(headX - 6, headY + 20, headX - 10, headY + 34);
        battleContext.stroke();
        battleContext.beginPath();
        battleContext.moveTo(headX, headY + 6);
        battleContext.quadraticCurveTo(headX + 6, headY + 20, headX + 10, headY + 34);
        battleContext.stroke();
        // 黑盔
        battleContext.fillStyle = "#1a1a1a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 8, 12, Math.PI, 0); battleContext.fill();
        battleContext.fillRect(headX - 12, headY - 11, 24, 5);

        battleContext.restore();
      }

      // 曹军骑兵（张郃狂暴召唤）：战马 + 持矛骑士
      function drawCavalry(c) {
        const x = c.x, feet = c.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round";
        const fx = -1;  // 从右向左冲

        // 影子
        battleContext.fillStyle = "rgba(24,37,30,.22)";
        battleContext.beginPath(); battleContext.ellipse(x, BATTLE_GROUND + 4, 28, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // —— 战马（冲锋姿态，前腿扬起）——
        battleContext.fillStyle = "#5a4a34";
        battleContext.beginPath(); battleContext.roundRect(x - 26, feet - 40, 52, 28, 8); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2; battleContext.stroke();
        // 马头（前伸）
        battleContext.fillStyle = "#5a4a34";
        battleContext.beginPath(); battleContext.ellipse(x - 34 * -fx, feet - 44, 10, 8, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.stroke();
        // 马鬃
        battleContext.strokeStyle = "#2a2014"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x - 8, feet - 48); battleContext.lineTo(x - 2, feet - 60); battleContext.stroke();
        // 马腿（奔跑）
        const gallop = Math.sin(battle.elapsed * 18) * 6;
        battleContext.strokeStyle = "#3a2c1a"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(x - 16, feet - 14); battleContext.lineTo(x - 18 + gallop * .5, feet - 2); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 16, feet - 14); battleContext.lineTo(x + 18 - gallop * .5, feet - 2); battleContext.stroke();

        // —— 骑士（持矛曹军）——
        battleContext.fillStyle = "#4a5560";
        battleContext.beginPath(); battleContext.roundRect(x - 12, feet - 66, 24, 28, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 骑头盔甲
        battleContext.fillStyle = "#5c6a78"; battleContext.fillRect(x - 10, feet - 62, 20, 10);
        // 骑士头 + 盔
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(x - 2, feet - 72, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.stroke();
        battleContext.fillStyle = "#2e3440";
        battleContext.beginPath(); battleContext.arc(x - 2, feet - 74, 9, Math.PI, 0); battleContext.fill();
        // 长矛（向前直刺）
        battleContext.strokeStyle = "#8a6a3f"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x - 4, feet - 60); battleContext.lineTo(x - 40 * -fx, feet - 66); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4";
        battleContext.beginPath(); battleContext.moveTo(x - 40 * -fx, feet - 66); battleContext.lineTo(x - 48 * -fx, feet - 68); battleContext.lineTo(x - 40 * -fx, feet - 60); battleContext.closePath(); battleContext.fill();

        battleContext.restore();
      }

      // 震地波（吕布）：地面扩散的金红色冲击波
      function drawShockwave(sw) {
        battleContext.save();
        battleContext.globalAlpha = 0.9;
        const gy = BATTLE_GROUND + 4;
        const grad = battleContext.createLinearGradient(sw.x - 30, gy, sw.x + 30, gy);
        grad.addColorStop(0, "rgba(255,160,60,0)");
        grad.addColorStop(.5, "rgba(255,180,70,.9)");
        grad.addColorStop(1, "rgba(255,160,60,0)");
        battleContext.fillStyle = grad;
        battleContext.beginPath();
        battleContext.ellipse(sw.x, gy, 30, 10, 0, 0, Math.PI * 2);
        battleContext.fill();
        // 顶部尖峰
        battleContext.fillStyle = "rgba(255,200,90,.85)";
        battleContext.beginPath();
        battleContext.moveTo(sw.x - 8, gy);
        battleContext.lineTo(sw.x, gy - 34 - (sw.r % 20));
        battleContext.lineTo(sw.x + 8, gy);
        battleContext.closePath(); battleContext.fill();
        battleContext.restore();
      }

      // 赤兔马（吕布冲锋）：火红战马 + 吕布骑乘
      function drawChitu(c) {
        const x = c.x, feet = c.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round";
        // 影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, BATTLE_GROUND + 4, 30, 6, 0, 0, Math.PI * 2); battleContext.fill();
        // 赤兔马（火红身躯）
        battleContext.fillStyle = "#a03020";
        battleContext.beginPath(); battleContext.roundRect(x - 28, feet - 42, 56, 30, 8); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2; battleContext.stroke();
        // 马头（前伸）
        battleContext.fillStyle = "#a03020";
        battleContext.beginPath(); battleContext.ellipse(x + 34, feet - 46, 11, 9, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.stroke();
        // 马鬃（火红飘动）
        battleContext.strokeStyle = "#c84030"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(x + 6, feet - 50); battleContext.lineTo(x + 12, feet - 64); battleContext.stroke();
        // 马腿（奔跑）
        const gallop = Math.sin(battle.elapsed * 20) * 7;
        battleContext.strokeStyle = "#6a2014"; battleContext.lineWidth = 5;
        battleContext.beginPath(); battleContext.moveTo(x - 18, feet - 14); battleContext.lineTo(x - 20 + gallop * .5, feet - 2); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 18, feet - 14); battleContext.lineTo(x + 20 - gallop * .5, feet - 2); battleContext.stroke();
        // 骑士（吕布，方天画戟）
        battleContext.fillStyle = "#7a3a2a";
        battleContext.beginPath(); battleContext.roundRect(x - 13, feet - 68, 26, 28, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(x - 2, feet - 74, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.stroke();
        battleContext.fillStyle = "#5a2a1a";
        battleContext.beginPath(); battleContext.arc(x - 2, feet - 76, 9, Math.PI, 0); battleContext.fill();
        // 方天画戟
        battleContext.strokeStyle = "#8a3a20"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(x - 6, feet - 62); battleContext.lineTo(x - 16, feet - 90); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4";
        battleContext.beginPath(); battleContext.moveTo(x - 16, feet - 90); battleContext.lineTo(x - 22, feet - 92); battleContext.lineTo(x - 16, feet - 84); battleContext.closePath(); battleContext.fill();
        battleContext.restore();
      }

      function drawGuanyu(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 4) * 1.2;       // 呼吸起伏
        const ph = attackPhases(p);                                // 攻击三段
        const moving = Math.abs(p.moveDir || 0) > 0;               // 是否移动
        const walk = moving ? Math.sin(battle.elapsed * 14) * 3 : 0; // 步伐摆动
        // 躯干前倾角（攻击挥出时前冲，起手时后仰，平时挺直）
        const lean = ph.strike * 0.22 * fx - ph.windup * 0.12 * fx;

        // —— 脚下影子 ——
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // —— 绿披风（写实武将标志，在身后飘扬，随攻击甩动）——
        const capeSway = Math.sin(battle.elapsed * 3) * 4 + ph.strike * 10 * fx;
        battleContext.fillStyle = "#1f5234";
        battleContext.beginPath();
        battleContext.moveTo(x - 13, feet - 58);
        battleContext.quadraticCurveTo(x - 30 - capeSway, feet - 40, x - 34 - capeSway, feet - 8);
        battleContext.lineTo(x + 20 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 20, feet - 40, x + 15, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // —— 绿袍下摆（随风摆动）——
        const robeSway = Math.sin(battle.elapsed * 5) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#2e6b41";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 22 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 17, feet - 2);
        battleContext.quadraticCurveTo(x + 21, feet - 22 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // —— 双腿（可动：弓箭步）——
        const frontLeg = ph.strike > 0 ? 8 : 0;     // 挥出时前腿弓步前伸
        const backLeg = ph.strike > 0 ? -6 : 0;     // 后腿蹬地
        // 前腿（面向侧）
        battleContext.fillStyle = "#253b30";
        limb(x - 5 + frontLeg * fx, feet - 12, 12, 0.15 * fx, 9, "#253b30");
        limb(x + 5 + backLeg * fx, feet - 12, 12, -0.15 * fx, 9, "#253b30");
        // 战靴
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + frontLeg * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 + backLeg * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // —— 铠甲上身（绿甲 + 护心镜 + 鳞甲纹），整体随躯干前倾 ——
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGradG = battleContext.createLinearGradient(0, -14, 0, 10);
        armorGradG.addColorStop(0, "#4d9565"); armorGradG.addColorStop(.55, "#3a8050"); armorGradG.addColorStop(1, "#2c6640");
        battleContext.fillStyle = armorGradG;
        battleContext.beginPath(); battleContext.roundRect(-16, -14, 32, 26, 7); battleContext.fill(); battleContext.stroke();
        // 肩甲
        battleContext.fillStyle = "#2e6b41";
        battleContext.beginPath(); battleContext.roundRect(-19, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        // 鳞甲纹
        battleContext.strokeStyle = "rgba(0,0,0,.18)"; battleContext.lineWidth = 1;
        for (let ry = -10; ry < 8; ry += 6) {
          battleContext.beginPath(); battleContext.moveTo(-14, ry); battleContext.lineTo(14, ry); battleContext.stroke();
        }
        battleContext.lineWidth = 2.5;
        // 护心镜
        const mirrorGradG = battleContext.createRadialGradient(-2, -2, 1, 0, 0, 6);
        mirrorGradG.addColorStop(0, "#f4d878"); mirrorGradG.addColorStop(.6, "#c9a23a"); mirrorGradG.addColorStop(1, "#8f6a1a");
        battleContext.fillStyle = mirrorGradG;
        battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#7a5a1a"; battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.stroke();
        battleContext.fillStyle = "#fff6d0";
        battleContext.beginPath(); battleContext.arc(-2, -2, 1.8, 0, Math.PI * 2); battleContext.fill();

        // —— 持刀手臂（可动：上臂 + 小臂 + 青龙偃月刀）——
        // 挥刀：起手高举蓄力 → 挥出劈下 → 收式回位
        const armAng = (ph.windup * 1.6 - ph.strike * 1.5 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        // 上臂
        limb(0, 0, 14, 0, 7, "#3a8050");
        // 小臂 + 刀（整体旋转）
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.5 - ph.strike * 1.8) * fx);
        limb(0, 0, 12, 0, 6, "#2c6640");
        // 手
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 青龙偃月刀（长柄 + 直刃 + 回钩 + 龙纹）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.3 * fx);
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(4 * fx, -30); battleContext.stroke();
        battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(4 * fx, -30); battleContext.lineTo(10 * fx, -52); battleContext.stroke();
        // 刀身
        battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.moveTo(10 * fx, -52);
        battleContext.lineTo(17 * fx, -66);
        battleContext.lineTo(22 * fx, -62);
        battleContext.lineTo(14 * fx, -50);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 回钩
        battleContext.beginPath();
        battleContext.moveTo(17 * fx, -66); battleContext.quadraticCurveTo(22 * fx, -68, 23 * fx, -63); battleContext.lineTo(19 * fx, -61); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 反光
        battleContext.fillStyle = "#fff"; battleContext.globalAlpha = .5;
        battleContext.beginPath(); battleContext.moveTo(12 * fx, -53); battleContext.lineTo(15 * fx, -63); battleContext.lineTo(16 * fx, -60); battleContext.lineTo(13 * fx, -52); battleContext.closePath(); battleContext.fill();
        battleContext.globalAlpha = 1;
        battleContext.restore();
        battleContext.restore();

        // —— 枣红脸（写实立绘：面如重枣 + 丹凤眼 + 卧蚕眉）——
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 脸侧暗部
        battleContext.fillStyle = "rgba(0,0,0,.12)";
        battleContext.beginPath(); battleContext.ellipse(headX + 4, headY, 7, 13, 0, 0, Math.PI * 2); battleContext.fill();
        // 丹凤眼（攻击时怒目睁大）
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        // 卧蚕眉（怒则上挑）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX - 6, headY - 7);
        battleContext.quadraticCurveTo(headX, headY - (angry ? 11 : 9), headX + 7, headY - 6);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        // 青巾幞头
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);
        battleContext.fillStyle = "#2e6b41";
        battleContext.fillRect(headX - 12, headY - 9, 24, 3);
        battleContext.fillRect(headX - 9, headY - 6, 4, 16 + robeSway * .5);
        battleContext.fillRect(headX + 5, headY - 6, 4, 14 + robeSway * .4);
        // 五绺长髯
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX, headY + 6);
        battleContext.quadraticCurveTo(headX - 2, headY + 30 + robeSway * .7, headX - 6, headY + 50 + robeSway);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        battleContext.beginPath(); battleContext.moveTo(headX - 5, headY + 8); battleContext.quadraticCurveTo(headX - 9, headY + 28, headX - 13, headY + 42); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 5, headY + 8); battleContext.quadraticCurveTo(headX + 9, headY + 28, headX + 13, headY + 42); battleContext.stroke();
        battleContext.lineWidth = 2.5;

        battleContext.restore();
      }

      // 赵云：银甲银枪，白袍俊朗（长坂坡英雄）
      function drawZhaoyun(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 4 + 1) * 1.2;
        const ph = attackPhases(p);
        const moving = Math.abs(p.moveDir || 0) > 0;
        // 赵云是枪法——突刺（strike 时手臂前伸突刺，非劈砍）
        const lean = ph.strike * 0.26 * fx - ph.windup * 0.1 * fx;

        // —— 脚下影子 ——
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // —— 白披风（常山赵子龙，白袍银甲）——
        const capeSwayZ = Math.sin(battle.elapsed * 3) * 4 + ph.strike * 12 * fx;
        battleContext.fillStyle = "#d8dde2";
        battleContext.beginPath();
        battleContext.moveTo(x - 13, feet - 58);
        battleContext.quadraticCurveTo(x - 30 - capeSwayZ, feet - 40, x - 34 - capeSwayZ, feet - 8);
        battleContext.lineTo(x + 20 - capeSwayZ * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 20, feet - 40, x + 15, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(90,100,110,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // —— 白袍下摆 ——
        const robeSway = Math.sin(battle.elapsed * 5) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#e8ece8";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 22 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 17, feet - 2);
        battleContext.quadraticCurveTo(x + 21, feet - 22 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#8a928a"; battleContext.stroke();

        // —— 双腿（可动：突刺时前腿弓步前冲）——
        const lunge = ph.strike * 10;
        battleContext.fillStyle = "#a8b0b8";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#a8b0b8");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#a8b0b8");
        battleContext.fillStyle = "#4a5058";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // —— 银甲上身（随躯干前倾）——
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGradZ = battleContext.createLinearGradient(0, -14, 0, 10);
        armorGradZ.addColorStop(0, "#e4eaef"); armorGradZ.addColorStop(.55, "#c8d0d8"); armorGradZ.addColorStop(1, "#9aa4ac");
        battleContext.fillStyle = armorGradZ;
        battleContext.beginPath(); battleContext.roundRect(-16, -14, 32, 26, 7); battleContext.fill();
        battleContext.strokeStyle = "#7a8288"; battleContext.stroke();
        battleContext.fillStyle = "#d8dde2";
        battleContext.beginPath(); battleContext.roundRect(-19, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.strokeStyle = "rgba(90,100,110,.3)"; battleContext.lineWidth = 1;
        for (let ry = -10; ry < 8; ry += 6) {
          battleContext.beginPath(); battleContext.moveTo(-14, ry); battleContext.lineTo(14, ry); battleContext.stroke();
        }
        battleContext.lineWidth = 2.5;
        battleContext.fillStyle = "#eef2f4";
        battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#9aa2a8"; battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.stroke();
        battleContext.fillStyle = "#ffffff";
        battleContext.beginPath(); battleContext.arc(-2, -2, 1.8, 0, Math.PI * 2); battleContext.fill();

        // —— 持枪手臂（可动：突刺前伸）——
        const armAng = (ph.windup * 1.2 - ph.strike * 0.8 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#c8d0d8");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.4 - ph.strike * 0.9) * fx);
        limb(0, 0, 12, 0, 6, "#9aa4ac");
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 龙胆亮银枪（直刺）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.1 * fx);
        battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(6 * fx, -34); battleContext.stroke();
        battleContext.strokeStyle = "#c8d0d8"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(1 * fx, -2); battleContext.lineTo(5 * fx, -32); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#7a8288"; battleContext.lineWidth = 1.5;
        battleContext.beginPath();
        battleContext.moveTo(6 * fx, -34); battleContext.lineTo(13 * fx, -36); battleContext.lineTo(6 * fx, -26); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.arc(6 * fx, -30, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        battleContext.restore();

        // —— 白净脸庞（面如冠玉 + 剑眉星目）——
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "rgba(0,0,0,.08)";
        battleContext.beginPath(); battleContext.ellipse(headX + 4, headY, 7, 13, 0, 0, Math.PI * 2); battleContext.fill();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX - 6, headY - 7);
        battleContext.quadraticCurveTo(headX, headY - (angry ? 11 : 9), headX + 7, headY - 6);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        // 银盔 + 白缨
        battleContext.fillStyle = "#c8d0d8";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#7a8288"; battleContext.stroke();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);
        battleContext.fillStyle = "#f0f2f0";
        battleContext.beginPath();
        battleContext.moveTo(headX - 2, headY - 18); battleContext.lineTo(headX, headY - 26); battleContext.lineTo(headX + 2, headY - 18); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#d8dde2";
        battleContext.fillRect(headX - 9, headY - 5, 4, 14 + robeSway * .5);
        battleContext.fillRect(headX + 5, headY - 5, 4, 12 + robeSway * .4);

        battleContext.restore();
      }

      // 刘备：黄袍双股剑（虎牢关英雄，三英之首）
      function drawLiubei(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 4 + 2) * 1.2;
        const ph = attackPhases(p);
        const moving = Math.abs(p.moveDir || 0) > 0;
        // 双股剑交叉挥砍：挥出时身体前倾、双臂交叉挥出
        const lean = ph.strike * 0.24 * fx - ph.windup * 0.1 * fx;

        // —— 脚下影子 ——
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // —— 黄披风（汉室宗亲）——
        const capeSwayL = Math.sin(battle.elapsed * 3) * 4 + ph.strike * 11 * fx;
        battleContext.fillStyle = "#a8842a";
        battleContext.beginPath();
        battleContext.moveTo(x - 13, feet - 58);
        battleContext.quadraticCurveTo(x - 30 - capeSwayL, feet - 40, x - 34 - capeSwayL, feet - 8);
        battleContext.lineTo(x + 20 - capeSwayL * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 20, feet - 40, x + 15, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(90,70,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // —— 黄袍下摆 ——
        const robeSway = Math.sin(battle.elapsed * 5) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#c9a23a";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 22 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 17, feet - 2);
        battleContext.quadraticCurveTo(x + 21, feet - 22 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#7a5a1a"; battleContext.stroke();

        // —— 双腿（可动弓步）——
        const lunge = ph.strike * 8;
        battleContext.fillStyle = "#8a6a2f";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.18 * fx, 9, "#8a6a2f");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.18 * fx, 9, "#8a6a2f");
        battleContext.fillStyle = "#3a2c14";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // —— 金甲上身（随躯干前倾）——
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGradL = battleContext.createLinearGradient(0, -14, 0, 10);
        armorGradL.addColorStop(0, "#e8c44a"); armorGradL.addColorStop(.55, "#c9a23a"); armorGradL.addColorStop(1, "#9a7720");
        battleContext.fillStyle = armorGradL;
        battleContext.beginPath(); battleContext.roundRect(-16, -14, 32, 26, 7); battleContext.fill();
        battleContext.strokeStyle = "#7a5a1a"; battleContext.stroke();
        battleContext.fillStyle = "#d7b45a";
        battleContext.beginPath(); battleContext.roundRect(-19, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.strokeStyle = "rgba(90,70,30,.3)"; battleContext.lineWidth = 1;
        for (let ry = -10; ry < 8; ry += 6) {
          battleContext.beginPath(); battleContext.moveTo(-14, ry); battleContext.lineTo(14, ry); battleContext.stroke();
        }
        battleContext.lineWidth = 2.5;
        battleContext.fillStyle = "#e8c84a";
        battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#7a5a1a"; battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.stroke();

        // —— 持双剑手臂（可动：交叉挥砍）——
        const armAng = (ph.windup * 1.4 - ph.strike * 1.3 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#c9a23a");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.4 - ph.strike * 1.6) * fx);
        limb(0, 0, 12, 0, 6, "#9a7720");
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 双股剑（雌雄双剑，交叉）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.25 * fx);
        battleContext.strokeStyle = "#c8d0d8"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(-2, 0); battleContext.lineTo(8 * fx, -30); battleContext.stroke();
        battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(2, 0); battleContext.lineTo(12 * fx, -32); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#7a8288"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(8 * fx, -30); battleContext.lineTo(12 * fx, -27); battleContext.lineTo(8 * fx, -22); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(12 * fx, -32); battleContext.lineTo(16 * fx, -29); battleContext.lineTo(12 * fx, -24); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // —— 温润脸庞（面如冠玉 + 双耳垂肩）——
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 大耳（刘备特征）
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.ellipse(headX - 12, headY + 2, 5, 8, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX - 6, headY - 7);
        battleContext.quadraticCurveTo(headX, headY - (angry ? 11 : 9), headX + 7, headY - 6);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        // 金冠
        battleContext.fillStyle = "#c9a23a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#7a5a1a"; battleContext.stroke();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);

        battleContext.restore();
      }

      // 武松：打虎英雄，短打劲装 + 铁拳，劲健身形（景阳冈打虎）
      function drawWusong(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 5 + 3) * 1.2;
        const ph = attackPhases(p);
        const moving = Math.abs(p.moveDir || 0) > 0;
        const lean = ph.strike * 0.26 * fx - ph.windup * 0.1 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 22, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 短打劲装下摆（紧身，无长袍）
        const robeSway = Math.sin(battle.elapsed * 6 + 3) * 2 + ph.strike * 5 * fx;
        battleContext.fillStyle = "#4a3a2c";
        battleContext.beginPath();
        battleContext.moveTo(x - 14, feet - 44);
        battleContext.quadraticCurveTo(x - 17, feet - 16 + robeSway, x - 15, feet - 2);
        battleContext.lineTo(x + 15, feet - 2);
        battleContext.quadraticCurveTo(x + 17, feet - 16 + robeSway, x + 14, feet - 44);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 绑腿（劲装裤腿）
        const lunge = ph.strike * 9;
        battleContext.fillStyle = "#3a2c1e";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#3a2c1e");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#3a2c1e");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // 劲装上身（短打，束腰）
        battleContext.save();
        battleContext.translate(x, feet - 46);
        battleContext.rotate(lean);
        const armorGrad = battleContext.createLinearGradient(0, -14, 0, 8);
        armorGrad.addColorStop(0, "#6b5a43"); armorGrad.addColorStop(1, "#4a3a2c");
        battleContext.fillStyle = armorGrad;
        battleContext.beginPath(); battleContext.roundRect(-15, -14, 30, 22, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 束腰带
        battleContext.fillStyle = "#8a6a3a";
        battleContext.fillRect(-15, 2, 30, 5);
        // 胸前交叉束带
        battleContext.strokeStyle = "#6b5a43"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(-12, -12); battleContext.lineTo(12, 4); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(12, -12); battleContext.lineTo(-12, 4); battleContext.stroke();

        // 赤膊手臂（持拳）
        const armAng = (ph.windup * 1.6 - ph.strike * 1.4 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -6);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#d8a060");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.5 - ph.strike * 1.7) * fx);
        limb(0, 0, 12, 0, 6, "#c98d5f");
        // 铁拳
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(0, -12, 5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1.5; battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 头颅（束发劲装）
        const headX = x + fx * 2, headY = feet - 64 + idleBob * .4;
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        // 剑眉 + 怒目（打虎英雄）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2.5;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        // 束发头巾（行者装束，额头横带）
        battleContext.fillStyle = "#4a3a2c";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 束发髻
        battleContext.fillStyle = "#2a1a10";
        battleContext.beginPath(); battleContext.arc(headX, headY - 18, 5, 0, Math.PI * 2); battleContext.fill();

        battleContext.restore();
      }

      // 林冲：豹子头，禁军教头，持丈八蛇矛（风雪山神庙）
      function drawLinchong(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 4 + 1) * 1.2;
        const ph = attackPhases(p);
        const lean = ph.strike * 0.26 * fx - ph.windup * 0.1 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 靛蓝披风（禁军教头，雪夜斗篷）
        const capeSway = Math.sin(battle.elapsed * 3) * 4 + ph.strike * 12 * fx;
        battleContext.fillStyle = "#2a3a52";
        battleContext.beginPath();
        battleContext.moveTo(x - 13, feet - 58);
        battleContext.quadraticCurveTo(x - 30 - capeSway, feet - 40, x - 34 - capeSway, feet - 8);
        battleContext.lineTo(x + 20 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 20, feet - 40, x + 15, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 靛蓝袍下摆
        const robeSway = Math.sin(battle.elapsed * 5) * 2.5 + ph.strike * 6 * fx;
        battleContext.fillStyle = "#3a4a62";
        battleContext.beginPath();
        battleContext.moveTo(x - 16, feet - 54);
        battleContext.quadraticCurveTo(x - 22, feet - 22 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 17, feet - 2);
        battleContext.quadraticCurveTo(x + 21, feet - 22 + robeSway, x + 16, feet - 54);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 双腿
        const lunge = ph.strike * 10;
        battleContext.fillStyle = "#2a3a4a";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#2a3a4a");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#2a3a4a");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // 靛蓝甲上身
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGrad = battleContext.createLinearGradient(0, -14, 0, 10);
        armorGrad.addColorStop(0, "#5a6a8a"); armorGrad.addColorStop(.55, "#46567a"); armorGrad.addColorStop(1, "#33446a");
        battleContext.fillStyle = armorGrad;
        battleContext.beginPath(); battleContext.roundRect(-16, -14, 32, 26, 7); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#3a4a62";
        battleContext.beginPath(); battleContext.roundRect(-19, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.roundRect(11, -15, 8, 15, 3); battleContext.fill(); battleContext.stroke();
        // 护心镜
        battleContext.fillStyle = "#e8e8e0";
        battleContext.beginPath(); battleContext.arc(0, 0, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#7a8288"; battleContext.stroke();

        // 持蛇矛手臂（可动：突刺）
        const armAng = (ph.windup * 1.2 - ph.strike * 0.8 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#46567a");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.4 - ph.strike * 0.9) * fx);
        limb(0, 0, 12, 0, 6, "#33446a");
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 丈八蛇矛（蛇形矛头）
        battleContext.translate(0, -13);
        battleContext.rotate(-0.1 * fx);
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(6 * fx, -34); battleContext.stroke();
        battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(6 * fx, -34); battleContext.lineTo(12 * fx, -54); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#8a5a32"; battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.moveTo(12 * fx, -54);
        battleContext.lineTo(16 * fx, -62);
        battleContext.quadraticCurveTo(19 * fx, -66, 16 * fx, -70);
        battleContext.lineTo(13 * fx, -62);
        battleContext.quadraticCurveTo(10 * fx, -66, 8 * fx, -68);
        battleContext.lineTo(12 * fx, -58);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 头颅（豹子头，束发，俊朗）
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        // 剑眉
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX - 6, headY - 7);
        battleContext.quadraticCurveTo(headX, headY - (angry ? 11 : 9), headX + 7, headY - 6);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        // 束发冠（禁军教头）
        battleContext.fillStyle = "#33446a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);
        battleContext.fillStyle = "#2a3a52";
        battleContext.fillRect(headX - 9, headY - 6, 4, 14 + robeSway * .5);
        battleContext.fillRect(headX + 5, headY - 6, 4, 12 + robeSway * .4);

        battleContext.restore();
      }

      // 宋江：及时雨，儒雅长者，呼保义，长袍长须（三打祝家庄）
      function drawSongjiang(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 4 + 2) * 1.2;
        const ph = attackPhases(p);
        const lean = ph.strike * 0.22 * fx - ph.windup * 0.08 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 24, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 深靛儒袍（长袍）
        const robeSway = Math.sin(battle.elapsed * 4) * 3 + ph.strike * 7 * fx;
        battleContext.fillStyle = "#2e3440";
        battleContext.beginPath();
        battleContext.moveTo(x - 18, feet - 56);
        battleContext.quadraticCurveTo(x - 24, feet - 18 + robeSway, x - 19, feet - 2);
        battleContext.lineTo(x + 19, feet - 2);
        battleContext.quadraticCurveTo(x + 24, feet - 18 + robeSway, x + 18, feet - 56);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 袍摆金边
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(x - 18, feet - 40); battleContext.quadraticCurveTo(x, feet - 34, x + 18, feet - 40); battleContext.stroke();

        // 双腿
        const lunge = ph.strike * 7;
        battleContext.fillStyle = "#232838";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.16 * fx, 9, "#232838");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.16 * fx, 9, "#232838");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 13, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 13, 4, 2); battleContext.fill();

        // 儒袍上身
        battleContext.save();
        battleContext.translate(x, feet - 52);
        battleContext.rotate(lean);
        const armorGrad = battleContext.createLinearGradient(0, -14, 0, 8);
        armorGrad.addColorStop(0, "#3a4252"); armorGrad.addColorStop(1, "#2e3440");
        battleContext.fillStyle = armorGrad;
        battleContext.beginPath(); battleContext.roundRect(-15, -14, 30, 24, 6); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 1.5; battleContext.stroke();
        // 金边腰带
        battleContext.fillStyle = "#c8a23a";
        battleContext.fillRect(-15, 4, 30, 4);

        // 持佩剑手臂（可动：挥砍）
        const armAng = (ph.windup * 1.3 - ph.strike * 1.2 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -8);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#3a4252");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.4 - ph.strike * 1.5) * fx);
        limb(0, 0, 12, 0, 6, "#2e3440");
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.arc(0, -12, 3.5, 0, Math.PI * 2); battleContext.fill();
        // 佩剑
        battleContext.translate(0, -13);
        battleContext.rotate(-0.2 * fx);
        battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(8 * fx, -28); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#7a8288"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(8 * fx, -28); battleContext.lineTo(12 * fx, -25); battleContext.lineTo(8 * fx, -21); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 头颅（儒雅长者，长须）
        const headX = x + fx * 2, headY = feet - 70 + idleBob * .4;
        battleContext.fillStyle = "#e8d0b8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 12, 14, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        // 儒巾（幞头）
        battleContext.fillStyle = "#2e3440";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 12, Math.PI, 0); battleContext.fill();
        battleContext.fillRect(headX - 12, headY - 10, 24, 5);
        battleContext.fillRect(headX - 9, headY - 6, 4, 14 + robeSway * .5);
        battleContext.fillRect(headX + 5, headY - 6, 4, 12 + robeSway * .4);
        // 长须（及时雨，儒雅长须）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath();
        battleContext.moveTo(headX, headY + 6);
        battleContext.quadraticCurveTo(headX - 2, headY + 28 + robeSway * .6, headX - 6, headY + 46 + robeSway);
        battleContext.stroke();
        battleContext.lineWidth = 2.5;
        battleContext.beginPath(); battleContext.moveTo(headX - 5, headY + 8); battleContext.quadraticCurveTo(headX - 9, headY + 26, headX - 13, headY + 38); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 5, headY + 8); battleContext.quadraticCurveTo(headX + 9, headY + 26, headX + 13, headY + 38); battleContext.stroke();
        battleContext.lineWidth = 2.5;

        battleContext.restore();
      }

      // 燕青：浪子，俊朗敏捷，相扑短打，头插花（泰安州擂）
      function drawYanqing(p) {
        const x = p.x, feet = p.y;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = p.facing;
        const idleBob = Math.sin(battle.elapsed * 6) * 1.5;
        const ph = attackPhases(p);
        const moving = Math.abs(p.moveDir || 0) > 0;
        const lean = ph.strike * 0.24 * fx - ph.windup * 0.1 * fx;

        // 脚下影子
        battleContext.fillStyle = "rgba(24,37,30,.25)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 4, 22, 6, 0, 0, Math.PI * 2); battleContext.fill();

        // 相扑短打（短裙式劲装）
        const robeSway = Math.sin(battle.elapsed * 7) * 2.5 + ph.strike * 5 * fx;
        battleContext.fillStyle = "#5a4a3a";
        battleContext.beginPath();
        battleContext.moveTo(x - 14, feet - 44);
        battleContext.quadraticCurveTo(x - 17, feet - 14 + robeSway, x - 15, feet - 2);
        battleContext.lineTo(x + 15, feet - 2);
        battleContext.quadraticCurveTo(x + 17, feet - 14 + robeSway, x + 14, feet - 44);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 双腿（敏捷弓步）
        const lunge = ph.strike * 11;
        battleContext.fillStyle = "#d8a060";
        limb(x - 5 + lunge * fx, feet - 12, 12, 0.2 * fx, 9, "#d8a060");
        limb(x + 5 - lunge * .5 * fx, feet - 12, 12, -0.2 * fx, 9, "#d8a060");
        battleContext.fillStyle = "#8a6a2a";
        battleContext.beginPath(); battleContext.roundRect(x - 13 + lunge * fx, feet - 4, 12, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x + 1 - lunge * .5 * fx, feet - 4, 12, 4, 2); battleContext.fill();

        // 短打上身（赤膊缠带，相扑/摔跤）
        battleContext.save();
        battleContext.translate(x, feet - 46);
        battleContext.rotate(lean);
        battleContext.fillStyle = "#d8a060";
        battleContext.beginPath(); battleContext.roundRect(-15, -14, 30, 22, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 缠腰短带
        battleContext.fillStyle = "#c0392b";
        battleContext.fillRect(-15, 2, 30, 5);
        // 斜挎束带
        battleContext.strokeStyle = "#c0392b"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(-12, -12); battleContext.lineTo(12, 4); battleContext.stroke();

        // 摔跤手臂（可动：擒拿）
        const armAng = (ph.windup * 1.5 - ph.strike * 1.3 + 0.4) * fx;
        battleContext.save();
        battleContext.translate(10 * fx, -6);
        battleContext.rotate(armAng);
        limb(0, 0, 14, 0, 7, "#d8a060");
        battleContext.translate(0, -14);
        battleContext.rotate((ph.windup * 0.5 - ph.strike * 1.6) * fx);
        limb(0, 0, 12, 0, 6, "#c98d5f");
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(0, -12, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        battleContext.restore();

        // 俊朗面容（浪子燕青，头插花）
        const headX = x + fx * 2, headY = feet - 64 + idleBob * .4;
        battleContext.fillStyle = "#f5d0a8";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 11, 13, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        const angry = ph.strike > 0 || ph.windup > 0;
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = angry ? 2.5 : 2;
        const eyeX = headX + 3, eyeY = headY - 2;
        battleContext.beginPath(); battleContext.moveTo(eyeX - 5, eyeY); battleContext.quadraticCurveTo(eyeX, eyeY - (angry ? 3 : 2), eyeX + 5, eyeY + 1); battleContext.stroke();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(eyeX + 1, eyeY + .5, 1.4, 0, Math.PI * 2); battleContext.fill();
        // 浪子束发 + 簪花
        battleContext.fillStyle = "#2a1a10";
        battleContext.beginPath(); battleContext.arc(headX, headY - 7, 11, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#e04a3a";
        battleContext.beginPath(); battleContext.arc(headX + 8, headY - 12, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#f0c848";
        battleContext.beginPath(); battleContext.arc(headX + 8, headY - 12, 1.5, 0, Math.PI * 2); battleContext.fill();

        battleContext.restore();
      }

      // 梁山兄弟分身（宋江「呼群结义」召唤的助战好汉）
      function drawLiangshanBrother(c) {
        const x = c.x, feet = c.y || BATTLE_GROUND;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2;
        const fx = c.facing || 1;
        const bob = Math.sin(battle.elapsed * 6 + (c.x || 0)) * 1.5;
        // 影子
        battleContext.fillStyle = "rgba(24,37,30,.22)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 3, 14, 4, 0, 0, Math.PI * 2); battleContext.fill();
        // 短打劲装（梁山绿）
        battleContext.fillStyle = "#3a6b4a";
        battleContext.beginPath(); battleContext.roundRect(x - 12, feet - 32, 24, 32, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 腰带
        battleContext.fillStyle = "#c8a23a"; battleContext.fillRect(x - 10, feet - 18, 20, 4);
        // 头巾（梁山好汉）
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 40, 9, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#3a6b4a";
        battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 41, 9, Math.PI, 0); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x + fx * 3, feet - 42, 2, 2);
        // 朴刀
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x - 4 * fx, feet - 26); battleContext.lineTo(x + 10 * fx, feet - 34); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0";
        battleContext.beginPath(); battleContext.moveTo(x + 10 * fx, feet - 34); battleContext.lineTo(x + 16 * fx, feet - 30); battleContext.lineTo(x + 11 * fx, feet - 26); battleContext.closePath(); battleContext.fill();
        // 腿
        battleContext.fillStyle = "#2a3a2a";
        battleContext.fillRect(x - 8, feet - 8, 7, 8); battleContext.fillRect(x + 1, feet - 8, 7, 8);
        battleContext.restore();
      }

      const SHOW_HITBOXES = false;             // 受击框/攻击框调试可视化开关（默认关闭）
      function drawHitboxes() {
        if (!battle) return;
        const p = battle.player;
        const gy = BATTLE_GROUND;
        const py = p.y;   // 玩家当前 y（跳跃时上升，受击框跟随）

        // 玩家受击框（绿色）：身体碰撞盒，跟随玩家跳跃高度
        battleContext.save();
        battleContext.strokeStyle = "rgba(80,255,120,.9)"; battleContext.lineWidth = 2;
        battleContext.setLineDash([]);
        battleContext.strokeRect(p.x - PLAYER_BODY_HALF, py - 80, PLAYER_BODY_HALF * 2, 76);
        // 玩家攻击范围（黄色虚线框）：横扫范围 [身体中心, 刀尖]，跟随玩家跳跃高度
        const swLo = Math.min(p.x, p.x + p.facing * (PLAYER_BODY_HALF + PLAYER_ATTACK_REACH));
        const swHi = Math.max(p.x, p.x + p.facing * (PLAYER_BODY_HALF + PLAYER_ATTACK_REACH));
        battleContext.strokeStyle = "rgba(255,235,80,.75)"; battleContext.setLineDash([4, 4]);
        battleContext.strokeRect(swLo, py - 70, swHi - swLo, 60);

        // 小怪受击框（红色）：身体碰撞盒
        battleContext.strokeStyle = "rgba(255,90,90,.9)"; battleContext.setLineDash([]);
        for (const m of battle.mobs) {
          if (!m.active || m.hp <= 0) continue;
          battleContext.strokeRect(m.x - MOB_BODY_HALF, gy - 45, MOB_BODY_HALF * 2, 42);
          // 小怪攻击框（橙色虚线）：攻击区间 [身体中心 → 手臂尖端]
          const dir = p.x > m.x ? 1 : -1;
          const mLo = Math.min(m.x, m.x + dir * (MOB_BODY_HALF + MOB_ATTACK_REACH));
          const mHi = Math.max(m.x, m.x + dir * (MOB_BODY_HALF + MOB_ATTACK_REACH));
          battleContext.strokeStyle = "rgba(255,160,60,.8)"; battleContext.setLineDash([3, 3]);
          battleContext.strokeRect(mLo, gy - 50, mHi - mLo, 48);
          battleContext.strokeStyle = "rgba(255,90,90,.9)"; battleContext.setLineDash([]);
        }

        // Boss 受击框（紫色）+ 攻击框（粉色虚线）
        if (battle.stage === "boss" && battle.boss.hp > 0) {
          const b = battle.boss;
          battleContext.strokeStyle = "rgba(200,120,255,.9)";
          battleContext.strokeRect(b.x - BOSS_BODY_HALF, gy - 90, BOSS_BODY_HALF * 2, 86);
          const dir = p.x > b.x ? 1 : -1;
          const bLo = Math.min(b.x, b.x + dir * (BOSS_BODY_HALF + BOSS_ATTACK_REACH));
          const bHi = Math.max(b.x, b.x + dir * (BOSS_BODY_HALF + BOSS_ATTACK_REACH));
          battleContext.strokeStyle = "rgba(255,120,200,.8)"; battleContext.setLineDash([3, 3]);
          battleContext.strokeRect(bLo, gy - 60, bHi - bLo, 56);
        }
        battleContext.restore();
      }

      // 小怪武器类型（按关卡差异化）
      function mobWeaponType(id) {
        if (id === "wusheng") return "qiang";       // 华雄西凉兵：长枪
        if (id === "changban") return "qiang";      // 曹军步卒：长枪
        if (id === "hulaoguan") return "ji";        // 吕布西凉铁骑：戟
        if (id === "chibi") return "dun";           // 曹军水军：刀盾
        if (id === "danao") return "qiang";         // 天兵天将：长枪
        if (id === "baigujing") return "gun";       // 骷髅小妖：骨棒
        if (id === "huoyanshan") return "chazi";    // 牛魔小妖：钢叉
        if (id === "shituoling") return "langya";   // 狮驼小妖：狼牙棒
        if (id === "jingyanggang") return "podao";   // 景阳冈山贼：朴刀
        if (id === "shanshenmiao") return "shuihuo"; // 太尉府打手：水火棍
        if (id === "zhujiazhuang") return "gangdao"; // 祝家庄庄客：腰刀
        if (id === "leitai") return "duanbang";      // 擂台泼皮：短棒
        return "dao";                               // 默认短刀
      }
      // 绘制小怪武器（fx 面向，swing 挥砍进度 0~1）
      function drawMobWeapon(x, feet, fx, walk, swing, type) {
        battleContext.save();
        battleContext.translate(x - 6 * fx, feet - 30);
        battleContext.rotate(fx * (0.4 + walk * .04 - swing * 0.9));
        battleContext.lineCap = "round";
        switch (type) {
          case "qiang": {   // 长枪：长杆 + 菱形枪尖
            battleContext.strokeStyle = "#7a5a32"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(-4 * fx, 2); battleContext.lineTo(18 * fx, -22); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0";
            battleContext.beginPath(); battleContext.moveTo(18 * fx, -22); battleContext.lineTo(24 * fx, -20); battleContext.lineTo(19 * fx, -14); battleContext.closePath(); battleContext.fill();
            break;
          }
          case "ji": {      // 戟：长杆 + 月牙刃横枝
            battleContext.strokeStyle = "#6a4a2a"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(-4 * fx, 2); battleContext.lineTo(16 * fx, -20); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0";
            battleContext.beginPath(); battleContext.moveTo(16 * fx, -20); battleContext.lineTo(22 * fx, -18); battleContext.lineTo(17 * fx, -12); battleContext.closePath(); battleContext.fill();
            battleContext.strokeStyle = "#e8e8e0"; battleContext.lineWidth = 2;
            battleContext.beginPath(); battleContext.moveTo(10 * fx, -13); battleContext.lineTo(14 * fx, -22); battleContext.stroke();
            break;
          }
          case "dun": {     // 刀盾：左手小圆盾 + 右手刀
            battleContext.fillStyle = "#7a4a2a";
            battleContext.beginPath(); battleContext.arc(-6 * fx, -6, 7, 0, Math.PI * 2); battleContext.fill();
            battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 1.5; battleContext.stroke();
            battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(10 * fx, -14); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0";
            battleContext.beginPath(); battleContext.moveTo(10 * fx, -14); battleContext.lineTo(16 * fx, -10); battleContext.lineTo(11 * fx, -5); battleContext.closePath(); battleContext.fill();
            break;
          }
          case "gun": {     // 骨棒：白色粗短棒
            battleContext.strokeStyle = "#d8d0c0"; battleContext.lineWidth = 4;
            battleContext.beginPath(); battleContext.moveTo(-2 * fx, 2); battleContext.lineTo(12 * fx, -18); battleContext.stroke();
            battleContext.fillStyle = "#d8d0c0";
            battleContext.beginPath(); battleContext.arc(12 * fx, -18, 3, 0, Math.PI * 2); battleContext.fill();
            break;
          }
          case "chazi": {   // 钢叉：三股叉
            battleContext.strokeStyle = "#7a5a32"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(-4 * fx, 2); battleContext.lineTo(12 * fx, -16); battleContext.stroke();
            battleContext.strokeStyle = "#e8e8e0"; battleContext.lineWidth = 2;
            battleContext.beginPath(); battleContext.moveTo(12 * fx, -16); battleContext.lineTo(16 * fx, -22); battleContext.stroke();
            battleContext.beginPath(); battleContext.moveTo(12 * fx, -16); battleContext.lineTo(19 * fx, -16); battleContext.stroke();
            battleContext.beginPath(); battleContext.moveTo(12 * fx, -16); battleContext.lineTo(16 * fx, -10); battleContext.stroke();
            break;
          }
          case "langya": {  // 狼牙棒：粗棒 + 尖刺
            battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
            battleContext.beginPath(); battleContext.moveTo(-3 * fx, 2); battleContext.lineTo(12 * fx, -18); battleContext.stroke();
            battleContext.fillStyle = "#8a5a2a";
            battleContext.beginPath(); battleContext.arc(13 * fx, -19, 4, 0, Math.PI * 2); battleContext.fill();
            battleContext.strokeStyle = "#e8e8e0"; battleContext.lineWidth = 1.5;
            for (let k = 0; k < 5; k++) {
              const a = Math.PI * 2 * k / 5 + 0.5;
              battleContext.beginPath(); battleContext.moveTo(13 * fx + Math.cos(a) * 4, -19 + Math.sin(a) * 4); battleContext.lineTo(13 * fx + Math.cos(a) * 7, -19 + Math.sin(a) * 7); battleContext.stroke();
            }
            break;
          }
          case "podao": {   // 朴刀：宽刃长柄单刀
            battleContext.strokeStyle = "#6a4a2a"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(-4 * fx, 2); battleContext.lineTo(14 * fx, -18); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#8a8a80"; battleContext.lineWidth = 1.5;
            battleContext.beginPath();
            battleContext.moveTo(14 * fx, -18);
            battleContext.lineTo(22 * fx, -20);
            battleContext.lineTo(18 * fx, -8);
            battleContext.closePath(); battleContext.fill(); battleContext.stroke();
            break;
          }
          case "shuihuo": { // 水火棍：红黑相间长棍
            battleContext.lineWidth = 4;
            battleContext.strokeStyle = "#6a2a2a";   // 上半段：红
            battleContext.beginPath(); battleContext.moveTo(-4 * fx, 2); battleContext.lineTo(7 * fx, -11); battleContext.stroke();
            battleContext.strokeStyle = "#2a2a2a";   // 下半段：黑
            battleContext.beginPath(); battleContext.moveTo(7 * fx, -11); battleContext.lineTo(18 * fx, -24); battleContext.stroke();
            battleContext.fillStyle = "#8a5a32";
            battleContext.beginPath(); battleContext.arc(-4 * fx, 2, 2.5, 0, Math.PI * 2); battleContext.fill();
            battleContext.beginPath(); battleContext.arc(18 * fx, -24, 2.5, 0, Math.PI * 2); battleContext.fill();
            break;
          }
          case "gangdao": { // 腰刀：短柄细长弧刃单刀
            battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(6 * fx, -8); battleContext.stroke();
            battleContext.strokeStyle = "#e8e8e0"; battleContext.lineWidth = 2.5;
            battleContext.beginPath(); battleContext.moveTo(6 * fx, -8); battleContext.lineTo(16 * fx, -16); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#8a8a80"; battleContext.lineWidth = 1;
            battleContext.beginPath();
            battleContext.moveTo(16 * fx, -16); battleContext.lineTo(18 * fx, -17); battleContext.lineTo(14 * fx, -13); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
            break;
          }
          case "duanbang": { // 短棒：粗短木棒 + 麻绳缠绕
            battleContext.strokeStyle = "#7a5a32"; battleContext.lineWidth = 5;
            battleContext.beginPath(); battleContext.moveTo(-2 * fx, 2); battleContext.lineTo(14 * fx, -16); battleContext.stroke();
            battleContext.strokeStyle = "#c9b8a0"; battleContext.lineWidth = 1.5;
            battleContext.beginPath(); battleContext.moveTo(2 * fx, -2); battleContext.lineTo(3 * fx, -4); battleContext.stroke();
            battleContext.beginPath(); battleContext.moveTo(6 * fx, -7); battleContext.lineTo(7 * fx, -9); battleContext.stroke();
            battleContext.beginPath(); battleContext.moveTo(10 * fx, -12); battleContext.lineTo(11 * fx, -14); battleContext.stroke();
            break;
          }
          default: {        // 短刀（斧头状）
            battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 3;
            battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(10 * fx, -14); battleContext.stroke();
            battleContext.fillStyle = "#e8e8e0";
            battleContext.beginPath(); battleContext.moveTo(10 * fx, -14); battleContext.lineTo(16 * fx, -10); battleContext.lineTo(11 * fx, -5); battleContext.closePath(); battleContext.fill();
          }
        }
        battleContext.restore();
      }

      function drawMob(m) {
        const x = m.x, feet = m.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2;
        const walk = Math.sin(battle.elapsed * 8 + m.x) * 2;
        const fx = battle.player.x > m.x ? 1 : -1;  // 面向玩家
        const id = battle.scenarioId;
        const isChangban = id === "changban";
        const isHulaoguan = id === "hulaoguan";
        const isXiyou = id === "danao" || id === "baigujing" || id === "huoyanshan" || id === "shituoling";
        const isShuihu = id === "jingyanggang" || id === "shanshenmiao" || id === "zhujiazhuang" || id === "leitai";

        // 影子
        battleContext.fillStyle = "rgba(24,37,30,.22)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 3, 14, 4, 0, 0, Math.PI * 2); battleContext.fill();

        // 西游小怪：天兵天将（银甲）或妖怪（青面獠牙）
        if (isXiyou) {
          // 天兵/妖兵（青面小妖）
          const isTianbing = id === "danao";
          battleContext.fillStyle = isTianbing ? "#5a6a7a" : "#4a5a4a";
          battleContext.beginPath(); battleContext.roundRect(x - 12, feet - 34, 24, 34, 6); battleContext.fill();
          battleContext.strokeStyle = "#18251e"; battleContext.stroke();
          // 甲片
          battleContext.fillStyle = isTianbing ? "#8a9aac" : "#6a7a5a";
          battleContext.fillRect(x - 10, feet - 30, 20, 12);
          battleContext.strokeStyle = "#18251e"; battleContext.strokeRect(x - 10, feet - 30, 20, 12);
          // 妖怪头（青面 + 獠牙）或天兵头（银盔）
          battleContext.fillStyle = isTianbing ? "#c9b8a0" : "#6a8a5a";
          battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 42, 10, 0, Math.PI * 2); battleContext.fill();
          battleContext.strokeStyle = "#18251e"; battleContext.stroke();
          if (isTianbing) {
            // 银盔
            battleContext.fillStyle = "#8a9aac";
            battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 43, 10, Math.PI, 0); battleContext.fill();
          } else {
            // 妖怪獠牙
            battleContext.fillStyle = "#e8e8e0";
            battleContext.beginPath(); battleContext.moveTo(x + fx * 6, feet - 36); battleContext.lineTo(x + fx * 9, feet - 33); battleContext.lineTo(x + fx * 6, feet - 32); battleContext.closePath(); battleContext.fill();
          }
          battleContext.fillStyle = "#18251e";
          battleContext.fillRect(x + fx * 3, feet - 44, 2, 2);
          // 武器（按关卡差异化：天兵长枪 / 小妖棍叉狼牙棒）
          let swingX = 0;
          if (m.attacking > 0) swingX = Math.sin((0.25 - m.attacking) / 0.25 * Math.PI);
          drawMobWeapon(x, feet, fx, walk, swingX, mobWeaponType(id));
          battleContext.fillStyle = isTianbing ? "#4a5a6a" : "#3a4a3a";
          battleContext.fillRect(x - 9, feet - 10 + walk, 8, 10); battleContext.fillRect(x + 1, feet - 10 - walk, 8, 10);
          // 血条
          const pctX = Math.max(0, m.hp / m.maxHp);
          battleContext.fillStyle = "rgba(24,37,30,.6)"; battleContext.fillRect(x - 16, feet - 62, 32, 4);
          battleContext.fillStyle = "#ff7862"; battleContext.fillRect(x - 16, feet - 62, 32 * pctX, 4);
          battleContext.restore();
          return;
        }

        // 士卒身体（布衣 + 皮甲）；曹军蓝黑、西凉铁骑暗红铁灰、其余棕色
        // 水浒四色（山贼/打手/庄客/泼皮）：按关卡差异化
        const shuihuBody = id === "jingyanggang" ? "#6b5a43"
                         : id === "shanshenmiao" ? "#3a4450"
                         : id === "zhujiazhuang" ? "#7a6a3a"
                         : "#5a4a3a";
        const shuihuArmor = id === "jingyanggang" ? "#7a5a3a"
                          : id === "shanshenmiao" ? "#4a5560"
                          : id === "zhujiazhuang" ? "#8f7038"
                          : "#6b5a42";
        const shuihuHead = id === "jingyanggang" ? "#5c4a2f"
                         : id === "shanshenmiao" ? "#2e3540"
                         : id === "zhujiazhuang" ? "#5c4a2a"
                         : "#4a3a2c";
        const bodyColor = isShuihu ? shuihuBody : isHulaoguan ? "#5a3a30" : isChangban ? "#4a5560" : "#7a6a4a";
        const armorColor = isShuihu ? shuihuArmor : isHulaoguan ? "#6a4a3a" : isChangban ? "#5c6a78" : "#8f6a3f";
        const headWrap = isShuihu ? shuihuHead : isHulaoguan ? "#3a2a22" : isChangban ? "#333a44" : "#5c4a2f";
        battleContext.fillStyle = bodyColor;
        battleContext.beginPath(); battleContext.roundRect(x - 12, feet - 34, 24, 34, 6); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 皮甲胸甲
        battleContext.fillStyle = armorColor;
        battleContext.fillRect(x - 10, feet - 30, 20, 12);
        battleContext.strokeStyle = "#18251e"; battleContext.fillRect(x - 10, feet - 30, 20, 12);
        // 头（包着布巾）
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 42, 10, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 布巾
        battleContext.fillStyle = headWrap;
        battleContext.beginPath(); battleContext.arc(x + fx * 1, feet - 43, 10, Math.PI, 0); battleContext.fill();
        // 眼睛
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x + fx * 3, feet - 44, 2, 2);

        // 武器（按关卡差异化：长枪/戟/刀盾/短刀，攻击时带挥砍动画）
        let swing = 0;
        if (m.attacking > 0) swing = Math.sin((0.25 - m.attacking) / 0.25 * Math.PI);
        drawMobWeapon(x, feet, fx, walk, swing, mobWeaponType(id));

        // 腿
        battleContext.fillStyle = isHulaoguan ? "#3a2a22" : isChangban ? "#333a44" : "#5c4a2f";
        battleContext.fillRect(x - 9, feet - 10 + walk, 8, 10); battleContext.fillRect(x + 1, feet - 10 - walk, 8, 10);

        // 血条
        const pct = Math.max(0, m.hp / m.maxHp);
        battleContext.fillStyle = "rgba(24,37,30,.6)"; battleContext.fillRect(x - 16, feet - 62, 32, 4);
        battleContext.fillStyle = "#ff7862"; battleContext.fillRect(x - 16, feet - 62, 32 * pct, 4);
        battleContext.restore();
      }

      function drawBoss(b) {
        const id = battle.scenarioId;
        // 按剧本分发到各具特色的 Boss 绘制（贴合原著，不雷同）
        if (id === "wusheng") return drawHuaxiong(b);       // 1-1 华雄
        if (id === "changban") return drawZhanghe(b);       // 1-2 张郃
        if (id === "hulaoguan") return drawLvbu(b);         // 1-3 吕布
        if (id === "chibi") return drawCaoCao(b);           // 1-4 曹操
        if (id === "danao") return drawNezha(b);            // 2-1 哪吒
        if (id === "baigujing") return drawBaigujing(b);    // 2-2 白骨精
        if (id === "huoyanshan") return drawNiuMowang(b);   // 2-3 牛魔王
        if (id === "shituoling") return drawDapeng(b);      // 2-4 大鹏
        if (id === "jingyanggang") return drawLaohu(b);      // 3-1 吊睛白额大虫
        if (id === "shanshenmiao") return drawLuqian(b);     // 3-2 陆谦
        if (id === "zhujiazhuang") return drawLuanyuting(b); // 3-3 栾廷玉
        if (id === "leitai") return drawRenyuan(b);          // 3-4 擎天柱任原
        drawWarlordBoss(b);                                  // 兜底
      }

      // —— Boss 攻击动画：由 b.attacking（前摇计时）驱动 0→1→0 曲线 ——
      function bossSwing(b) {
        if (!b || !(b.attacking > 0)) return 0;
        return Math.sin((1 - b.attacking / BOSS_ATTACK_WINDUP) * Math.PI);
      }

      // 通用重甲武将（兜底，仍保留旧样式）
      function drawWarlordBoss(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 2;
        const isChangban = battle.scenarioId === "changban";
        const isLvbu = battle.scenarioId === "hulaoguan";

        if (b.enraged) {
          const glow = 0.5 + Math.sin(battle.elapsed * 10) * 0.3;
          battleContext.shadowColor = `rgba(255,60,40,${glow})`;
          battleContext.shadowBlur = 26;
          battleContext.strokeStyle = "#ff3c28";
          battleContext.lineWidth = 3.5;
          battleContext.beginPath(); battleContext.roundRect(x - 40, feet - 100, 80, 100, 14); battleContext.stroke();
          battleContext.shadowBlur = 0;
        }
        battleContext.fillStyle = "rgba(24,37,30,.3)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 5, 40, 8, 0, 0, Math.PI * 2); battleContext.fill();
        const capeSway = Math.sin(battle.elapsed * 3) * 5;
        const capeColor = isLvbu ? "#8a2020" : isChangban ? "#2a3a50" : "#5a3a20";
        battleContext.fillStyle = capeColor;
        battleContext.beginPath();
        battleContext.moveTo(x - 24, feet - 88);
        battleContext.quadraticCurveTo(x - 44 - capeSway, feet - 60, x - 46 - capeSway, feet - 12);
        battleContext.lineTo(x + 30 - capeSway, feet - 8);
        battleContext.quadraticCurveTo(x + 26, feet - 50, x + 20, feet - 84);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();
        const bodyColor = isLvbu ? "#7a3a2a" : isChangban ? "#3a4656" : "#4a2f1d";
        const bodyHi = isLvbu ? "#a04a34" : isChangban ? "#4e5c70" : "#6a4528";
        const bodyLo = isLvbu ? "#5a2a1a" : isChangban ? "#28303e" : "#38220f";
        const bodyGradB = battleContext.createLinearGradient(0, feet - 96, 0, feet);
        bodyGradB.addColorStop(0, bodyHi); bodyGradB.addColorStop(.5, bodyColor); bodyGradB.addColorStop(1, bodyLo);
        battleContext.fillStyle = bodyGradB;
        battleContext.beginPath(); battleContext.roundRect(x - 38, feet - 96, 76, 96, 14); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          const yy = feet - 86 + i * 18;
          battleContext.beginPath(); battleContext.moveTo(x - 34, yy); battleContext.lineTo(x + 34, yy); battleContext.stroke();
        }
        const mirrorC = isLvbu ? "#f0d868" : isChangban ? "#c4d6e4" : "#e8c868";
        const mirrorM = isLvbu ? "#e8c84a" : isChangban ? "#9fb4c8" : "#d7b45a";
        const mirrorGradB = battleContext.createRadialGradient(x - 3, feet - 72, 2, x, feet - 68, 12);
        mirrorGradB.addColorStop(0, mirrorC); mirrorGradB.addColorStop(.6, mirrorM); mirrorGradB.addColorStop(1, "#7a5a1a");
        battleContext.fillStyle = mirrorGradB;
        battleContext.beginPath(); battleContext.arc(x, feet - 68, 11, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.beginPath(); battleContext.arc(x, feet - 68, 11, 0, Math.PI * 2); battleContext.stroke();
        battleContext.fillStyle = "rgba(255,255,255,.65)";
        battleContext.beginPath(); battleContext.arc(x - 3, feet - 72, 2.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = isLvbu ? "#c98d5f" : isChangban ? "#8a94a4" : "#8f4a3c";
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 112 + idleBob, 20, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = isLvbu ? "#5a2a1a" : isChangban ? "#2e3440" : "#2a2a2a";
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 114 + idleBob, 22, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        if (isLvbu) {
          battleContext.strokeStyle = "#e04838"; battleContext.lineWidth = 3;
          battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 2, feet - 132 + idleBob); battleContext.quadraticCurveTo(x + fx * 2 - 12, feet - 146, x + fx * 2 - 18, feet - 142); battleContext.stroke();
          battleContext.beginPath(); battleContext.moveTo(x + fx * 2 + 2, feet - 132 + idleBob); battleContext.quadraticCurveTo(x + fx * 2 + 12, feet - 146, x + fx * 2 + 18, feet - 142); battleContext.stroke();
          battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 3, feet - 130 + idleBob); battleContext.lineTo(x + fx * 2, feet - 136 + idleBob); battleContext.lineTo(x + fx * 2 + 3, feet - 130 + idleBob); battleContext.closePath(); battleContext.fill();
        } else {
          battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 3, feet - 130 + idleBob); battleContext.lineTo(x + fx * 2, feet - 140 + idleBob); battleContext.lineTo(x + fx * 2 + 3, feet - 130 + idleBob); battleContext.closePath(); battleContext.fill();
        }
        battleContext.fillStyle = "#f0eddf";
        battleContext.fillRect(x + fx * 2 + 2, feet - 116 + idleBob, 4, 4); battleContext.fillRect(x + fx * 2 - 10, feet - 116 + idleBob, 4, 4);
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x + fx * 2 + 3, feet - 115 + idleBob, 2, 2); battleContext.fillRect(x + fx * 2 - 9, feet - 115 + idleBob, 2, 2);
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2, feet - 98); battleContext.quadraticCurveTo(x + fx * 2 - 3, feet - 90, x + fx * 2 - 6, feet - 84); battleContext.stroke();
        battleContext.save();
        battleContext.translate(x - 14 * fx, feet - 60);
        let bossSw = bossSwing(b);
        battleContext.rotate(fx * (0.5 + idleBob * .006 - bossSw * 1.1));
        if (isLvbu) {
          battleContext.strokeStyle = "#8a3a20"; battleContext.lineWidth = 5;
          battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-12 * fx, -48); battleContext.stroke();
          battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.moveTo(-1 * fx, -2); battleContext.lineTo(-11 * fx, -46); battleContext.stroke();
          battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.moveTo(-12 * fx, -48); battleContext.lineTo(-20 * fx, -50); battleContext.lineTo(-12 * fx, -38); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
          battleContext.fillStyle = "#e8e8e0";
          battleContext.beginPath(); battleContext.moveTo(-10 * fx, -44); battleContext.quadraticCurveTo(-16 * fx, -40, -10 * fx, -34); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
          battleContext.fillStyle = "#c0392b";
          battleContext.beginPath(); battleContext.arc(-12 * fx, -40, 3, 0, Math.PI * 2); battleContext.fill();
        } else if (isChangban) {
          battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 5;
          battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-10 * fx, -44); battleContext.stroke();
          battleContext.strokeStyle = "#c8d0d8"; battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.moveTo(-1 * fx, -2); battleContext.lineTo(-9 * fx, -42); battleContext.stroke();
          battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.moveTo(-10 * fx, -44); battleContext.lineTo(-18 * fx, -46); battleContext.lineTo(-10 * fx, -34); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
          battleContext.fillStyle = "#c0392b";
          battleContext.beginPath(); battleContext.arc(-10 * fx, -38, 3, 0, Math.PI * 2); battleContext.fill();
        } else {
          battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 5;
          battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-8 * fx, -34); battleContext.stroke();
          battleContext.fillStyle = "#c9c9c0"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.moveTo(-8 * fx, -34); battleContext.lineTo(-20 * fx, -26); battleContext.quadraticCurveTo(-26 * fx, -20, -22 * fx, -14); battleContext.lineTo(-10 * fx, -20); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        }
        battleContext.restore();
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x - 30, feet - 14, 26, 14); battleContext.fillRect(x + 4, feet - 14, 26, 14);
        const pct = Math.max(0, b.hp / b.maxHp);
        battleContext.fillStyle = "rgba(24,37,30,.75)"; battleContext.fillRect(x - 42, feet - 150, 84, 10);
        battleContext.fillStyle = "#ff7862"; battleContext.fillRect(x - 42, feet - 150, 84 * pct, 10);
        battleContext.strokeStyle = "#f0eddf"; battleContext.lineWidth = 1; battleContext.strokeRect(x - 42, feet - 150, 84, 10);
        battleContext.restore();
      }

      // —— 华雄（1-1 汜水关）：棕甲大刀，狂暴时攻速大增 ——
      function drawHuaxiong(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 1.5;
        const sw = bossSwing(b);
        const lean = sw * 0.28 * fx;

        if (b.enraged) {
          const glow = 0.5 + Math.sin(battle.elapsed * 10) * 0.3;
          battleContext.shadowColor = `rgba(255,60,40,${glow})`; battleContext.shadowBlur = 26;
          battleContext.strokeStyle = "#ff3c28"; battleContext.lineWidth = 3.5;
          battleContext.beginPath(); battleContext.roundRect(x - 34, feet - 96, 68, 96, 14); battleContext.stroke();
          battleContext.shadowBlur = 0;
        }
        drawBossShadow(x, feet, 32);

        // 棕披风
        const capeSway = Math.sin(battle.elapsed * 3) * 4 + sw * 12 * fx;
        battleContext.fillStyle = "#5a3a20";
        battleContext.beginPath();
        battleContext.moveTo(x - 20, feet - 84);
        battleContext.quadraticCurveTo(x - 40 - capeSway, feet - 56, x - 42 - capeSway, feet - 10);
        battleContext.lineTo(x + 24 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 24, feet - 48, x + 18, feet - 80);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 双腿（可动弓步，挥刀时前跨）
        const lunge = sw * 10;
        battleContext.fillStyle = "#38220f";
        limb(x - 8 + lunge * fx, feet - 14, 14, 0.2 * fx, 11, "#38220f");
        limb(x + 8 - lunge * .5 * fx, feet - 14, 14, -0.2 * fx, 11, "#38220f");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 16 + lunge * fx, feet - 4, 16, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x - 2 - lunge * .5 * fx, feet - 4, 16, 4, 2); battleContext.fill();

        // 棕甲身躯（随躯干前倾，比旧版修长）
        battleContext.save();
        battleContext.translate(x, feet - 58);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -34, 0, 6);
        bodyGrad.addColorStop(0, "#6a4528"); bodyGrad.addColorStop(.5, "#4a2f1d"); bodyGrad.addColorStop(1, "#38220f");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-24, -34, 48, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          battleContext.beginPath(); battleContext.moveTo(-20, -28 + i * 12); battleContext.lineTo(20, -28 + i * 12); battleContext.stroke();
        }
        // 护心镜
        const mir = battleContext.createRadialGradient(-2, -8, 2, 0, -6, 9);
        mir.addColorStop(0, "#e8c868"); mir.addColorStop(.6, "#d7b45a"); mir.addColorStop(1, "#7a5a1a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -6, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "rgba(255,255,255,.65)";
        battleContext.beginPath(); battleContext.arc(-2, -8, 2, 0, Math.PI * 2); battleContext.fill();

        // 持大刀手臂（可动：劈砍）
        battleContext.save();
        battleContext.translate(12 * fx, -10);
        battleContext.rotate((sw * 1.6 - 0.4) * fx);
        limb(0, 0, 16, 0, 8, "#4a2f1d");
        battleContext.translate(0, -16);
        battleContext.rotate(sw * 1.8 * fx);
        limb(0, 0, 14, 0, 7, "#38220f");
        battleContext.fillStyle = "#8f4a3c";
        battleContext.beginPath(); battleContext.arc(0, -14, 4, 0, Math.PI * 2); battleContext.fill();
        // 大刀
        battleContext.translate(0, -15);
        battleContext.rotate(-0.3 * fx);
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 5;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-6 * fx, -30); battleContext.stroke();
        battleContext.fillStyle = "#c9c9c0"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.moveTo(-6 * fx, -30); battleContext.lineTo(-18 * fx, -24); battleContext.quadraticCurveTo(-24 * fx, -20, -20 * fx, -14); battleContext.lineTo(-8 * fx, -18);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 头颅（铁盔 + 怒目，攻击时怒目）
        const headX = x + fx * 3, headY = feet - 84 + idleBob * .4;
        battleContext.fillStyle = "#8f4a3c";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 15, 16, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#2a2a2a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 4, 16, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.moveTo(headX - 2, headY - 18); battleContext.lineTo(headX, headY - 26); battleContext.lineTo(headX + 2, headY - 18); battleContext.closePath(); battleContext.fill();
        // 怒目
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, sw > 0 ? 4 : 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, 1.5, 0, Math.PI * 2); battleContext.fill();
        // 胡须
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX, headY + 12); battleContext.quadraticCurveTo(headX - 4, headY + 26, headX - 8, headY + 38); battleContext.stroke();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 张郃（1-2 长坂坡）：蓝黑甲长枪，骑兵统帅，枪法凌厉 ——
      function drawZhanghe(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4 + 1) * 1.5;
        const sw = bossSwing(b);
        const lean = sw * 0.3 * fx;

        if (b.enraged) {
          const glow = 0.5 + Math.sin(battle.elapsed * 10) * 0.3;
          battleContext.shadowColor = `rgba(255,60,40,${glow})`; battleContext.shadowBlur = 26;
          battleContext.strokeStyle = "#ff3c28"; battleContext.lineWidth = 3.5;
          battleContext.beginPath(); battleContext.roundRect(x - 34, feet - 96, 68, 96, 14); battleContext.stroke();
          battleContext.shadowBlur = 0;
        }
        drawBossShadow(x, feet, 32);

        // 蓝黑披风
        const capeSway = Math.sin(battle.elapsed * 3) * 4 + sw * 12 * fx;
        battleContext.fillStyle = "#2a3a50";
        battleContext.beginPath();
        battleContext.moveTo(x - 20, feet - 84);
        battleContext.quadraticCurveTo(x - 40 - capeSway, feet - 56, x - 42 - capeSway, feet - 10);
        battleContext.lineTo(x + 24 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 24, feet - 48, x + 18, feet - 80);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 双腿（可动弓步）
        const lunge = sw * 10;
        battleContext.fillStyle = "#28303e";
        limb(x - 8 + lunge * fx, feet - 14, 14, 0.2 * fx, 11, "#28303e");
        limb(x + 8 - lunge * .5 * fx, feet - 14, 14, -0.2 * fx, 11, "#28303e");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 16 + lunge * fx, feet - 4, 16, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x - 2 - lunge * .5 * fx, feet - 4, 16, 4, 2); battleContext.fill();

        // 蓝黑甲身躯
        battleContext.save();
        battleContext.translate(x, feet - 58);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -34, 0, 6);
        bodyGrad.addColorStop(0, "#4e5c70"); bodyGrad.addColorStop(.5, "#3a4656"); bodyGrad.addColorStop(1, "#28303e");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-24, -34, 48, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          battleContext.beginPath(); battleContext.moveTo(-20, -28 + i * 12); battleContext.lineTo(20, -28 + i * 12); battleContext.stroke();
        }
        const mir = battleContext.createRadialGradient(-2, -8, 2, 0, -6, 9);
        mir.addColorStop(0, "#c4d6e4"); mir.addColorStop(.6, "#9fb4c8"); mir.addColorStop(1, "#4a5a6a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -6, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "rgba(255,255,255,.7)";
        battleContext.beginPath(); battleContext.arc(-2, -8, 2, 0, Math.PI * 2); battleContext.fill();

        // 持长枪手臂（可动：突刺）
        battleContext.save();
        battleContext.translate(12 * fx, -10);
        battleContext.rotate((sw * 1.2 - 0.3) * fx);
        limb(0, 0, 16, 0, 8, "#3a4656");
        battleContext.translate(0, -16);
        battleContext.rotate(sw * 1.2 * fx);
        limb(0, 0, 14, 0, 7, "#28303e");
        battleContext.fillStyle = "#8a94a4";
        battleContext.beginPath(); battleContext.arc(0, -14, 4, 0, Math.PI * 2); battleContext.fill();
        // 长枪
        battleContext.translate(0, -15);
        battleContext.rotate(-0.15 * fx);
        battleContext.strokeStyle = "#9aa2a8"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-8 * fx, -36); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath();
        battleContext.moveTo(-8 * fx, -36); battleContext.lineTo(-16 * fx, -38); battleContext.lineTo(-8 * fx, -28); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.arc(-8 * fx, -32, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        battleContext.restore();

        // 头颅（铁盔 + 怒目）
        const headX = x + fx * 3, headY = feet - 84 + idleBob * .4;
        battleContext.fillStyle = "#8a94a4";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 15, 16, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#2e3440";
        battleContext.beginPath(); battleContext.arc(headX, headY - 4, 16, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.moveTo(headX - 2, headY - 18); battleContext.lineTo(headX, headY - 26); battleContext.lineTo(headX + 2, headY - 18); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, sw > 0 ? 4 : 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, 1.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX, headY + 12); battleContext.quadraticCurveTo(headX - 4, headY + 26, headX - 8, headY + 38); battleContext.stroke();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 吕布（1-3 虎牢关）：赤金甲方天画戟，人中吕布，无双飞将 ——
      function drawLvbu(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4 + 2) * 1.5;
        const sw = bossSwing(b);
        const lean = sw * 0.32 * fx;

        if (b.enraged) {
          const glow = 0.5 + Math.sin(battle.elapsed * 10) * 0.3;
          battleContext.shadowColor = `rgba(255,60,40,${glow})`; battleContext.shadowBlur = 30;
          battleContext.strokeStyle = "#ff3c28"; battleContext.lineWidth = 4;
          battleContext.beginPath(); battleContext.roundRect(x - 36, feet - 100, 72, 100, 14); battleContext.stroke();
          battleContext.shadowBlur = 0;
        }
        drawBossShadow(x, feet, 34);

        // 赤红披风
        const capeSway = Math.sin(battle.elapsed * 3) * 5 + sw * 14 * fx;
        battleContext.fillStyle = "#8a2020";
        battleContext.beginPath();
        battleContext.moveTo(x - 20, feet - 86);
        battleContext.quadraticCurveTo(x - 42 - capeSway, feet - 58, x - 44 - capeSway, feet - 12);
        battleContext.lineTo(x + 26 - capeSway * .5, feet - 8);
        battleContext.quadraticCurveTo(x + 26, feet - 50, x + 19, feet - 82);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 双腿（可动弓步）
        const lunge = sw * 11;
        battleContext.fillStyle = "#5a2a1a";
        limb(x - 8 + lunge * fx, feet - 14, 14, 0.2 * fx, 11, "#5a2a1a");
        limb(x + 8 - lunge * .5 * fx, feet - 14, 14, -0.2 * fx, 11, "#5a2a1a");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 16 + lunge * fx, feet - 4, 16, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x - 2 - lunge * .5 * fx, feet - 4, 16, 4, 2); battleContext.fill();

        // 赤金甲身躯
        battleContext.save();
        battleContext.translate(x, feet - 58);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -34, 0, 6);
        bodyGrad.addColorStop(0, "#a04a34"); bodyGrad.addColorStop(.5, "#7a3a2a"); bodyGrad.addColorStop(1, "#5a2a1a");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-24, -34, 48, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          battleContext.beginPath(); battleContext.moveTo(-20, -28 + i * 12); battleContext.lineTo(20, -28 + i * 12); battleContext.stroke();
        }
        const mir = battleContext.createRadialGradient(-2, -8, 2, 0, -6, 9);
        mir.addColorStop(0, "#f0d868"); mir.addColorStop(.6, "#e8c84a"); mir.addColorStop(1, "#7a5a1a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -6, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "rgba(255,255,255,.7)";
        battleContext.beginPath(); battleContext.arc(-2, -8, 2, 0, Math.PI * 2); battleContext.fill();

        // 持方天画戟手臂（可动：劈砍）
        battleContext.save();
        battleContext.translate(12 * fx, -10);
        battleContext.rotate((sw * 1.7 - 0.4) * fx);
        limb(0, 0, 16, 0, 8, "#7a3a2a");
        battleContext.translate(0, -16);
        battleContext.rotate(sw * 1.9 * fx);
        limb(0, 0, 14, 0, 7, "#5a2a1a");
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(0, -14, 4, 0, Math.PI * 2); battleContext.fill();
        // 方天画戟
        battleContext.translate(0, -15);
        battleContext.rotate(-0.3 * fx);
        battleContext.strokeStyle = "#8a3a20"; battleContext.lineWidth = 5;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-10 * fx, -40); battleContext.stroke();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(-1 * fx, -2); battleContext.lineTo(-9 * fx, -38); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(-10 * fx, -40); battleContext.lineTo(-18 * fx, -42); battleContext.lineTo(-10 * fx, -32); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0";
        battleContext.beginPath(); battleContext.moveTo(-8 * fx, -36); battleContext.quadraticCurveTo(-14 * fx, -33, -8 * fx, -28); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.arc(-10 * fx, -33, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        battleContext.restore();

        // 头颅（铁盔 + 双雉翎 + 怒目）
        const headX = x + fx * 3, headY = feet - 84 + idleBob * .4;
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 15, 16, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#5a2a1a";
        battleContext.beginPath(); battleContext.arc(headX, headY - 4, 16, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 双雉翎（长翎，攻击时甩动）
        battleContext.strokeStyle = "#e04838"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX - 2, headY - 16); battleContext.quadraticCurveTo(headX - 12, headY - 30 + sw * 4, headX - 18, headY - 26); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 2, headY - 16); battleContext.quadraticCurveTo(headX + 12, headY - 30 + sw * 4, headX + 18, headY - 26); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.moveTo(headX - 3, headY - 14); battleContext.lineTo(headX, headY - 20); battleContext.lineTo(headX + 3, headY - 14); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, sw > 0 ? 4 : 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, 1.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX, headY + 12); battleContext.quadraticCurveTo(headX - 4, headY + 26, headX - 8, headY + 38); battleContext.stroke();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 通用 Boss 血条（供新 Boss 复用）——
      function drawBossHpBar(x, feet, hp, maxHp) {
        const pct = Math.max(0, hp / maxHp);
        battleContext.fillStyle = "rgba(24,37,30,.75)"; battleContext.fillRect(x - 42, feet - 150, 84, 10);
        battleContext.fillStyle = "#ff7862"; battleContext.fillRect(x - 42, feet - 150, 84 * pct, 10);
        battleContext.strokeStyle = "#f0eddf"; battleContext.lineWidth = 1; battleContext.strokeRect(x - 42, feet - 150, 84, 10);
      }
      function drawBossGlow(b, x, feet, w, h) {
        if (!b.enraged) return;
        const glow = 0.5 + Math.sin(battle.elapsed * 10) * 0.3;
        battleContext.shadowColor = `rgba(255,60,40,${glow})`;
        battleContext.shadowBlur = 26;
        battleContext.strokeStyle = "#ff3c28";
        battleContext.lineWidth = 3.5;
        battleContext.beginPath(); battleContext.roundRect(x - w / 2, feet - h, w, h, 14); battleContext.stroke();
        battleContext.shadowBlur = 0;
      }
      function drawBossShadow(x, feet, rx) {
        battleContext.fillStyle = "rgba(24,37,30,.3)";
        battleContext.beginPath(); battleContext.ellipse(x, feet + 5, rx, 8, 0, 0, Math.PI * 2); battleContext.fill();
      }

      // —— 哪吒（大闹天宫）：少年莲花化身，三头六臂，脚踏风火轮，手持乾坤圈 ——
      function drawNezha(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 2.5;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 5) * 2;
        const sw = bossSwing(b);
        const lean = sw * 0.22 * fx;
        drawBossGlow(b, x, feet, 84, 104);
        drawBossShadow(x, feet, 36);

        // 混天绫（红色飘带，环绕周身，攻击时大幅甩动）
        const sway = Math.sin(battle.elapsed * 4) * 6 + sw * 16 * fx;
        battleContext.strokeStyle = "#e03a2e"; battleContext.lineWidth = 5; battleContext.lineCap = "round";
        battleContext.beginPath(); battleContext.moveTo(x - 20, feet - 60);
        battleContext.quadraticCurveTo(x - 48 - sway, feet - 40, x - 40 - sway, feet - 8);
        battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 20, feet - 60);
        battleContext.quadraticCurveTo(x + 46 + sway, feet - 44, x + 40 + sway, feet - 10);
        battleContext.stroke();
        battleContext.lineCap = "round";

        // 莲花裙（下身，红白莲瓣）
        battleContext.fillStyle = "#d84a3a";
        battleContext.beginPath(); battleContext.moveTo(x - 20, feet - 58);
        battleContext.quadraticCurveTo(x - 24, feet - 16, x - 18, feet - 2);
        battleContext.lineTo(x + 18, feet - 2);
        battleContext.quadraticCurveTo(x + 24, feet - 16, x + 20, feet - 58);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 莲瓣纹
        battleContext.fillStyle = "#f0c8c0";
        for (let i = -1; i <= 1; i++) {
          battleContext.beginPath(); battleContext.arc(x + i * 12, feet - 40, 6, 0, Math.PI * 2); battleContext.fill();
        }

        // 上身（肚兜式战衣，红肚兜 + 金色边）
        const bodyGrad = battleContext.createLinearGradient(0, feet - 78, 0, feet - 50);
        bodyGrad.addColorStop(0, "#f0a8a0"); bodyGrad.addColorStop(1, "#d84a3a");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(x - 17, feet - 74, 34, 26, 8); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2; battleContext.stroke();
        // 金项圈
        battleContext.fillStyle = "#f0d868";
        battleContext.beginPath(); battleContext.roundRect(x - 8, feet - 76, 16, 4, 2); battleContext.fill();

        // 三个头（三头六臂：主头 + 左右两个侧头）
        const heads = [-16, 0, 16];
        for (let i = 0; i < 3; i++) {
          const hx = x + heads[i];
          const hy = feet - 92 + idleBob + (i === 0 ? 0 : 3);
          // 脸
          battleContext.fillStyle = "#f5d0a8";
          battleContext.beginPath(); battleContext.arc(hx + fx * 2, hy, 10, 0, Math.PI * 2); battleContext.fill();
          battleContext.strokeStyle = "#18251e"; battleContext.stroke();
          // 发髻（双抓髻）
          battleContext.fillStyle = "#2a1a10";
          battleContext.beginPath(); battleContext.arc(hx + fx * 2 - 6, hy - 9, 4, 0, Math.PI * 2); battleContext.fill();
          battleContext.beginPath(); battleContext.arc(hx + fx * 2 + 6, hy - 9, 4, 0, Math.PI * 2); battleContext.fill();
          // 眼
          battleContext.fillStyle = "#18251e";
          battleContext.fillRect(hx + fx * 2 + 2, hy - 2, 3, 3); battleContext.fillRect(hx + fx * 2 - 6, hy - 2, 3, 3);
          // 额头红点（莲花印记）
          battleContext.fillStyle = "#e03a2e";
          battleContext.beginPath(); battleContext.arc(hx + fx * 2, hy - 6, 2, 0, Math.PI * 2); battleContext.fill();
        }

        // 六臂（持枪、乾坤圈、混天绫等）
        battleContext.strokeStyle = "#f5d0a8"; battleContext.lineWidth = 5;
        for (let i = -2; i <= 2; i++) {
          if (i === 0) continue;
          battleContext.beginPath(); battleContext.moveTo(x + i * 8, feet - 68);
          battleContext.lineTo(x + i * 22, feet - 44); battleContext.stroke();
        }
        // 火尖枪（右手主臂，攻击时突刺）
        battleContext.save();
        battleContext.translate(x + 8 * fx, feet - 66);
        battleContext.rotate(fx * (0.8 - sw * 1.3));
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(0, -40); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(0, -40); battleContext.lineTo(-4, -50); battleContext.lineTo(0, -46); battleContext.lineTo(4, -50); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 枪头红缨
        battleContext.fillStyle = "#e03a2e";
        battleContext.beginPath(); battleContext.arc(0, -42, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        // 乾坤圈（金色圆环，左手，攻击时前掷）
        battleContext.fillStyle = "#f0d868"; battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 3;
        battleContext.save();
        battleContext.translate(x - 20 * fx - sw * 8 * fx, feet - 46);
        battleContext.beginPath(); battleContext.arc(0, 0, 9, 0, Math.PI * 2); battleContext.stroke();
        battleContext.restore();

        // 风火轮（脚下两团火焰轮）
        for (const s of [-1, 1]) {
          const wx = x + s * 18, wy = feet - 4;
          battleContext.fillStyle = "#ff7840";
          battleContext.beginPath(); battleContext.ellipse(wx, wy, 12, 5, 0, 0, Math.PI * 2); battleContext.fill();
          battleContext.fillStyle = "#ffd060";
          battleContext.beginPath(); battleContext.ellipse(wx, wy - 2, 8, 3, 0, 0, Math.PI * 2); battleContext.fill();
          // 火焰尖
          battleContext.fillStyle = "#ff9040";
          battleContext.beginPath(); battleContext.moveTo(wx - 8, wy - 4); battleContext.lineTo(wx - 13, wy - 12); battleContext.lineTo(wx - 4, wy - 5); battleContext.closePath(); battleContext.fill();
          battleContext.beginPath(); battleContext.moveTo(wx + 8, wy - 4); battleContext.lineTo(wx + 13, wy - 12); battleContext.lineTo(wx + 4, wy - 5); battleContext.closePath(); battleContext.fill();
        }

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 曹操（赤壁）：一代枭雄，华服锦袍 + 倚天剑，头戴远游冠 ——
      function drawCaoCao(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 2;
        const sw = bossSwing(b);
        const lean = sw * 0.2 * fx;
        drawBossGlow(b, x, feet, 80, 100);
        drawBossShadow(x, feet, 38);

        // 紫黑锦袍（长袍拖地，绣金边）
        const robeSway = Math.sin(battle.elapsed * 3) * 5 + sw * 10 * fx;
        battleContext.fillStyle = "#2a2a3a";
        battleContext.beginPath();
        battleContext.moveTo(x - 30, feet - 80);
        battleContext.quadraticCurveTo(x - 40 - robeSway, feet - 30, x - 36, feet - 4);
        battleContext.lineTo(x + 36, feet - 4);
        battleContext.quadraticCurveTo(x + 40 + robeSway, feet - 30, x + 30, feet - 80);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 金边云纹
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 28, feet - 60); battleContext.quadraticCurveTo(x, feet - 50, x + 28, feet - 60); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x - 32, feet - 30); battleContext.quadraticCurveTo(x, feet - 22, x + 32, feet - 30); battleContext.stroke();

        // 上身锦袍（暗紫 + 金边，随躯干前倾）
        battleContext.save();
        battleContext.translate(x, feet - 66);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -26, 0, 6);
        bodyGrad.addColorStop(0, "#3a3a50"); bodyGrad.addColorStop(1, "#2a2a3a");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-28, -24, 56, 32, 8); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2; battleContext.stroke();
        // 护心镜（铜镜）
        const mir = battleContext.createRadialGradient(-2, -12, 1, 0, -8, 8);
        mir.addColorStop(0, "#f0d868"); mir.addColorStop(1, "#c8a23a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -8, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#8a6a1a"; battleContext.stroke();
        battleContext.restore();

        // 远游冠（高冠，枭雄标志）
        battleContext.fillStyle = "#1a1a24";
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 100 + idleBob, 16, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 冠（高高耸立的进贤冠）
        battleContext.fillStyle = "#2a2a3a";
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 10, feet - 108 + idleBob); battleContext.lineTo(x + fx * 2, feet - 132 + idleBob); battleContext.lineTo(x + fx * 2 + 10, feet - 108 + idleBob); battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 1.5; battleContext.stroke();
        // 长髯（曹操标志性长须，攻击时甩动）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2, feet - 92); battleContext.quadraticCurveTo(x + fx * 2 - 3, feet - 80 + sw * 4, x + fx * 2 - 6, feet - 68 + sw * 6); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2, feet - 92); battleContext.quadraticCurveTo(x + fx * 2 + 3, feet - 80 + sw * 4, x + fx * 2 + 6, feet - 68 + sw * 6); battleContext.stroke();
        // 细长枭雄眼（攻击时怒睁）
        battleContext.fillStyle = "#f0eddf";
        battleContext.fillRect(x + fx * 2 + 2, feet - 103 + idleBob, 5, sw > 0 ? 3 : 2); battleContext.fillRect(x + fx * 2 - 10, feet - 103 + idleBob, 5, sw > 0 ? 3 : 2);
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x + fx * 2 + 3, feet - 103 + idleBob, 2, 2); battleContext.fillRect(x + fx * 2 - 9, feet - 103 + idleBob, 2, 2);

        // 倚天剑（挥剑砍击：攻击时从腰间拔出劈下）
        battleContext.save();
        battleContext.translate(x + 14 * fx, feet - 58);
        battleContext.rotate(fx * (0.3 - sw * 1.6));
        battleContext.fillStyle = "#c8a23a"; battleContext.fillRect(-3, -2, 6, 4);
        battleContext.strokeStyle = "#c9c9c0"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, -4); battleContext.lineTo(0, -40); battleContext.stroke();
        battleContext.fillStyle = "#e8e8e0"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(0, -40); battleContext.lineTo(-3, -48); battleContext.lineTo(0, -44); battleContext.lineTo(3, -48); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();

        // 战靴
        battleContext.fillStyle = "#1a1a24";
        battleContext.fillRect(x - 24, feet - 12, 22, 12); battleContext.fillRect(x + 2, feet - 12, 22, 12);

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 白骨精（三打白骨精）：骷髅妖姬，白骨嶙峋 + 飘动鬼火 ——
      function drawBaigujing(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 2;
        const sw = bossSwing(b);
        drawBossGlow(b, x, feet, 80, 110);
        drawBossShadow(x, feet, 36);

        // 阴森鬼火环绕
        for (let i = 0; i < 4; i++) {
          const a = battle.elapsed * 3 + i * 1.57;
          const gx = x + Math.cos(a) * 34, gy = feet - 70 + Math.sin(a) * 30;
          battleContext.fillStyle = "rgba(160,220,180,.5)";
          battleContext.beginPath(); battleContext.arc(gx, gy, 4, 0, Math.PI * 2); battleContext.fill();
        }

        // 白骨裙（由肋骨/骨骼组成的裙摆，白色）
        battleContext.fillStyle = "#e8e8dc";
        battleContext.beginPath();
        battleContext.moveTo(x - 22, feet - 62);
        battleContext.quadraticCurveTo(x - 26, feet - 20, x - 20, feet - 2);
        battleContext.lineTo(x + 20, feet - 2);
        battleContext.quadraticCurveTo(x + 26, feet - 20, x + 22, feet - 62);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#9a9a8c"; battleContext.stroke();
        // 肋骨纹（横向骨骼线）
        battleContext.strokeStyle = "#9a9a8c"; battleContext.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const yy = feet - 48 + i * 14;
          battleContext.beginPath(); battleContext.moveTo(x - 20, yy); battleContext.quadraticCurveTo(x, yy - 4, x + 20, yy); battleContext.stroke();
        }

        // 上身（森森白骨 + 露出的肋骨）
        battleContext.fillStyle = "#f0f0e4";
        battleContext.beginPath(); battleContext.roundRect(x - 20, feet - 76, 40, 28, 8); battleContext.fill();
        battleContext.strokeStyle = "#9a9a8c"; battleContext.stroke();
        // 肋骨（中空）
        battleContext.strokeStyle = "#8a8a7c"; battleContext.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const yy = feet - 70 + i * 7;
          battleContext.beginPath(); battleContext.arc(x, yy, 12, 0, Math.PI); battleContext.stroke();
        }

        // 骷髅头（狰狞骷髅）
        battleContext.fillStyle = "#f0f0e4";
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 92 + idleBob, 15, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#9a9a8c"; battleContext.stroke();
        // 空洞眼眶（发光绿眼）
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(x + fx * 2 - 6, feet - 94 + idleBob, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(x + fx * 2 + 6, feet - 94 + idleBob, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#80e0a0";
        battleContext.beginPath(); battleContext.arc(x + fx * 2 - 6, feet - 94 + idleBob, 2, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(x + fx * 2 + 6, feet - 94 + idleBob, 2, 0, Math.PI * 2); battleContext.fill();
        // 鼻洞
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 2, feet - 88 + idleBob); battleContext.lineTo(x + fx * 2, feet - 90 + idleBob); battleContext.lineTo(x + fx * 2 + 2, feet - 88 + idleBob); battleContext.closePath(); battleContext.fill();
        // 獠牙
        battleContext.fillStyle = "#f0f0e4";
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 6, feet - 82 + idleBob); battleContext.lineTo(x + fx * 2 - 3, feet - 78 + idleBob); battleContext.lineTo(x + fx * 2 - 1, feet - 82 + idleBob); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 + 6, feet - 82 + idleBob); battleContext.lineTo(x + fx * 2 + 3, feet - 78 + idleBob); battleContext.lineTo(x + fx * 2 + 1, feet - 82 + idleBob); battleContext.closePath(); battleContext.fill();

        // 白骨爪（枯瘦长爪，攻击时前抓撕扯）
        const clawLunge = sw * 14 * fx;
        battleContext.strokeStyle = "#f0f0e4"; battleContext.lineWidth = 3; battleContext.lineCap = "round";
        battleContext.beginPath(); battleContext.moveTo(x - 16, feet - 66); battleContext.lineTo(x - 30 - clawLunge, feet - 52); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 16, feet - 66); battleContext.lineTo(x + 30 + clawLunge, feet - 52); battleContext.stroke();
        // 爪尖（攻击时张开）
        battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 30 - clawLunge, feet - 52); battleContext.lineTo(x - 36 - clawLunge, feet - 56); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x - 30 - clawLunge, feet - 52); battleContext.lineTo(x - 32 - clawLunge, feet - 48); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 30 + clawLunge, feet - 52); battleContext.lineTo(x + 36 + clawLunge, feet - 56); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 30 + clawLunge, feet - 52); battleContext.lineTo(x + 32 + clawLunge, feet - 48); battleContext.stroke();
        battleContext.lineCap = "round";

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 牛魔王（火焰山）：牛首人身，力大无穷，手持混铁棍/芭蕉扇 ——
      function drawNiuMowang(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 3.5) * 2;
        const sw = bossSwing(b);
        const lean = sw * 0.18 * fx;
        drawBossGlow(b, x, feet, 90, 108);
        drawBossShadow(x, feet, 42);

        // 兽皮裙（下身）
        battleContext.fillStyle = "#5a3a20";
        battleContext.beginPath(); battleContext.moveTo(x - 26, feet - 60);
        battleContext.quadraticCurveTo(x - 30, feet - 18, x - 24, feet - 2);
        battleContext.lineTo(x + 24, feet - 2);
        battleContext.quadraticCurveTo(x + 30, feet - 18, x + 26, feet - 60);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 兽皮纹理
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5;
        battleContext.beginPath(); battleContext.moveTo(x - 20, feet - 40); battleContext.lineTo(x + 20, feet - 32); battleContext.stroke();

        // 魁梧牛躯（肌肉虬结，暗褐）
        const bodyGrad = battleContext.createLinearGradient(0, feet - 96, 0, feet - 56);
        bodyGrad.addColorStop(0, "#7a4a28"); bodyGrad.addColorStop(.5, "#5a3420"); bodyGrad.addColorStop(1, "#3a2010");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(x - 34, feet - 94, 68, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 肌肉线条
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 18, feet - 88); battleContext.quadraticCurveTo(x, feet - 82, x + 18, feet - 88); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x - 22, feet - 72); battleContext.quadraticCurveTo(x, feet - 66, x + 22, feet - 72); battleContext.stroke();

        // 牛头（巨大的牛首 + 双弯角）
        battleContext.fillStyle = "#6a4428";
        battleContext.beginPath(); battleContext.ellipse(x + fx * 2, feet - 110 + idleBob, 22, 20, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 牛鼻（大鼻孔 + 鼻环）
        battleContext.fillStyle = "#3a2010";
        battleContext.beginPath(); battleContext.ellipse(x + fx * 2, feet - 104 + idleBob, 8, 5, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 104 + idleBob, 6, 0, Math.PI); battleContext.stroke();
        // 怒目
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(x + fx * 2 - 9, feet - 116 + idleBob, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(x + fx * 2 + 9, feet - 116 + idleBob, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(x + fx * 2 - 9, feet - 116 + idleBob, 2, 0, Math.PI * 2); battleContext.fill();
        battleContext.beginPath(); battleContext.arc(x + fx * 2 + 9, feet - 116 + idleBob, 2, 0, Math.PI * 2); battleContext.fill();
        // 双弯牛角（巨大向上弯曲）
        battleContext.fillStyle = "#e0d8c0"; battleContext.strokeStyle = "#8a7a5a"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 - 14, feet - 124 + idleBob);
        battleContext.quadraticCurveTo(x + fx * 2 - 30, feet - 144, x + fx * 2 - 36, feet - 132);
        battleContext.quadraticCurveTo(x + fx * 2 - 28, feet - 136, x + fx * 2 - 16, feet - 126); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2 + 14, feet - 124 + idleBob);
        battleContext.quadraticCurveTo(x + fx * 2 + 30, feet - 144, x + fx * 2 + 36, feet - 132);
        battleContext.quadraticCurveTo(x + fx * 2 + 28, feet - 136, x + fx * 2 + 16, feet - 126); battleContext.closePath(); battleContext.fill(); battleContext.stroke();

        // 混铁棍（粗壮的铁棍，攻击时高高抡起劈下）
        battleContext.save();
        battleContext.translate(x + 24 * fx, feet - 58);
        battleContext.rotate(fx * (0.5 - sw * 1.8));
        battleContext.strokeStyle = "#3a3a3a"; battleContext.lineWidth = 7;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(0, -52); battleContext.stroke();
        battleContext.fillStyle = "#5a5a5a";
        battleContext.beginPath(); battleContext.arc(0, -52, 6, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();

        // 粗壮牛腿 + 牛蹄
        battleContext.fillStyle = "#3a2410";
        battleContext.fillRect(x - 26, feet - 14, 20, 14); battleContext.fillRect(x + 6, feet - 14, 20, 14);
        battleContext.fillStyle = "#1a1a10";
        battleContext.fillRect(x - 28, feet - 4, 24, 4); battleContext.fillRect(x + 4, feet - 4, 24, 4);

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 大鹏金翅雕（狮驼岭）：金色巨鹏，展翅欲飞，金翅遮天 ——
      function drawDapeng(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 2;
        const sw = bossSwing(b);
        drawBossGlow(b, x, feet, 96, 108);
        drawBossShadow(x, feet, 40);

        // 巨大的金色双翅（展开，金翅遮天；攻击俯冲时大幅扇动）
        const wingSway = Math.sin(battle.elapsed * 5) * 6 + sw * 20;
        battleContext.fillStyle = "#e8c84a";
        battleContext.strokeStyle = "#c8a23a"; battleContext.lineWidth = 2;
        // 左翅
        battleContext.beginPath();
        battleContext.moveTo(x - 12, feet - 76);
        battleContext.quadraticCurveTo(x - 60 - wingSway, feet - 90, x - 78 - wingSway, feet - 48);
        battleContext.quadraticCurveTo(x - 50 - wingSway, feet - 40, x - 16, feet - 56);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 右翅
        battleContext.beginPath();
        battleContext.moveTo(x + 12, feet - 76);
        battleContext.quadraticCurveTo(x + 60 + wingSway, feet - 90, x + 78 + wingSway, feet - 48);
        battleContext.quadraticCurveTo(x + 50 + wingSway, feet - 40, x + 16, feet - 56);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 羽毛纹
        battleContext.strokeStyle = "rgba(160,120,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          battleContext.beginPath(); battleContext.moveTo(x - 18, feet - 72 + i * 8); battleContext.lineTo(x - 62 - wingSway, feet - 62 + i * 6); battleContext.stroke();
          battleContext.beginPath(); battleContext.moveTo(x + 18, feet - 72 + i * 8); battleContext.lineTo(x + 62 + wingSway, feet - 62 + i * 6); battleContext.stroke();
        }

        // 鹏身（金色羽衣）
        const bodyGrad = battleContext.createLinearGradient(0, feet - 96, 0, feet - 56);
        bodyGrad.addColorStop(0, "#f0d868"); bodyGrad.addColorStop(.6, "#e8c84a"); bodyGrad.addColorStop(1, "#c8a23a");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(x - 24, feet - 92, 48, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.stroke();
        // 金色羽纹
        battleContext.strokeStyle = "rgba(160,120,30,.6)"; battleContext.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const yy = feet - 82 + i * 10;
          battleContext.beginPath(); battleContext.moveTo(x - 20, yy); battleContext.quadraticCurveTo(x, yy - 4, x + 20, yy); battleContext.stroke();
        }

        // 鹏首（鹰隼般的头 + 金色眼 + 钩喙）
        battleContext.fillStyle = "#f0d868";
        battleContext.beginPath(); battleContext.arc(x + fx * 2, feet - 104 + idleBob, 16, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#c8a23a"; battleContext.stroke();
        // 金色锐目
        battleContext.fillStyle = "#ffd020";
        battleContext.beginPath(); battleContext.arc(x + fx * 6, feet - 108 + idleBob, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(x + fx * 6, feet - 108 + idleBob, 2, 0, Math.PI * 2); battleContext.fill();
        // 钩喙（鹰钩鼻，攻击俯冲时前啄）
        battleContext.fillStyle = "#e0a820"; battleContext.strokeStyle = "#a08020"; battleContext.lineWidth = 1.5;
        battleContext.beginPath();
        battleContext.moveTo(x + fx * 10, feet - 100 + idleBob);
        battleContext.quadraticCurveTo(x + fx * 16 + sw * 4, feet - 98, x + fx * 14 + sw * 4, feet - 92);
        battleContext.quadraticCurveTo(x + fx * 12, feet - 96, x + fx * 10, feet - 96); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        // 头顶翎羽
        battleContext.strokeStyle = "#e8c84a"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(x + fx * 2, feet - 118 + idleBob); battleContext.quadraticCurveTo(x + fx * 2 - 4, feet - 130, x + fx * 2 + 2, feet - 136); battleContext.stroke();

        // 鹰爪（双爪）
        battleContext.fillStyle = "#e0a820";
        battleContext.beginPath(); battleContext.moveTo(x - 14, feet - 8); battleContext.lineTo(x - 20, feet - 2); battleContext.lineTo(x - 10, feet - 2); battleContext.closePath(); battleContext.fill();
        battleContext.beginPath(); battleContext.moveTo(x + 6, feet - 8); battleContext.lineTo(x + 0, feet - 2); battleContext.lineTo(x + 10, feet - 2); battleContext.closePath(); battleContext.fill();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 吊睛白额大虫（景阳冈猛虎）：宽体猛虎，吊睛白额 ——
      function drawLaohu(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 3.5) * 2;
        const bob = idleBob * 0.5;                    // 呼吸起伏：身体/头上下，四肢钉地
        const sw = bossSwing(b);
        const lunge = sw * 8;                          // 前扑位移
        const clawOut = sw > 0.2 ? 1 : 0;              // 攻击时尖爪伸出
        drawBossGlow(b, x, feet, 110, 90);
        drawBossShadow(x, feet, 44);

        // —— 局部工具：二次贝塞尔取点（用于尾巴环纹定位）——
        function qp(x0, y0, cx, cy, x1, y1, t) {
          const u = 1 - t;
          return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
        }
        // —— 局部工具：月牙形虎纹（中间粗、两端尖）——
        function crescent(x1, y1, mx, my, x2, y2, w) {
          battleContext.beginPath();
          battleContext.moveTo(x1, y1);
          battleContext.quadraticCurveTo(mx, my + w, x2, y2);
          battleContext.quadraticCurveTo(mx, my - w, x1, y1);
          battleContext.closePath();
          battleContext.fill();
        }
        // —— 局部工具：虎爪（肉垫 + 趾垫 + 尖爪）——
        function paw(px, py, dir, claw) {
          battleContext.fillStyle = "#e8942a";
          battleContext.beginPath(); battleContext.ellipse(px, py, 9, 4.5, 0, 0, Math.PI * 2); battleContext.fill();
          battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2; battleContext.stroke();
          battleContext.fillStyle = "#f0e8d8";
          for (let i = -1; i <= 1; i++) {
            battleContext.beginPath();
            battleContext.ellipse(px + dir * (4 + i) * 1.7, py - 1 - Math.abs(i) * 0.5, 2.4, 1.7, 0, 0, Math.PI * 2);
            battleContext.fill();
          }
          if (claw > 0) {
            battleContext.fillStyle = "#f0e8d8";
            battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1;
            for (let i = -1; i <= 1; i++) {
              const cx = px + dir * (5 + i * 3);
              battleContext.beginPath();
              battleContext.moveTo(cx, py - 1.5);
              battleContext.quadraticCurveTo(cx + dir * 4, py - 4.5, cx + dir * 5.5, py - 1);
              battleContext.quadraticCurveTo(cx + dir * 3, py, cx, py - 0.5);
              battleContext.closePath(); battleContext.fill(); battleContext.stroke();
            }
          }
        }

        // —— 虎尾：橙黄铁尾 + 黑白相间环纹，攻击时甩动 ——
        const tailX0 = x - 22 * fx, tailY0 = feet - 30 + bob;
        const tailCX = x - 46 * fx, tailCY = feet - 46 + bob;
        const tailWag = Math.sin(battle.elapsed * 6) * 6 + sw * 16 * fx;
        const tailTX = x - 60 * fx + tailWag, tailTY = feet - 22 + tailWag * .35;
        battleContext.strokeStyle = "#c87018"; battleContext.lineWidth = 7; battleContext.lineCap = "round";
        battleContext.beginPath();
        battleContext.moveTo(tailX0, tailY0);
        battleContext.quadraticCurveTo(tailCX, tailCY, tailTX, tailTY);
        battleContext.stroke();
        // 黑白相间环纹
        const tailRings = [
          { t: .50, c: "#f0e8d8", w: 8 },
          { t: .66, c: "#3a1c08", w: 7 },
          { t: .82, c: "#f0e8d8", w: 7 },
        ];
        for (const r of tailRings) {
          const p = qp(tailX0, tailY0, tailCX, tailCY, tailTX, tailTY, r.t);
          const p2 = qp(tailX0, tailY0, tailCX, tailCY, tailTX, tailTY, r.t + .03);
          const ang = Math.atan2(p2[1] - p[1], p2[0] - p[0]) + Math.PI / 2;
          battleContext.strokeStyle = r.c; battleContext.lineWidth = r.w;
          battleContext.beginPath();
          battleContext.moveTo(p[0] - Math.cos(ang) * 3, p[1] - Math.sin(ang) * 3);
          battleContext.lineTo(p[0] + Math.cos(ang) * 3, p[1] + Math.sin(ang) * 3);
          battleContext.stroke();
        }
        // 黑尾尖
        battleContext.strokeStyle = "#3a1c08"; battleContext.lineWidth = 7;
        battleContext.beginPath();
        const tailTip = qp(tailX0, tailY0, tailCX, tailCY, tailTX, tailTY, .92);
        battleContext.moveTo(tailTip[0], tailTip[1]); battleContext.lineTo(tailTX, tailTY);
        battleContext.stroke();

        // —— 虎身：多段曲线勾勒俯身蓄势的肌肉轮廓 ——
        const bodyGrad = battleContext.createLinearGradient(0, feet - 56, 0, feet - 12);
        bodyGrad.addColorStop(0, "#f0a830"); bodyGrad.addColorStop(.45, "#e8942a"); bodyGrad.addColorStop(1, "#c87018");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath();
        battleContext.moveTo(x + 24 * fx, feet - 32 + bob);                                  // 前胸上端（颈根）
        battleContext.quadraticCurveTo(x + 26 * fx, feet - 46 + bob, x + 14 * fx, feet - 50 + bob); // 前肩
        battleContext.quadraticCurveTo(x - 2 * fx, feet - 45 + bob, x - 14 * fx, feet - 52 + bob);  // 脊背中段
        battleContext.quadraticCurveTo(x - 28 * fx, feet - 56 + bob, x - 34 * fx, feet - 44 + bob); // 臀部高耸
        battleContext.quadraticCurveTo(x - 36 * fx, feet - 28 + bob, x - 28 * fx, feet - 16 + bob); // 后臀下缘
        battleContext.quadraticCurveTo(x - 8 * fx, feet - 14 + bob, x + 10 * fx, feet - 18 + bob);  // 腹部内收
        battleContext.quadraticCurveTo(x + 20 * fx, feet - 20 + bob, x + 24 * fx, feet - 32 + bob); // 前胸下缘
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3; battleContext.stroke();
        // 背部两侧月牙斑纹（从脊背向下、微向后弯）
        battleContext.fillStyle = "#3a1c08";
        const stripes = [
          [x - 26 * fx, feet - 45 + bob, x - 26 * fx, feet - 22 + bob],
          [x - 15 * fx, feet - 45 + bob, x - 15 * fx, feet - 22 + bob],
          [x - 4 * fx, feet - 44 + bob, x - 4 * fx, feet - 22 + bob],
          [x + 7 * fx, feet - 45 + bob, x + 7 * fx, feet - 23 + bob],
          [x + 16 * fx, feet - 46 + bob, x + 16 * fx, feet - 25 + bob],
        ];
        for (const s of stripes) {
          crescent(s[0], s[1], s[0] - 4 * fx, (s[1] + s[3]) / 2, s[2], s[3], 3.5);
        }

        // —— 胸前白毛（白额白胸特征）——
        battleContext.fillStyle = "#f0e8d8";
        battleContext.beginPath();
        battleContext.moveTo(x + 22 * fx, feet - 30 + bob);
        battleContext.quadraticCurveTo(x + 26 * fx, feet - 20 + bob, x + 19 * fx, feet - 12 + bob);
        battleContext.quadraticCurveTo(x + 7 * fx, feet - 15 + bob, x + 6 * fx, feet - 24 + bob);
        battleContext.quadraticCurveTo(x + 14 * fx, feet - 30 + bob, x + 22 * fx, feet - 30 + bob);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // —— 后肢：大腿肌块 + 蹬地爆发 ——
        const hLegX = x - 20 * fx + lunge * .4 * fx;
        const hShX = x - 24 * fx + lunge * .4 * fx;
        battleContext.fillStyle = "#d88018";
        battleContext.beginPath(); battleContext.ellipse(hShX, feet - 25 + bob, 14, 12, .25 * fx, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2.5; battleContext.stroke();
        battleContext.fillStyle = "#c87018";
        battleContext.beginPath();
        battleContext.moveTo(hLegX - 8, feet - 8);
        battleContext.quadraticCurveTo(hLegX - 12, feet - 20 + bob, hLegX - 10, feet - 27 + bob);
        battleContext.quadraticCurveTo(hLegX - 3, feet - 30 + bob, hLegX + 6, feet - 27 + bob);
        battleContext.quadraticCurveTo(hLegX + 10, feet - 17 + bob, hLegX + 8, feet - 8);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        paw(hLegX, feet - 4, fx, clawOut);

        // —— 前肢：肩胛肌块 + 粗壮前腿 ——
        const fLegX = x + 16 * fx + lunge * fx;
        const fShX = x + 15 * fx + lunge * fx;
        battleContext.fillStyle = "#d88018";
        battleContext.beginPath(); battleContext.ellipse(fShX, feet - 26 + bob, 12, 11, -.15 * fx, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2.5; battleContext.stroke();
        battleContext.fillStyle = "#c87018";
        battleContext.beginPath();
        battleContext.moveTo(fLegX - 7, feet - 8);
        battleContext.quadraticCurveTo(fLegX - 11, feet - 20 + bob, fLegX - 8, feet - 28 + bob);
        battleContext.quadraticCurveTo(fLegX - 2, feet - 31 + bob, fLegX + 6, feet - 28 + bob);
        battleContext.quadraticCurveTo(fLegX + 10, feet - 18 + bob, fLegX + 8, feet - 8);
        battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        paw(fLegX, feet - 4, fx, clawOut);

        // —— 虎头：宽大吻部 + 突出脸颊毛 + 吊睛白额 ——
        const headX = x + 32 * fx, headY = feet - 46 + bob;
        battleContext.fillStyle = "#e8942a";
        battleContext.beginPath();
        battleContext.moveTo(headX - 20 * fx, headY + 4);                              // 后颈
        battleContext.quadraticCurveTo(headX - 22 * fx, headY - 14, headX - 10 * fx, headY - 20); // 后脑
        battleContext.quadraticCurveTo(headX - 2 * fx, headY - 26, headX + 8 * fx, headY - 20);    // 头顶
        battleContext.quadraticCurveTo(headX + 16 * fx, headY - 14, headX + 20 * fx, headY - 4);   // 前额到吻部上缘
        battleContext.quadraticCurveTo(headX + 23 * fx, headY + 2, headX + 20 * fx, headY + 5);    // 鼻头前端
        battleContext.quadraticCurveTo(headX + 14 * fx, headY + 9, headX + 8 * fx, headY + 10);    // 上唇
        battleContext.quadraticCurveTo(headX + 4 * fx, headY + 12, headX - 2 * fx, headY + 12);    // 嘴角
        battleContext.quadraticCurveTo(headX - 12 * fx, headY + 12, headX - 18 * fx, headY + 8);   // 下颚后收
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3; battleContext.stroke();
        // 脸颊毛（白色鬓毛，向后翘）
        battleContext.fillStyle = "#f0e8d8";
        for (let i = 0; i < 3; i++) {
          const bx = headX - (10 + i * 4) * fx, by = headY + (4 + i * 2);
          battleContext.beginPath();
          battleContext.moveTo(bx, by);
          battleContext.lineTo(bx - 9 * fx, by + 2 - i);
          battleContext.lineTo(bx - 3 * fx, by + 4);
          battleContext.closePath(); battleContext.fill();
        }
        // 虎耳（圆耳 + 白色内耳）
        for (const ex of [headX - 8 * fx, headX + 6 * fx]) {
          const ey = headY - 18;
          battleContext.fillStyle = "#c87018";
          battleContext.beginPath();
          battleContext.moveTo(ex - 5 * fx, ey);
          battleContext.quadraticCurveTo(ex - 5 * fx, ey - 11, ex, ey - 13);
          battleContext.quadraticCurveTo(ex + 5 * fx, ey - 11, ex + 5 * fx, ey);
          battleContext.closePath(); battleContext.fill();
          battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2; battleContext.stroke();
          battleContext.fillStyle = "#f0e8d8";
          battleContext.beginPath();
          battleContext.moveTo(ex - 3 * fx, ey - 2);
          battleContext.quadraticCurveTo(ex - 3 * fx, ey - 8, ex, ey - 9);
          battleContext.quadraticCurveTo(ex + 3 * fx, ey - 8, ex + 3 * fx, ey - 2);
          battleContext.closePath(); battleContext.fill();
        }
        // 白额 + 王字斑纹
        battleContext.fillStyle = "#f0e8d8";
        battleContext.beginPath(); battleContext.ellipse(headX + 3 * fx, headY - 10, 10, 6.5, -.1 * fx, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();
        const wzx = headX + 3 * fx, wzy = headY - 10;
        battleContext.strokeStyle = "#3a1c08"; battleContext.lineWidth = 2.6; battleContext.lineCap = "round";
        battleContext.beginPath(); battleContext.moveTo(wzx - 6, wzy - 5); battleContext.lineTo(wzx + 6, wzy - 5); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(wzx - 5, wzy); battleContext.lineTo(wzx + 5, wzy); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(wzx - 4, wzy + 5); battleContext.lineTo(wzx + 4, wzy + 5); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(wzx, wzy - 6); battleContext.lineTo(wzx, wzy + 6); battleContext.stroke();
        // 吊梢眼（眼尾上挑 + 金色瞳孔 + 竖缝瞳）
        const eyeX = headX + 9 * fx, eyeY = headY - 3;
        battleContext.fillStyle = "#f0e8d8";
        battleContext.beginPath();
        battleContext.moveTo(eyeX + 4 * fx, eyeY - 1);                                    // 内眼角（近吻部，较低）
        battleContext.quadraticCurveTo(eyeX - 2 * fx, eyeY - 6, eyeX - 6 * fx, eyeY - 4); // 上眼睑→外眼角上挑
        battleContext.quadraticCurveTo(eyeX - 2 * fx, eyeY + 1, eyeX + 4 * fx, eyeY - 1); // 下眼睑
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1.5; battleContext.stroke();
        battleContext.fillStyle = "#ffc020";
        battleContext.beginPath(); battleContext.ellipse(eyeX - 1 * fx, eyeY - 2.5, 3, 3, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.ellipse(eyeX - 1 * fx, eyeY - 2.5, 1.2, 2.8, 0, 0, Math.PI * 2); battleContext.fill();
        // 怒眉（斜挑，凶相）
        battleContext.strokeStyle = "#3a1c08"; battleContext.lineWidth = 2.4;
        battleContext.beginPath();
        battleContext.moveTo(eyeX + 5 * fx, eyeY - 5);
        battleContext.quadraticCurveTo(eyeX - 1 * fx, eyeY - 9, eyeX - 7 * fx, eyeY - 6);
        battleContext.stroke();
        // 鼻头（黑褐色三角鼻镜）
        battleContext.fillStyle = "#2a1608";
        battleContext.beginPath();
        battleContext.moveTo(headX + 19 * fx, headY + 1);
        battleContext.quadraticCurveTo(headX + 22 * fx, headY + 3, headX + 19 * fx, headY + 4);
        battleContext.quadraticCurveTo(headX + 17 * fx, headY + 4, headX + 17 * fx, headY + 2);
        battleContext.closePath(); battleContext.fill();
        // 胡须（白色长须，从吻部两侧扇出）
        battleContext.strokeStyle = "#f0e8d8"; battleContext.lineWidth = 1.3; battleContext.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
          battleContext.beginPath();
          battleContext.moveTo(headX + 15 * fx, headY + 6);
          battleContext.quadraticCurveTo(headX + 22 * fx, headY + 7 + i * 2, headX + 28 * fx, headY + 4 + i * 5);
          battleContext.stroke();
        }
        // 虎口（上下獠牙，攻击张嘴更明显）
        const mouthOpen = sw > 0.3 ? 8 : 3;
        battleContext.fillStyle = "#7a2a1a";
        battleContext.beginPath(); battleContext.ellipse(headX + 12 * fx, headY + 9, 9, mouthOpen * .6, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#f0e8d8";
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 1;
        const fang = sw > 0.3 ? 6 : 3;
        // 上獠牙（长，向下）
        for (const [tx, ty] of [[headX + 15 * fx, headY + 7], [headX + 10 * fx, headY + 8]]) {
          battleContext.beginPath();
          battleContext.moveTo(tx - 2, ty);
          battleContext.lineTo(tx, ty + 3 + fang * .6);
          battleContext.lineTo(tx + 2, ty);
          battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        }
        // 下獠牙（短，向上）
        for (const [tx, ty] of [[headX + 13 * fx, headY + 11], [headX + 8 * fx, headY + 11]]) {
          battleContext.beginPath();
          battleContext.moveTo(tx - 2, ty + 1);
          battleContext.lineTo(tx, ty - 2 - fang * .4);
          battleContext.lineTo(tx + 2, ty + 1);
          battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        }

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 陆谦（风雪山神庙 Boss）：陆虞候，奸臣爪牙，皂衣官袍 ——
      function drawLuqian(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4) * 1.5;
        const sw = bossSwing(b);
        const lean = sw * 0.22 * fx;
        drawBossGlow(b, x, feet, 76, 96);
        drawBossShadow(x, feet, 32);

        // 暗青皂衣长袍（虞候官袍）
        const robeSway = Math.sin(battle.elapsed * 3) * 4 + sw * 8 * fx;
        battleContext.fillStyle = "#2a343e";
        battleContext.beginPath();
        battleContext.moveTo(x - 26, feet - 76);
        battleContext.quadraticCurveTo(x - 34 - robeSway, feet - 24, x - 30, feet - 4);
        battleContext.lineTo(x + 30, feet - 4);
        battleContext.quadraticCurveTo(x + 34 + robeSway, feet - 24, x + 26, feet - 76);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 官袍暗金边
        battleContext.strokeStyle = "#6a5a3a"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 24, feet - 52); battleContext.quadraticCurveTo(x, feet - 44, x + 24, feet - 52); battleContext.stroke();

        // 上身皂衣（随躯干前倾）
        battleContext.save();
        battleContext.translate(x, feet - 62);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -24, 0, 6);
        bodyGrad.addColorStop(0, "#3a4650"); bodyGrad.addColorStop(1, "#2a343e");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-22, -24, 44, 30, 8); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 护心镜
        const mir = battleContext.createRadialGradient(-2, -10, 1, 0, -6, 7);
        mir.addColorStop(0, "#c4d0d8"); mir.addColorStop(1, "#7a8890");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -6, 7, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 持腰刀手臂（可动：挥砍）
        battleContext.save();
        battleContext.translate(12 * fx, -8);
        battleContext.rotate((sw * 1.4 - 0.3) * fx);
        limb(0, 0, 15, 0, 7, "#3a4650");
        battleContext.translate(0, -15);
        battleContext.rotate(sw * 1.5 * fx);
        limb(0, 0, 13, 0, 6, "#2a343e");
        battleContext.fillStyle = "#8a94a4";
        battleContext.beginPath(); battleContext.arc(0, -13, 4, 0, Math.PI * 2); battleContext.fill();
        // 腰刀（短柄单刀）
        battleContext.translate(0, -14);
        battleContext.rotate(-0.25 * fx);
        battleContext.strokeStyle = "#5c3a21"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(6 * fx, -20); battleContext.stroke();
        battleContext.fillStyle = "#c9c9c0"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(6 * fx, -20); battleContext.lineTo(14 * fx, -28); battleContext.quadraticCurveTo(17 * fx, -30, 16 * fx, -26); battleContext.lineTo(8 * fx, -18); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.restore();
        battleContext.restore();

        // 头颅（阴险狡诈，奸臣爪牙）
        const headX = x + fx * 3, headY = feet - 84 + idleBob * .4;
        battleContext.fillStyle = "#c9b8a0";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 14, 15, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 阴险细眼（奸臣眼，斜视）
        battleContext.fillStyle = "#f0eddf";
        battleContext.fillRect(headX + 2, headY - 3, 4, sw > 0 ? 3 : 2); battleContext.fillRect(headX - 9, headY - 3, 4, sw > 0 ? 3 : 2);
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(headX + 3, headY - 3, 2, 2); battleContext.fillRect(headX - 8, headY - 3, 2, 2);
        // 八字胡（奸臣相）
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(headX - 4, headY + 6); battleContext.lineTo(headX - 10, headY + 9); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 2, headY + 6); battleContext.lineTo(headX + 8, headY + 9); battleContext.stroke();
        // 官帽（虞候幞头）
        battleContext.fillStyle = "#1a1a24";
        battleContext.beginPath(); battleContext.arc(headX, headY - 6, 15, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillRect(headX - 15, headY - 9, 30, 4);
        // 帽翅
        battleContext.strokeStyle = "#1a1a24"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX - 15, headY - 7); battleContext.lineTo(headX - 24, headY - 7); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 15, headY - 7); battleContext.lineTo(headX + 24, headY - 7); battleContext.stroke();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 栾廷玉（祝家庄 Boss）：祝家庄教师，土黄/赭色战袍，持长枪 ——
      function drawLuanyuting(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 4 + 2) * 1.5;
        const sw = bossSwing(b);
        const lean = sw * 0.3 * fx;
        drawBossGlow(b, x, feet, 76, 98);
        drawBossShadow(x, feet, 32);

        // 赭色披风
        const capeSway = Math.sin(battle.elapsed * 3) * 4 + sw * 12 * fx;
        battleContext.fillStyle = "#6a4a2a";
        battleContext.beginPath();
        battleContext.moveTo(x - 20, feet - 84);
        battleContext.quadraticCurveTo(x - 40 - capeSway, feet - 56, x - 42 - capeSway, feet - 10);
        battleContext.lineTo(x + 24 - capeSway * .5, feet - 6);
        battleContext.quadraticCurveTo(x + 24, feet - 48, x + 18, feet - 80);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 1.5; battleContext.stroke();

        // 双腿
        const lunge = sw * 10;
        battleContext.fillStyle = "#3a2c18";
        limb(x - 8 + lunge * fx, feet - 14, 14, 0.2 * fx, 11, "#3a2c18");
        limb(x + 8 - lunge * .5 * fx, feet - 14, 14, -0.2 * fx, 11, "#3a2c18");
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.roundRect(x - 16 + lunge * fx, feet - 4, 16, 4, 2); battleContext.fill();
        battleContext.beginPath(); battleContext.roundRect(x - 2 - lunge * .5 * fx, feet - 4, 16, 4, 2); battleContext.fill();

        // 土黄甲身躯
        battleContext.save();
        battleContext.translate(x, feet - 58);
        battleContext.rotate(lean);
        const bodyGrad = battleContext.createLinearGradient(0, -34, 0, 6);
        bodyGrad.addColorStop(0, "#8f7038"); bodyGrad.addColorStop(.55, "#7a5a2e"); bodyGrad.addColorStop(1, "#5c4420");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(-24, -34, 48, 40, 10); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.strokeStyle = "rgba(24,37,30,.5)"; battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          battleContext.beginPath(); battleContext.moveTo(-20, -28 + i * 12); battleContext.lineTo(20, -28 + i * 12); battleContext.stroke();
        }
        const mir = battleContext.createRadialGradient(-2, -8, 2, 0, -6, 9);
        mir.addColorStop(0, "#e8c868"); mir.addColorStop(.6, "#d7b45a"); mir.addColorStop(1, "#7a5a1a");
        battleContext.fillStyle = mir;
        battleContext.beginPath(); battleContext.arc(0, -6, 8, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 持长枪手臂（可动：突刺）
        battleContext.save();
        battleContext.translate(12 * fx, -10);
        battleContext.rotate((sw * 1.2 - 0.3) * fx);
        limb(0, 0, 16, 0, 8, "#7a5a2e");
        battleContext.translate(0, -16);
        battleContext.rotate(sw * 1.2 * fx);
        limb(0, 0, 14, 0, 7, "#5c4420");
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(0, -14, 4, 0, Math.PI * 2); battleContext.fill();
        // 长枪
        battleContext.translate(0, -15);
        battleContext.rotate(-0.15 * fx);
        battleContext.strokeStyle = "#8a6a3f"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(0, 0); battleContext.lineTo(-8 * fx, -38); battleContext.stroke();
        battleContext.fillStyle = "#eef2f4"; battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(-8 * fx, -38); battleContext.lineTo(-16 * fx, -40); battleContext.lineTo(-8 * fx, -30); battleContext.closePath(); battleContext.fill(); battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.arc(-8 * fx, -34, 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        battleContext.restore();

        // 头颅（铁盔 + 怒目）
        const headX = x + fx * 3, headY = feet - 84 + idleBob * .4;
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.ellipse(headX, headY, 15, 16, 0, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#3a2c18";
        battleContext.beginPath(); battleContext.arc(headX, headY - 4, 16, Math.PI, 0); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        battleContext.fillStyle = "#c0392b";
        battleContext.beginPath(); battleContext.moveTo(headX - 2, headY - 18); battleContext.lineTo(headX, headY - 26); battleContext.lineTo(headX + 2, headY - 18); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, sw > 0 ? 4 : 3, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 4, headY - 2, 1.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX, headY + 12); battleContext.quadraticCurveTo(headX - 4, headY + 26, headX - 8, headY + 38); battleContext.stroke();

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 擎天柱任原（泰安州擂 Boss）：相扑巨汉，宽体壮硕，赤膊缠兜裆布 ——
      function drawRenyuan(b) {
        const x = b.x, feet = b.y;
        battleContext.save(); battleContext.lineJoin = "round"; battleContext.lineCap = "round"; battleContext.lineWidth = 3;
        const fx = battle.player.x > b.x ? 1 : -1;
        const idleBob = Math.sin(battle.elapsed * 3.2) * 2;
        const sw = bossSwing(b);
        drawBossGlow(b, x, feet, 104, 104);
        drawBossShadow(x, feet, 46);

        // 兜裆布（相扑手，赤膊）
        const sway = Math.sin(battle.elapsed * 4) * 3 + sw * 6 * fx;
        battleContext.fillStyle = "#5a2020";
        battleContext.beginPath();
        battleContext.moveTo(x - 24, feet - 52);
        battleContext.quadraticCurveTo(x - 28, feet - 14 + sway, x - 22, feet - 2);
        battleContext.lineTo(x + 22, feet - 2);
        battleContext.quadraticCurveTo(x + 28, feet - 14 + sway, x + 24, feet - 52);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();

        // 相扑巨躯（宽体，肥壮肌肉）
        const bodyGrad = battleContext.createLinearGradient(0, feet - 92, 0, feet - 50);
        bodyGrad.addColorStop(0, "#d8a060"); bodyGrad.addColorStop(.55, "#c98d5f"); bodyGrad.addColorStop(1, "#a87040");
        battleContext.fillStyle = bodyGrad;
        battleContext.beginPath(); battleContext.roundRect(x - 40, feet - 88, 80, 40, 12); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 肌肉线条（巨汉）
        battleContext.strokeStyle = "rgba(24,37,30,.4)"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 26, feet - 80); battleContext.quadraticCurveTo(x, feet - 72, x + 26, feet - 80); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x - 30, feet - 64); battleContext.quadraticCurveTo(x, feet - 56, x + 30, feet - 64); battleContext.stroke();
        // 胸口胸肌
        battleContext.strokeStyle = "rgba(24,37,30,.35)"; battleContext.lineWidth = 2;
        battleContext.beginPath(); battleContext.moveTo(x - 18, feet - 84); battleContext.lineTo(x - 6, feet - 70); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(x + 18, feet - 84); battleContext.lineTo(x + 6, feet - 70); battleContext.stroke();

        // 相扑手臂（粗壮，可动：投摔/抱摔）
        const armAng = (sw * 1.3 - 0.3) * fx;
        battleContext.save();
        battleContext.translate(16 * fx, feet - 66);
        battleContext.rotate(armAng);
        limb(0, 0, 18, 0, 12, "#d8a060");
        battleContext.translate(0, -18);
        battleContext.rotate(sw * 1.4 * fx);
        limb(0, 0, 16, 0, 10, "#c98d5f");
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(0, -16, 6, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
        // 另一只手（左臂，抱摔姿态）
        battleContext.save();
        battleContext.translate(-14 * fx, feet - 62);
        battleContext.rotate(-0.4 * fx - sw * 0.8 * fx);
        limb(0, 0, 16, 0, 11, "#c98d5f");
        battleContext.translate(0, -16);
        limb(0, 0, 14, 0, 9, "#a87040");
        battleContext.fillStyle = "#a87040";
        battleContext.beginPath(); battleContext.arc(0, -14, 5.5, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();

        // 巨汉头颅（发髻，肥壮脸，怒目）
        const headX = x + fx * 2, headY = feet - 100 + idleBob;
        battleContext.fillStyle = "#c98d5f";
        battleContext.beginPath(); battleContext.arc(headX, headY, 18, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 发髻（相扑手头顶束髻）
        battleContext.fillStyle = "#2a1a10";
        battleContext.beginPath(); battleContext.arc(headX, headY - 14, 5, 0, Math.PI * 2); battleContext.fill();
        battleContext.strokeStyle = "#18251e"; battleContext.stroke();
        // 横眉怒目
        battleContext.strokeStyle = "#18251e"; battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.moveTo(headX - 8, headY - 5); battleContext.lineTo(headX - 2, headY - 2); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(headX + 8, headY - 5); battleContext.lineTo(headX + 2, headY - 2); battleContext.stroke();
        battleContext.fillStyle = "#f0eddf";
        battleContext.beginPath(); battleContext.arc(headX + 6, headY - 1, 4, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "#18251e";
        battleContext.beginPath(); battleContext.arc(headX + 6, headY - 1, 2, 0, Math.PI * 2); battleContext.fill();
        // 大嘴（怒喝）
        battleContext.fillStyle = "#7a2a1a";
        battleContext.beginPath(); battleContext.ellipse(headX + 4, headY + 8, 6, sw > 0 ? 5 : 3, 0, 0, Math.PI * 2); battleContext.fill();

        // 粗壮双腿（相扑扎马步）
        battleContext.fillStyle = "#a87040";
        battleContext.fillRect(x - 32, feet - 14, 22, 14); battleContext.fillRect(x + 10, feet - 14, 22, 14);
        battleContext.fillStyle = "#18251e";
        battleContext.fillRect(x - 34, feet - 4, 26, 4); battleContext.fillRect(x + 8, feet - 4, 26, 4);

        drawBossHpBar(x, feet, b.hp, b.maxHp);
        battleContext.restore();
      }

      // —— 火烧草料场火焰带（陆谦狂暴，贴地蔓延）——
      function drawFireBelt(f) {
        const y = BATTLE_GROUND + 6;
        const x = f.x;
        const alpha = Math.max(0, Math.min(1, (f.life || 0) / 2));
        const flicker = Math.sin(battle.elapsed * 14 + (x || 0)) * 3;
        battleContext.save();
        battleContext.globalAlpha = alpha;
        // 贴地火焰底
        battleContext.fillStyle = "rgba(255,120,40,.55)";
        battleContext.beginPath(); battleContext.ellipse(x, y, 34, 8, 0, 0, Math.PI * 2); battleContext.fill();
        // 火焰尖（外层）
        battleContext.fillStyle = "rgba(255,170,60,.85)";
        battleContext.beginPath(); battleContext.moveTo(x - 20, y); battleContext.quadraticCurveTo(x, y - 22 + flicker, x + 20, y); battleContext.closePath(); battleContext.fill();
        // 火焰芯（内层）
        battleContext.fillStyle = "rgba(255,220,110,.9)";
        battleContext.beginPath(); battleContext.moveTo(x - 10, y); battleContext.quadraticCurveTo(x, y - 12 + flicker, x + 10, y); battleContext.closePath(); battleContext.fill();
        battleContext.restore();
      }

      // —— 盘陀路迷阵迷雾（栾廷玉狂暴，暗色 overlay）——
      function drawFogOverlay() {
        const w = battleCanvas.width, h = battleCanvas.height;
        battleContext.save();
        battleContext.fillStyle = "rgba(20,24,32,.45)";
        battleContext.fillRect(0, 0, w, h);
        // 迷雾层次
        for (let i = 0; i < 5; i++) {
          const fx2 = (i * 211 + 40) % w, fy = 80 + (i % 3) * 90;
          battleContext.fillStyle = "rgba(200,200,190,.08)";
          battleContext.beginPath(); battleContext.arc(fx2, fy, 70, 0, Math.PI * 2); battleContext.fill();
        }
        battleContext.restore();
      }

      // ============================================================
      //  英雄试炼 · 五大守护视觉特效（Canvas 2D，仅供 js/trial.js 调用）
      //  ------------------------------------------------------------
      //  调用约定（工程侧传守护状态对象 g）：
      //    g.type    "thunder" | "fire" | "wind" | "wood" | "earth"
      //    g.x,g.y   主角中心坐标（可选；缺省回退 battle.player）
      //    g.time    动画秒表（可选；缺省回退 battle.elapsed）
      //    g.level   守护等级（可选；默认 1，按等级放大光效规模）
      //    g.facing  朝向（木之守护等需要；缺省回退 battle.player.facing）
      //  五行色彩语言：雷=蓝白 / 火=橙红 / 风=青白 / 木=翠绿 / 土=黄褐
      //  仅新增，不改动副本绘制；统一绘制到 battleContext（与副本共用画布）。
      //  建议绘制顺序：背景 → 守护（贴身层）→ 主角 → 守护（落雷/扦插层）→ 粒子。
      // ============================================================

      // 取守护中心点（优先 g，回退 battle.player，再回退画布中心/地面）
      function trialCenter(g) {
        const p = (typeof battle !== "undefined" && battle && battle.player) ? battle.player : null;
        const x = (g && g.x != null) ? g.x : (p ? p.x : battleCanvas.width / 2);
        const y = (g && g.y != null) ? g.y : (p ? p.y : BATTLE_GROUND);
        return { x: x, y: y };
      }
      // 取动画秒表（优先 g.time，回退 battle.elapsed）
      function trialTime(g) {
        if (g && g.time != null) return g.time;
        if (typeof battle !== "undefined" && battle && battle.elapsed != null) return battle.elapsed;
        return 0;
      }
      // 守护等级（默认 1）
      function trialLevel(g) { return (g && g.level) || 1; }
      // 确定性伪随机：无需状态数组时，用 (n, seed) 生成稳定抖动的 0..1
      function trialRand(n, seed) {
        const s = Math.sin(n * 12.9898 + (seed || 0) * 78.233) * 43758.5453;
        return s - Math.floor(s);
      }

      // 统一分发入口：按 g.type 路由到对应守护特效（工程可在渲染循环里直接调此函数）
      function drawTrialGuard(g) {
        if (!g) return;
        switch (g.type) {
          case "thunder": drawThunderGuard(g); break;
          case "fire":    drawFireGuard(g); break;
          case "wind":    drawWindGuard(g); break;
          case "wood":    drawWoodGuard(g); break;
          case "earth":   drawEarthGuard(g); break;
        }
      }

      // —— 雷之守护：主角四周随机落点的蓝白分叉闪电（高额直伤感）——
      // g.bolts：[{x,y,life,seed}] 落雷列表；无状态则按秒表生成演示雷
      function drawThunderGuard(g) {
        const c = trialCenter(g);
        const t = trialTime(g);
        const lv = trialLevel(g);
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round";

        // 1) 电场氛围（主角四周蓝白蓄能光晕，脉冲 + 静电粒子环）
        const auraR = 150 + lv * 10 + Math.sin(t * 6) * 8;
        const aura = battleContext.createRadialGradient(c.x, c.y - 40, 10, c.x, c.y - 40, auraR);
        aura.addColorStop(0, "rgba(190,225,255,.30)");
        aura.addColorStop(.6, "rgba(130,180,255,.12)");
        aura.addColorStop(1, "rgba(130,180,255,0)");
        battleContext.fillStyle = aura;
        battleContext.beginPath(); battleContext.arc(c.x, c.y - 40, auraR, 0, Math.PI * 2); battleContext.fill();

        // 蓄能电弧（围绕主角打转的细小电弧，闪烁跳跃）
        battleContext.strokeStyle = "rgba(190,225,255,.55)";
        battleContext.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const a = t * 5 + i * (Math.PI * 2 / 3);
          const rx = c.x + Math.cos(a) * 70;
          const ry = c.y - 40 + Math.sin(a) * 40;
          battleContext.beginPath();
          battleContext.moveTo(rx, ry);
          for (let s = 1; s <= 5; s++) {
            battleContext.lineTo(
              rx + Math.cos(a + s * 0.5) * 16 * trialRand(s, i) - 8,
              ry + Math.sin(a + s * 0.5) * 12 * trialRand(s + 10, i) - 6
            );
          }
          battleContext.stroke();
        }

        // 静电粒子（环绕的小光点，加法发光）
        battleContext.globalCompositeOperation = "lighter";
        for (let i = 0; i < 10; i++) {
          const a = t * 3.5 + i * (Math.PI * 2 / 10);
          const px = c.x + Math.cos(a) * (90 + Math.sin(t * 8 + i) * 14);
          const py = c.y - 40 + Math.sin(a) * 48;
          const size = 1.5 + trialRand(i, 41) * 2.5;
          battleContext.fillStyle = "rgba(180,220,255,.9)";
          battleContext.beginPath(); battleContext.arc(px, py, size, 0, Math.PI * 2); battleContext.fill();
        }
        battleContext.globalCompositeOperation = "source-over";

        // 2) 落雷（g.bolts；无状态则生成 3 道循环演示雷）
        let bolts = g.bolts;
        if (!bolts || !bolts.length) {
          bolts = [];
          for (let i = 0; i < 3; i++) {
            const ph = (t * 0.6 + i * 0.37) % 1;
            const ang = trialRand(i, 3) * Math.PI * 2;
            const dist = 40 + trialRand(i, 7) * 150;
            bolts.push({
              x: c.x + Math.cos(ang) * dist,
              y: c.y + Math.sin(ang) * 26,
              life: 1 - ph,
              seed: Math.floor(t * 2) + i,
            });
          }
        }

        // 闪电层用加法发光，让雷光更刺眼
        battleContext.globalCompositeOperation = "lighter";
        for (const b of bolts) {
          if (!b) continue;
          const life = Math.max(0, Math.min(1, b.life != null ? b.life : 1));
          const seed = b.seed != null ? b.seed : 0;
          const x0 = b.x != null ? b.x : c.x;
          const y0 = b.y != null ? b.y : c.y;
          const topY = y0 - 150 - trialRand(1, seed) * 40;

          // 外层辉光
          battleContext.globalAlpha = life * 0.5;
          battleContext.strokeStyle = "#7fb8ff";
          battleContext.lineWidth = 9;
          trialLightningPath(x0, topY, x0, y0, seed);
          // 中层亮白
          battleContext.globalAlpha = life * 0.9;
          battleContext.strokeStyle = "#dcefff";
          battleContext.lineWidth = 3.8;
          trialLightningPath(x0, topY, x0, y0, seed + 7);
          // 内芯纯白
          battleContext.globalAlpha = life;
          battleContext.strokeStyle = "#ffffff";
          battleContext.lineWidth = 1.7;
          trialLightningPath(x0, topY, x0, y0, seed + 13);

          // 落点冲击闪光
          const flash = battleContext.createRadialGradient(x0, y0, 2, x0, y0, 34);
          flash.addColorStop(0, "rgba(255,255,255,.95)");
          flash.addColorStop(.4, "rgba(180,220,255,.55)");
          flash.addColorStop(1, "rgba(180,220,255,0)");
          battleContext.globalAlpha = life;
          battleContext.fillStyle = flash;
          battleContext.beginPath(); battleContext.arc(x0, y0, 34, 0, Math.PI * 2); battleContext.fill();

          // 地面溅射电弧（带分叉）
          battleContext.globalAlpha = life * 0.7;
          battleContext.strokeStyle = "#9fd0ff";
          battleContext.lineWidth = 2;
          for (let k = 0; k < 5; k++) {
            const a = trialRand(k, seed) * Math.PI * 2;
            battleContext.beginPath();
            battleContext.moveTo(x0, y0);
            battleContext.lineTo(x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 10 + 4);
            battleContext.stroke();
            // 溅射末梢小分叉
            battleContext.globalAlpha = life * 0.4;
            battleContext.lineWidth = 1;
            battleContext.beginPath();
            battleContext.moveTo(x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 10 + 4);
            battleContext.lineTo(x0 + Math.cos(a + 0.4) * 38, y0 + Math.sin(a + 0.4) * 14 + 2);
            battleContext.stroke();
            battleContext.globalAlpha = life * 0.7;
            battleContext.lineWidth = 2;
          }
        }

        // 全屏微闪（雷光映照全场）
        battleContext.globalCompositeOperation = "lighter";
        const flicker = Math.max(0, Math.sin(t * 2.4) * 0.5 + 0.5) * 0.08;
        battleContext.fillStyle = "rgba(160,200,255," + flicker.toFixed(3) + ")";
        battleContext.fillRect(0, 0, battleCanvas.width, battleCanvas.height);

        battleContext.globalCompositeOperation = "source-over";
        battleContext.globalAlpha = 1;
        battleContext.restore();
      }

      // 雷辅助：绘制一段锯齿分叉闪电（末段随机分叉，更自然）
      function trialLightningPath(x0, y0, x1, y1, seed) {
        const segs = 8;
        battleContext.beginPath();
        battleContext.moveTo(x0, y0);
        let px = x0, py = y0;
        for (let i = 1; i <= segs; i++) {
          const f = i / segs;
          const bx = x0 + (x1 - x0) * f;
          const by = y0 + (y1 - y0) * f;
          const jitter = i < segs ? (trialRand(i, seed) * 2 - 1) * 26 : 0;
          px = bx + jitter; py = by;
          battleContext.lineTo(px, py);
        }
        battleContext.stroke();
        // 主枝干中途分叉（旁支闪电）
        battleContext.globalAlpha *= 0.5;
        for (let k = 0; k < 2; k++) {
          const fk = 0.35 + trialRand(k, seed + 31) * 0.35;
          const sx = x0 + (x1 - x0) * fk + (trialRand(k, seed + 5) * 2 - 1) * 18;
          const sy = y0 + (y1 - y0) * fk;
          battleContext.beginPath();
          battleContext.moveTo(sx, sy);
          battleContext.lineTo(sx + (trialRand(k, seed + 9) * 2 - 1) * 22, sy + 30 + trialRand(k, seed + 17) * 24);
          battleContext.stroke();
        }
      }

      // —— 火之守护：主角贴身火盾（橙红火焰环 + 灼烧火苗）——
      // g.active 护盾是否在免伤窗口内（缺省视为激活）；g.burnTargets：[{x,y,life}] 被灼烧的敌人
      function drawFireGuard(g) {
        const c = trialCenter(g);
        const t = trialTime(g);
        const lv = trialLevel(g);
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round";

        const cy = c.y - 46;                 // 火盾中心（躯干）
        const active = (g && g.active != null) ? !!g.active : ((g && g.life != null) ? g.life > 0 : true);
        const shieldR = 58 + lv * 4;

        // 1) 火盾外圈（暖橙光晕）
        const glow = battleContext.createRadialGradient(c.x, cy, 6, c.x, cy, shieldR + 26);
        glow.addColorStop(0, "rgba(255,150,60,.5)");
        glow.addColorStop(.55, "rgba(255,110,40,.25)");
        glow.addColorStop(1, "rgba(255,110,40,0)");
        battleContext.fillStyle = glow;
        battleContext.beginPath(); battleContext.arc(c.x, cy, shieldR + 26, 0, Math.PI * 2); battleContext.fill();

        // 2) 火盾火焰环（多层火焰舌，随秒表摇曳 + 加法发光）
        const tongues = 18;
        battleContext.globalCompositeOperation = "lighter";
        for (let i = 0; i < tongues; i++) {
          const a0 = (i / tongues) * Math.PI * 2 + t * 0.9;
          const flick = Math.sin(t * 14 + i * 2.4) * 0.5 + 0.5;
          const r0 = shieldR - 6 - flick * 4;
          const r1 = shieldR + 8 + flick * 14;
          const px = c.x + Math.cos(a0) * r0;
          const py = cy + Math.sin(a0) * r0 * 0.72;
          const qx = c.x + Math.cos(a0 + 0.18) * r1;
          const qy = cy + Math.sin(a0 + 0.18) * r1 * 0.72;
          const grad = battleContext.createLinearGradient(px, py, qx, qy);
          grad.addColorStop(0, "#ffd080");
          grad.addColorStop(.5, "#ff8a3c");
          grad.addColorStop(1, "rgba(255,60,30,0)");
          battleContext.fillStyle = grad;
          battleContext.beginPath();
          battleContext.moveTo(px, py);
          battleContext.quadraticCurveTo(c.x + Math.cos(a0 + 0.09) * (r1 + 12), cy + Math.sin(a0 + 0.09) * (r1 + 12) * 0.72, qx, qy);
          battleContext.quadraticCurveTo(c.x + Math.cos(a0 + 0.09) * (r0 - 4), cy + Math.sin(a0 + 0.09) * (r0 - 4) * 0.72, px, py);
          battleContext.closePath(); battleContext.fill();
        }

        // 上飘余烬粒子（火焰中剥离的火星，旋转升腾）
        for (let i = 0; i < 14; i++) {
          const a0 = t * 1.6 + i * (Math.PI * 2 / 14);
          const rise = (t * 18 + i * 23) % 90;
          const ex = c.x + Math.cos(a0) * (shieldR - 8 + (i % 3) * 8);
          const ey = cy - rise + Math.sin(a0) * 6;
          const es = 2 + trialRand(i, 51) * 2.5;
          battleContext.fillStyle = rise < 40 ? "rgba(255,220,120,.95)" : "rgba(255,120,40,.7)";
          battleContext.beginPath(); battleContext.arc(ex, ey, es, 0, Math.PI * 2); battleContext.fill();
        }
        battleContext.globalCompositeOperation = "source-over";

        // 内圈亮核（护盾贴身）
        const core = battleContext.createRadialGradient(c.x, cy, 4, c.x, cy, shieldR - 10);
        core.addColorStop(0, "rgba(255,235,180,.9)");
        core.addColorStop(.6, "rgba(255,150,60,.35)");
        core.addColorStop(1, "rgba(255,150,60,0)");
        battleContext.fillStyle = core;
        battleContext.beginPath(); battleContext.arc(c.x, cy, shieldR - 10, 0, Math.PI * 2); battleContext.fill();

        // 护盾激活瞬间的闪亮描边（双层脉冲）
        if (active) {
          battleContext.globalAlpha = 0.55 + Math.sin(t * 10) * 0.2;
          battleContext.strokeStyle = "#ffd080";
          battleContext.lineWidth = 2.5;
          battleContext.beginPath(); battleContext.arc(c.x, cy, shieldR, 0, Math.PI * 2); battleContext.stroke();
          // 外圈扩散脉冲环
          const pulse = (t * 1.2) % 1;
          battleContext.globalAlpha = (1 - pulse) * 0.5;
          battleContext.strokeStyle = "#ffb060";
          battleContext.lineWidth = 3;
          battleContext.beginPath(); battleContext.arc(c.x, cy, shieldR + pulse * 28, 0, Math.PI * 2); battleContext.stroke();
          battleContext.globalAlpha = 1;
        }

        // 3) 灼烧火苗（靠近敌人持续扣血的视觉）
        const burns = g.burnTargets || [];
        for (const e of burns) {
          if (!e) continue;
          const life = Math.max(0, Math.min(1, e.life != null ? e.life : 0.5));
          const fx = e.x != null ? e.x : c.x;
          const fy = e.y != null ? e.y : c.y;
          const fl = Math.sin(t * 20 + fx) * 3;
          battleContext.globalAlpha = life;
          const flg = battleContext.createLinearGradient(fx, fy, fx, fy - 26);
          flg.addColorStop(0, "#ff8a3c");
          flg.addColorStop(.6, "#ffb060");
          flg.addColorStop(1, "rgba(255,200,120,0)");
          battleContext.fillStyle = flg;
          battleContext.beginPath();
          battleContext.moveTo(fx - 8, fy);
          battleContext.quadraticCurveTo(fx, fy - 22 + fl, fx + 8, fy);
          battleContext.closePath(); battleContext.fill();
          battleContext.fillStyle = "rgba(255,140,60,.35)";
          battleContext.beginPath(); battleContext.ellipse(fx, fy, 12, 4, 0, 0, Math.PI * 2); battleContext.fill();
        }

        battleContext.globalAlpha = 1;
        battleContext.restore();
      }

      // —— 风之守护：主角四周青白旋转气流环，向外扩散击退 ——
      // g.rings：[{r,life}] 扩散击退环；无状态则按秒表生成一波
      function drawWindGuard(g) {
        const c = trialCenter(g);
        const t = trialTime(g);
        const lv = trialLevel(g);
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round";

        const cy = c.y - 44;
        const baseR = 70 + lv * 6;

        // 1) 旋转气流（青白螺旋弧，多圈 + 加法发光 + 气刃拖尾）
        battleContext.globalCompositeOperation = "lighter";
        for (let ring = 0; ring < 3; ring++) {
          const r = baseR + ring * 22;
          const spin = t * (3 - ring * 0.6) + ring * 2.1;
          battleContext.strokeStyle = ring === 0 ? "rgba(210,245,240,.8)" : "rgba(170,225,215,.5)";
          battleContext.lineWidth = ring === 0 ? 4.5 : 2.8;
          for (let s = 0; s < 3; s++) {
            const a0 = spin + s * (Math.PI * 2 / 3);
            battleContext.beginPath();
            battleContext.arc(c.x, cy, r, a0, a0 + 1.9);
            battleContext.stroke();
          }
        }

        // 气刃拖尾（螺旋弧尾部的飞刃光点）
        for (let i = 0; i < 8; i++) {
          const a0 = t * 3 + i * (Math.PI * 2 / 8);
          const r = baseR + 10 + Math.sin(t * 6 + i) * 8;
          const fx = c.x + Math.cos(a0) * r;
          const fy = cy + Math.sin(a0) * r * 0.8;
          battleContext.fillStyle = "rgba(220,250,245,.9)";
          battleContext.beginPath();
          battleContext.moveTo(fx, fy - 5);
          battleContext.lineTo(fx + Math.cos(a0 + Math.PI / 2) * 12, fy);
          battleContext.lineTo(fx, fy + 5);
          battleContext.closePath(); battleContext.fill();
        }
        battleContext.globalCompositeOperation = "source-over";

        // 风眼亮核（青白）
        const eye = battleContext.createRadialGradient(c.x, cy, 6, c.x, cy, baseR - 8);
        eye.addColorStop(0, "rgba(235,255,250,.8)");
        eye.addColorStop(.7, "rgba(200,240,235,.18)");
        eye.addColorStop(1, "rgba(200,240,235,0)");
        battleContext.fillStyle = eye;
        battleContext.beginPath(); battleContext.arc(c.x, cy, baseR - 8, 0, Math.PI * 2); battleContext.fill();

        // 2) 扩散击退环（g.rings；无状态则按秒表生成一波，双层波纹）
        let rings = g.rings;
        if (!rings || !rings.length) {
          const ph = (t * 0.5) % 1;
          rings = [{ r: 60 + ph * 210, life: 1 - ph }];
        }
        battleContext.globalCompositeOperation = "lighter";
        for (const rg of rings) {
          if (!rg) continue;
          const life = Math.max(0, Math.min(1, rg.life != null ? rg.life : 0.6));
          const r = rg.r != null ? rg.r : baseR;
          battleContext.globalAlpha = life * 0.9;
          battleContext.strokeStyle = "#d8f5ef";
          battleContext.lineWidth = 6 - life * 3;
          battleContext.beginPath(); battleContext.arc(c.x, cy, r, 0, Math.PI * 2); battleContext.stroke();
          // 内层第二道波纹
          battleContext.globalAlpha = life * 0.5;
          battleContext.lineWidth = 2.5;
          battleContext.beginPath(); battleContext.arc(c.x, cy, r * 0.88, 0, Math.PI * 2); battleContext.stroke();
          // 旋转碎弧
          battleContext.globalAlpha = life * 0.4;
          battleContext.lineWidth = 2;
          battleContext.beginPath(); battleContext.arc(c.x, cy, r * 0.82, t * 4, t * 4 + 2.4); battleContext.stroke();
        }
        battleContext.globalCompositeOperation = "source-over";

        battleContext.globalAlpha = 1;
        battleContext.restore();
      }

      // —— 木之守护：主角面前生成的木扦插（翠绿藤蔓木桩插敌，缠绕控制）——
      // g.stakes：[{x,y,life,angle}] 木桩；g.vineTarget：{x,y,life} 被缠绕的敌人
      function drawWoodGuard(g) {
        const c = trialCenter(g);
        const t = trialTime(g);
        const lv = trialLevel(g);
        const fx = (g && g.facing) || ((typeof battle !== "undefined" && battle && battle.player) ? battle.player.facing : 1) || 1;
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round";

        // 1) 面前扎根预兆（翠绿灵光 + 破土小苗 + 扩散生长波纹）
        const frontX = c.x + fx * (70 + lv * 6);
        const frontY = c.y;
        const seedGlow = battleContext.createRadialGradient(frontX, frontY - 6, 4, frontX, frontY - 6, 34);
        seedGlow.addColorStop(0, "rgba(120,230,150,.55)");
        seedGlow.addColorStop(1, "rgba(120,230,150,0)");
        battleContext.fillStyle = seedGlow;
        battleContext.beginPath(); battleContext.arc(frontX, frontY - 6, 34, 0, Math.PI * 2); battleContext.fill();

        // 生长波纹（从地面向上扩散的翠绿光环）
        battleContext.globalCompositeOperation = "lighter";
        const growPulse = (t * 0.9) % 1;
        battleContext.globalAlpha = (1 - growPulse) * 0.6;
        battleContext.strokeStyle = "#6fe08a";
        battleContext.lineWidth = 3;
        battleContext.beginPath(); battleContext.ellipse(frontX, frontY - 4, 20 + growPulse * 40, 8 + growPulse * 14, 0, 0, Math.PI * 2); battleContext.stroke();
        battleContext.globalAlpha = 1;
        battleContext.globalCompositeOperation = "source-over";

        // 2) 木扦插（g.stakes；无状态则绘制一根破土中的演示木桩）
        const stakes = g.stakes || [];
        if (stakes.length) {
          for (const s of stakes) {
            if (!s) continue;
            const life = Math.max(0, Math.min(1, s.life != null ? s.life : 1));
            const sx = s.x != null ? s.x : frontX;
            const sy = s.y != null ? s.y : frontY;
            const ang = s.angle != null ? s.angle : -Math.PI / 2;
            drawTrialStake(sx, sy, ang, life, lv);
          }
        } else {
          const pop = Math.min(1, (t * 1.2) % 1.5);
          drawTrialStake(frontX, frontY, -Math.PI / 2 + (1 - pop) * 0.4, Math.min(1, pop * 2), lv);
        }

        // 3) 缠绕藤蔓（g.vineTarget；缠绕控制敌人的视觉，发光藤）
        if (g.vineTarget) {
          const vt = g.vineTarget;
          const life = Math.max(0, Math.min(1, vt.life != null ? vt.life : 1));
          const vx = vt.x != null ? vt.x : c.x;
          const vy = vt.y != null ? vt.y : c.y;
          battleContext.globalCompositeOperation = "lighter";
          battleContext.globalAlpha = life;
          battleContext.strokeStyle = "#4ac06a";
          battleContext.lineWidth = 5;
          for (let k = 0; k < 3; k++) {
            const a0 = k * (Math.PI * 2 / 3) + t * 1.5;
            battleContext.beginPath();
            battleContext.moveTo(vx - 18, vy);
            for (let s = 1; s <= 6; s++) {
              const f = s / 6;
              battleContext.lineTo(vx - 18 + f * 36, vy - Math.sin(a0 + f * 4) * (26 + k * 4) - 4);
            }
            battleContext.stroke();
          }
          // 内芯亮藤
          battleContext.globalAlpha = life * 0.8;
          battleContext.strokeStyle = "#b8f0b0";
          battleContext.lineWidth = 1.5;
          for (let k = 0; k < 3; k++) {
            const a0 = k * (Math.PI * 2 / 3) + t * 1.5;
            battleContext.beginPath();
            battleContext.moveTo(vx - 18, vy);
            for (let s = 1; s <= 6; s++) {
              const f = s / 6;
              battleContext.lineTo(vx - 18 + f * 36, vy - Math.sin(a0 + f * 4) * (26 + k * 4) - 4);
            }
            battleContext.stroke();
          }
          battleContext.globalCompositeOperation = "source-over";
          battleContext.fillStyle = "#8ad98a";
          for (let k = 0; k < 4; k++) {
            const a0 = k * (Math.PI / 2) + t * 2;
            battleContext.beginPath();
            battleContext.ellipse(vx + Math.cos(a0) * 16, vy - 14 + Math.sin(a0) * 10, 6, 3, a0, 0, Math.PI * 2);
            battleContext.fill();
          }
        }

        battleContext.globalAlpha = 1;
        battleContext.restore();
      }

      // 木辅助：绘制单根木桩（棕木 + 翠绿藤蔓缠绕）
      function drawTrialStake(sx, sy, ang, alpha, lv) {
        const len = 66 + lv * 6;
        const half = 10 + lv * 1.5;
        battleContext.save();
        battleContext.translate(sx, sy);
        battleContext.rotate(ang);
        battleContext.globalAlpha = alpha;

        // 木桩主体（上尖下粗的褐色木桩）
        const wood = battleContext.createLinearGradient(-half, 0, half, 0);
        wood.addColorStop(0, "#8a5a30");
        wood.addColorStop(.5, "#a8743c");
        wood.addColorStop(1, "#6a4420");
        battleContext.fillStyle = wood;
        battleContext.beginPath();
        battleContext.moveTo(0, -len);
        battleContext.lineTo(half, -len + 16);
        battleContext.lineTo(half * 0.82, 0);
        battleContext.lineTo(-half * 0.82, 0);
        battleContext.lineTo(-half, -len + 16);
        battleContext.closePath(); battleContext.fill();
        battleContext.strokeStyle = "#3a2812"; battleContext.lineWidth = 1.5; battleContext.stroke();
        // 木纹
        battleContext.strokeStyle = "rgba(58,40,18,.5)"; battleContext.lineWidth = 1;
        battleContext.beginPath(); battleContext.moveTo(-half * 0.5, -len + 22); battleContext.lineTo(half * 0.5, -len + 22); battleContext.stroke();
        battleContext.beginPath(); battleContext.moveTo(-half * 0.4, -len + 36); battleContext.lineTo(half * 0.4, -len + 36); battleContext.stroke();

        // 翠绿藤蔓螺旋缠绕
        battleContext.strokeStyle = "#4ac06a"; battleContext.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const yy = -len + 14 + i * 15;
          battleContext.beginPath();
          battleContext.moveTo(-half * 0.8, yy);
          battleContext.quadraticCurveTo(0, yy - 6, half * 0.8, yy + 2);
          battleContext.stroke();
        }
        // 藤叶
        battleContext.fillStyle = "#8ad98a";
        for (let i = 0; i < 3; i++) {
          const yy = -len + 20 + i * 15;
          battleContext.beginPath(); battleContext.ellipse(half * 0.7, yy + 2, 7, 3.4, 0.5, 0, Math.PI * 2); battleContext.fill();
        }

        battleContext.restore();
      }

      // —— 土之守护：以主角为中心向外扩展的沙尘暴（黄褐沙尘，减速感）——
      // g.pulse 0..1 扩散进度（可选）；g.sand：[{x,y,life}] 沙尘粒子
      function drawEarthGuard(g) {
        const c = trialCenter(g);
        const t = trialTime(g);
        const lv = trialLevel(g);
        battleContext.save();
        battleContext.lineJoin = "round"; battleContext.lineCap = "round";

        const cy = c.y - 24;
        const maxR = 260 + lv * 16;

        // 1) 扩展沙尘环（黄褐渐晕，由内向外扩散）
        const ph = (g && g.pulse != null) ? Math.max(0, Math.min(1, g.pulse)) : ((t * 0.45) % 1);
        const r = 30 + ph * maxR;
        const dust = battleContext.createRadialGradient(c.x, cy, r * 0.5, c.x, cy, r);
        dust.addColorStop(0, "rgba(216,176,96,.5)");
        dust.addColorStop(.55, "rgba(176,138,64,.34)");
        dust.addColorStop(1, "rgba(176,138,64,0)");
        battleContext.fillStyle = dust;
        battleContext.beginPath(); battleContext.arc(c.x, cy, r, 0, Math.PI * 2); battleContext.fill();

        // 旋转涡流（多条螺旋沙线，营造卷入减速感）
        battleContext.globalCompositeOperation = "lighter";
        for (let i = 0; i < 6; i++) {
          const a0 = t * 2.2 + i * (Math.PI * 2 / 6);
          const rr = r * (0.35 + 0.65 * ((i % 3) / 3));
          battleContext.strokeStyle = "rgba(230,200,120,.45)";
          battleContext.lineWidth = 2.5 - (i % 3) * 0.6;
          battleContext.beginPath();
          battleContext.arc(c.x, cy, rr, a0, a0 + 1.4 + (i % 3) * 0.5);
          battleContext.stroke();
        }
        battleContext.globalCompositeOperation = "source-over";

        // 环缘沙尘描边
        battleContext.globalAlpha = 0.5 * (1 - ph);
        battleContext.strokeStyle = "#c9a25a";
        battleContext.lineWidth = 8 - ph * 5;
        battleContext.beginPath(); battleContext.arc(c.x, cy, r, 0, Math.PI * 2); battleContext.stroke();
        battleContext.globalAlpha = 1;

        // 2) 环绕沙尘粒子（g.sand；无状态则按秒表生成）
        let sand = g.sand;
        if (!sand || !sand.length) {
          sand = [];
          for (let i = 0; i < 26; i++) {
            const ang = trialRand(i, 5) * Math.PI * 2 + t * (0.5 + trialRand(i, 11) * 0.6);
            const dist = trialRand(i, 17) * maxR;
            sand.push({ x: c.x + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * 0.5, life: 0.5 + trialRand(i, 23) * 0.5 });
          }
        }
        for (const s of sand) {
          if (!s) continue;
          const life = Math.max(0, Math.min(1, s.life != null ? s.life : 0.6));
          const sx = s.x != null ? s.x : c.x;
          const sy = s.y != null ? s.y : cy;
          const size = 2 + trialRand(Math.floor(sx + sy), 31) * 4;
          battleContext.globalAlpha = life * 0.8;
          battleContext.fillStyle = life > 0.55 ? "#e8c878" : "#b08a40";
          battleContext.beginPath(); battleContext.arc(sx, sy, size, 0, Math.PI * 2); battleContext.fill();
        }

        // 飞石粒子（被卷起的碎石，带拖尾，加法发光）
        battleContext.globalCompositeOperation = "lighter";
        for (let i = 0; i < 8; i++) {
          const a0 = t * (2.5 + (i % 4) * 0.5) + i * (Math.PI * 2 / 8);
          const rr = 20 + ((t * 30 + i * 40) % (maxR * 0.9));
          const sx = c.x + Math.cos(a0) * rr;
          const sy = cy + Math.sin(a0) * rr * 0.45 - Math.sin(t * 3 + i) * 10;
          const ss = 2 + trialRand(i, 61) * 3;
          battleContext.fillStyle = "rgba(210,170,90,.9)";
          battleContext.beginPath(); battleContext.arc(sx, sy, ss, 0, Math.PI * 2); battleContext.fill();
        }
        battleContext.globalCompositeOperation = "source-over";

        // 地面沙尘层（减速的厚重感）
        const groundDust = battleContext.createLinearGradient(0, c.y - 6, 0, c.y + 40);
        groundDust.addColorStop(0, "rgba(216,176,96,.28)");
        groundDust.addColorStop(1, "rgba(176,138,64,0)");
        battleContext.globalAlpha = 1;
        battleContext.fillStyle = groundDust;
        battleContext.beginPath(); battleContext.ellipse(c.x, c.y + 10, maxR * 0.9, 34, 0, 0, Math.PI * 2); battleContext.fill();

        battleContext.restore();
      }

      // —— 试炼演武场背景（独立演武场/擂台氛围，与副本背景区分）——
      // 如工程采用独立 canvas / 或作为试炼模式默认背景，可调用本函数。
      function drawTrialArena() {
        const w = battleCanvas.width, h = battleCanvas.height;
        // 演武场：暖黄纸色天幕 + 朱砂红旌旗 + 石板擂台
        const sky = battleContext.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#2b2118"); sky.addColorStop(.45, "#4a3726"); sky.addColorStop(.75, "#7a5a3a"); sky.addColorStop(1, "#9a7448");
        battleContext.fillStyle = sky; battleContext.fillRect(0, 0, w, h);
        // 高悬日轮（演武场午后暖阳）
        battleContext.fillStyle = "rgba(240,200,130,.7)";
        battleContext.beginPath(); battleContext.arc(660, 88, 40, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(240,200,130,.3)";
        battleContext.beginPath(); battleContext.arc(660, 88, 58, 0, Math.PI * 2); battleContext.fill();
        // 远山/围墙剪影
        battleContext.fillStyle = "#3a2c1c";
        battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND); battleContext.lineTo(120, 238); battleContext.lineTo(280, BATTLE_GROUND); battleContext.lineTo(460, 250); battleContext.lineTo(660, BATTLE_GROUND); battleContext.lineTo(830, 240); battleContext.lineTo(960, BATTLE_GROUND); battleContext.fill();
        // 围墙雉堞
        battleContext.fillStyle = "#4a3726";
        for (let i = 0; i < 24; i++) battleContext.fillRect(i * 42, 200, 20, 10);
        // 朱砂红旌旗（演武场）
        for (let i = 0; i < 5; i++) drawBanner(120 + i * 190, 200, "#b03a2e");
        // 石板擂台（主角活动区）
        battleContext.fillStyle = "#6a5236";
        battleContext.fillRect(0, BATTLE_GROUND, w, h - BATTLE_GROUND);
        battleContext.fillStyle = "#57422c"; battleContext.fillRect(0, BATTLE_GROUND, w, 6);
        // 擂台石砖缝
        battleContext.strokeStyle = "rgba(40,30,18,.5)"; battleContext.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          const sx = (i * 131 + 30) % w;
          battleContext.beginPath(); battleContext.moveTo(sx, BATTLE_GROUND + 6); battleContext.lineTo(sx + 30, BATTLE_GROUND + 40); battleContext.stroke();
        }
        for (let i = 0; i < 6; i++) {
          battleContext.beginPath(); battleContext.moveTo(0, BATTLE_GROUND + 16 + i * 16); battleContext.lineTo(w, BATTLE_GROUND + 16 + i * 16); battleContext.stroke();
        }
        // 擂台边缘朱砂纹
        battleContext.strokeStyle = "rgba(176,58,46,.5)"; battleContext.lineWidth = 3;
        battleContext.strokeRect(60, BATTLE_GROUND + 4, w - 120, h - BATTLE_GROUND - 14);
        // 两侧火炬
        drawTrialTorch(90, BATTLE_GROUND);
        drawTrialTorch(870, BATTLE_GROUND);
      }

      // 演武场辅助：火炬
      function drawTrialTorch(tx, ground) {
        battleContext.save();
        battleContext.strokeStyle = "#3a2812"; battleContext.lineWidth = 4;
        battleContext.beginPath(); battleContext.moveTo(tx, ground); battleContext.lineTo(tx, ground - 44); battleContext.stroke();
        battleContext.fillStyle = "#b03a2e";
        battleContext.beginPath(); battleContext.moveTo(tx - 10, ground - 44); battleContext.lineTo(tx, ground - 62); battleContext.lineTo(tx + 10, ground - 44); battleContext.closePath(); battleContext.fill();
        battleContext.fillStyle = "rgba(255,170,70,.8)";
        battleContext.beginPath(); battleContext.arc(tx, ground - 58, 5, 0, Math.PI * 2); battleContext.fill();
        battleContext.fillStyle = "rgba(255,170,70,.3)";
        battleContext.beginPath(); battleContext.arc(tx, ground - 58, 12, 0, Math.PI * 2); battleContext.fill();
        battleContext.restore();
      }

      // 战斗操作绑定
