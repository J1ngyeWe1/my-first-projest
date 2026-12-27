const STORAGE_KEY = "qunying-run-save-v1";          // 跑酷存档（金币/道具/纪录）
      const BATTLE_STORAGE_KEY = "qunying-battle-save-v1"; // 副本存档（战绩/副本金币）
      const LEGACY_STORAGE_KEY = "rough-run-save-v1";      // 旧版合并存档（仅用于迁移）
      const MAX_LEVEL = 99;
      const MAX_SPEED = 100;
      const HARD_MAX_SPEED = 175;
      const PIXELS_PER_METER = 3.2;
      const FLIGHT_ALTITUDE = 120;              // 飞行器升空高度（距地面 px）
      const FLIGHT_LIFT_SPEED = 260;            // 起飞/降落的高度变化速度 px/s
      const FLIGHT_LAND_INVINCIBLE = 0.6;       // 落地后无敌时长（秒），避免落地即撞
      const canvas = document.getElementById("game-canvas");
      const context = canvas.getContext("2d");
      let battleCanvas = document.getElementById("battle-canvas");
      let battleContext = battleCanvas.getContext("2d");
      const views = [...document.querySelectorAll(".view")];
      const nameInput = document.getElementById("player-name");

      const freshSave = () => ({ coins: 0, items: { flight: 0, double: 0 }, bests: {}, battles: {} });
      let save = loadSave();
      let battleCoins = loadBattleCoins();
      let playerName = "跑者";
      let game = null;
      let difficulty = "normal";
      let battle = null;
      let battleAnimation = 0;
      let battleLastFrame = 0;
      let lastFrame = 0;
      let animationFrame = 0;
      let toastTimer = 0;

      // —— 云端排行榜 ——
      let cloud = null;
      const cloudConfig = {
        endpoint: "https://rough-run.app.workbuddy.host",
        oauthRelayBaseUrl: "https://www.workbuddy.cn/v2/as/genie-baas/oauth",
        publishableKey: "wbpk_Yuu9cBFlgsGrB07RQoe1bp_w5dv1iGUdBDMj5mTRo0T3gYO3pJe81M9"
      };
      function initCloud() {
        try {
          if (typeof WorkBuddyCloud !== "undefined" && WorkBuddyCloud.createWorkBuddyCloud) {
            cloud = WorkBuddyCloud.createWorkBuddyCloud(cloudConfig);
          }
        } catch (err) {
          cloud = null;
        }
      }
      initCloud();

      function loadSave() {
        try {
          // 旧版合并存档迁移：只执行一次，把 coins/items/bests 与 battles 拆到两个新 key
          const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
          if (legacyRaw != null) {
            try {
              const legacy = JSON.parse(legacyRaw);
              if (legacy && typeof legacy === "object") {
                if (localStorage.getItem(STORAGE_KEY) == null) {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify({ coins: legacy.coins ?? 0, items: legacy.items ?? { flight: 0, double: 0 }, bests: legacy.bests ?? {} }));
                }
                if (localStorage.getItem(BATTLE_STORAGE_KEY) == null) {
                  localStorage.setItem(BATTLE_STORAGE_KEY, JSON.stringify({ battles: legacy.battles ?? {}, coins: legacy.battleCoins ?? 0 }));
                }
              }
              localStorage.removeItem(LEGACY_STORAGE_KEY);
            } catch { /* 迁移失败静默，走常规读取 */ }
          }
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          const battleParsed = JSON.parse(localStorage.getItem(BATTLE_STORAGE_KEY) || "null");
          if (!parsed || typeof parsed !== "object") return freshSave();
          return {
            coins: Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 0,
            items: { flight: Math.max(0, Math.min(MAX_LEVEL, Number(parsed.items?.flight) || 0)), double: Math.max(0, Math.min(MAX_LEVEL, Number(parsed.items?.double) || 0)) },
            bests: parsed.bests && typeof parsed.bests === "object" ? parsed.bests : {},
            battles: battleParsed?.battles && typeof battleParsed.battles === "object" ? battleParsed.battles : {}
          };
        } catch { return freshSave(); }
      }

      function loadBattleCoins() {
        try {
          const battleParsed = JSON.parse(localStorage.getItem(BATTLE_STORAGE_KEY) || "null");
          return battleParsed && Number.isFinite(battleParsed.coins) ? Math.max(0, battleParsed.coins) : 0;
        } catch { return 0; }
      }

      function persist() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ coins: save.coins, items: save.items, bests: save.bests }));
          localStorage.setItem(BATTLE_STORAGE_KEY, JSON.stringify({ battles: save.battles, coins: battleCoins }));
        }
        catch { showToast("浏览器未允许本地存储，本次进度仅在当前页面保留。"); }
        updateHomeStats();
      }

      function cleanName(value) { return value.trim().replace(/[<>]/g, "").slice(0, 14) || "跑者"; }
      function currentName() { playerName = cleanName(nameInput.value); nameInput.value = playerName; return playerName; }
      function showView(id) {
        views.forEach(view => view.classList.toggle("active", view.id === id));
        if (id === "leaderboard-view") renderLeaderboard();
        if (id === "shop-view") renderShop();
        if (id === "home-view") updateHomeStats();
        if (id === "runner-hub-view") updateHubStats();
        if (id === "challenge-view") { renderScenarioList(); const bc = document.getElementById("battle-coins"); if (bc) bc.textContent = battleCoins; }
      }
      function updateHomeStats() {
        document.getElementById("shop-coins").textContent = save.coins;
        updateHubStats();
      }
      function updateHubStats() {
        const coinsEl = document.getElementById("hub-coins");
        const bestEl = document.getElementById("hub-best");
        if (coinsEl) coinsEl.textContent = save.coins;
        if (bestEl) bestEl.textContent = `${Math.floor(save.bests[playerName] || 0)} m`;
      }
      function showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
      }

      function renderLeaderboardRows(list, entries) {
        list.replaceChildren();
        if (!entries.length) {
          const empty = document.createElement("div");
          empty.className = "empty-state";
          empty.textContent = "还没有跑者留下纪录。第一名的位置，等你来写。";
          list.append(empty);
          return;
        }
        entries.slice(0, 100).forEach((entry, index) => {
          const row = document.createElement("div");
          row.className = "leader-row" + (index < 3 ? ` top${index + 1}` : "");
          const rank = document.createElement("span");
          rank.className = "leader-rank";
          rank.textContent = String(index + 1).padStart(2, "0");
          const runner = document.createElement("span");
          runner.textContent = entry.name;
          const distance = document.createElement("span");
          distance.className = "leader-score";
          distance.textContent = `${Math.floor(entry.score)} m`;
          row.append(rank, runner, distance);
          list.append(row);
        });
      }

      async function renderLeaderboard() {
        const list = document.getElementById("leaderboard-list");
        // 先显示加载中，避免空白
        list.replaceChildren();
        const loading = document.createElement("div");
        loading.className = "empty-state";
        loading.textContent = "正在同步全服排行榜…";
        list.append(loading);

        // 合并：云端成绩 + 本地成绩（同名取最高），保证老玩家本地记录不丢
        const merged = new Map();
        for (const [name, score] of Object.entries(save.bests)) {
          merged.set(name, Math.floor(score));
        }

        if (cloud) {
          try {
            const { data, error } = await cloud.database
              .from("leaderboard")
              .select("runner_name, score")
              .order("score", { ascending: false })
              .limit(100);
            if (!error && Array.isArray(data)) {
              for (const row of data) {
                const name = row.runner_name || "匿名跑者";
                const score = Math.floor(row.score || 0);
                const prev = merged.get(name) || 0;
                merged.set(name, Math.max(prev, score));
              }
            }
          } catch (err) {
            // 云端读取失败，退回到本地成绩
          }
        }

        const entries = [...merged.entries()]
          .map(([name, score]) => ({ name, score }))
          .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "zh-CN"));
        renderLeaderboardRows(list, entries);
      }

      const itemInfo = {
        flight: { name: "飞行器", icon: "✦", description: "升空穿越障碍，速度锁定 100 m/s。基础飞行 500 m；每级增加 0.5 m。落地前会等待前方 5 m 安全。", baseCost: 25 },
        double: { name: "双倍金币", icon: "×2", description: "限时获得双倍金币。基础持续 5 秒；每级增加 0.5 秒。", baseCost: 25 }
      };
      function upgradeCost(level) { return level === 0 ? 25 : 50 * level; }
      function cooldown(level) { return Math.max(80, 120 - Math.max(0, level - 1) * 5); }
      function renderShop() {
        document.getElementById("shop-coins").textContent = save.coins;
        const list = document.getElementById("shop-list");
        list.replaceChildren();
        for (const key of ["flight", "double"]) {
          const item = itemInfo[key];
          const level = save.items[key];
          const maxed = level >= MAX_LEVEL;
          const row = document.createElement("article");
          row.className = "shop-item";
          const icon = document.createElement("div");
          icon.className = "item-icon";
          icon.textContent = item.icon;
          const copy = document.createElement("div");
          copy.className = "item-copy";
          const title = document.createElement("h3");
          title.textContent = item.name;
          const description = document.createElement("p");
          description.textContent = item.description;
          const levelText = document.createElement("p");
          levelText.className = "item-level";
          levelText.textContent = level ? `等级 ${level} / ${MAX_LEVEL} · 冷却 ${cooldown(level)} 秒` : "尚未解锁 · 冷却 120 秒";
          copy.append(title, description, levelText);
          const buy = document.createElement("button");
          buy.className = `button item-buy${level === 0 ? " primary" : ""}`;
          buy.textContent = maxed ? "已达最高级" : level === 0 ? `解锁 · ${item.baseCost} 金币` : `升级 · ${upgradeCost(level)} 金币`;
          buy.disabled = maxed || save.coins < upgradeCost(level);
          buy.addEventListener("click", () => purchase(key));
          row.append(icon, copy, buy);
          list.append(row);
        }
      }
      function purchase(key) {
        const level = save.items[key];
        if (level >= MAX_LEVEL) return;
        const cost = upgradeCost(level);
        if (save.coins < cost) { showToast("金币不够，再跑一程吧。"); return; }
        save.coins -= cost;
        save.items[key] += 1;
        persist();
        renderShop();
        showToast(`${itemInfo[key].name}已${level ? "升级" : "解锁"}至 Lv.${save.items[key]}。`);
      }

      function beginRun() {
        currentName();
        game = {
          running: true, distance: 0, speed: 30, runCoins: 0, elapsed: 0,
          maxSpeed: difficulty === "hard" ? HARD_MAX_SPEED : MAX_SPEED,
          playerY: 0, verticalSpeed: 0, duckUntil: 0, obstacles: [], coins: [], particles: [],
          nextObstacle: 0, nextCoin: 280, doubleUntil: 0,
          flightRemaining: 0, flightStoredSpeed: 0, flightCooldownUntil: 0, doubleCooldownUntil: 0,
          flightActive: false, flightAltitude: 0, landInvincibleUntil: 0
        };
        spawnObstacle(true);
        document.getElementById("game-message").classList.remove("show");
        showView("game-view");
        updateHud();
        cancelAnimationFrame(animationFrame);
        lastFrame = performance.now();
        animationFrame = requestAnimationFrame(frame);
      }

      function jump() {
        if (!game?.running || game.playerY !== 0 || game.elapsed < game.duckUntil) return;
        if (game.flightActive) return;   // 飞行中禁止跳跃
        game.verticalSpeed = 400;
      }
      function duck(active) {
        if (!game?.running) return;
        if (game.flightActive) return;   // 飞行中禁止下蹲
        // 禁止空中下蹲：跳跃/滞空时（脚未着地）不允许进入下蹲
        if (active && (game.playerY > 0 || game.verticalSpeed > 0)) return;
        game.duckUntil = active ? Infinity : game.elapsed;
      }
      function activateFlight() {
        if (!game?.running) return;
        if (difficulty === "hard") { showToast("困难模式已禁用飞行器。"); return; }
        const level = save.items.flight;
        if (!level) { showToast("先去道具商城解锁飞行器。"); return; }
        if (game.elapsed < game.flightCooldownUntil || game.flightActive) { showToast(`飞行器冷却中：${Math.ceil(game.flightCooldownUntil - game.elapsed)} 秒`); return; }
        game.flightStoredSpeed = game.speed;
        game.speed = MAX_SPEED;
        game.flightRemaining = 500 + .5 * (level - 1);
        game.flightActive = true;
        game.flightCooldownUntil = game.elapsed + cooldown(level);
        showToast(`飞行器启动：100 m/s，飞行距离 ${game.flightRemaining.toFixed(1)} m。`);
      }
      function activateDouble() {
        if (!game?.running) return;
        const level = save.items.double;
        if (!level) { showToast("先去道具商城解锁双倍金币。"); return; }
        if (game.elapsed < game.doubleCooldownUntil) { showToast(`双倍金币冷却中：${Math.ceil(game.doubleCooldownUntil - game.elapsed)} 秒`); return; }
        const duration = 5 + .5 * (level - 1);
        game.doubleUntil = game.elapsed + duration;
        game.doubleCooldownUntil = game.elapsed + cooldown(level);
        showToast(`双倍金币已启动，持续 ${duration.toFixed(1)} 秒。`);
      }

      function spawnObstacle(initial = false) {
        const roll = Math.random();
        const type = roll < .42 ? "cactus" : roll < .73 ? "overhead" : "fence";
        const obstacle = { type, x: initial ? 540 : canvas.width + 20, w: type === "cactus" ? 40 + Math.random() * 20 : 54, h: type === "cactus" ? 48 + Math.random() * 24 : type === "overhead" ? 40 : 60 };
        game.obstacles.push(obstacle);
        // 困难模式：障碍物生成更快、间隔更小
        game.nextObstacle = difficulty === "hard" ? 480 + Math.random() * 120 : 900 + Math.random() * 150;
      }
      function spawnCoins() {
        const count = 3 + Math.floor(Math.random() * 3);
        const high = Math.random() < .5;
        for (let i = 0; i < count; i++) game.coins.push({ x: canvas.width + 20 + i * 36, y: high ? 235 : 335, collected: false, pulse: Math.random() * 6 });
        game.nextCoin = canvas.width + 330 + Math.random() * 310;
      }
      function collectCoin() {
        const multiplier = game.elapsed < game.doubleUntil ? 2 : 1;
        game.runCoins += multiplier;
        save.coins += multiplier;
        for (let i = 0; i < 7; i++) game.particles.push({ x: 150 + Math.random() * 18, y: 345 - Math.random() * 38, vx: (Math.random() - .5) * 100, vy: -Math.random() * 120, life: .45, color: "#d7f36a" });
        // 仅更新内存，不在此处写 localStorage（金币高频，写盘推迟到结束/切页/切后台）
      }
      function hitObstacle(obstacle) {
        if (game.flightActive) return false;
        if (game.elapsed < game.landInvincibleUntil) return false;   // 落地无敌时间
        const nearPlayer = obstacle.x < 160 && obstacle.x + obstacle.w > 130;
        if (!nearPlayer) return false;
        const jumping = game.playerY > obstacle.h + 6;
        const crouching = game.elapsed < game.duckUntil;
        if (obstacle.type === "cactus") return !jumping;
        if (obstacle.type === "overhead") return !crouching;
        return !(jumping || crouching);
      }
      function finishRun() {
        game.running = false;
        const score = Math.floor(game.distance);
        const previousBest = Math.floor(save.bests[playerName] || 0);
        save.bests[playerName] = Math.max(previousBest, score);
        persist();
        submitScore(score);
        document.getElementById("result-score").textContent = `${score} m  ·  ${game.runCoins} 金币`;
        document.getElementById("result-best").textContent = `历史最高：${Math.floor(save.bests[playerName])} m${score > previousBest ? "  ·  新纪录！" : ""}`;
        document.getElementById("game-message").classList.add("show");
      }

      // 提交成绩到全服排行榜（云端）；每人只保留一条最高成绩，由数据库层保证取 max。失败静默，不影响游戏
      async function submitScore(score) {
        if (!cloud || score <= 0) return;
        const name = (playerName || "跑者").trim() || "跑者";
        try {
          await cloud.database.rpc("submit_leaderboard_score", {
            p_name: name,
            p_score: score,
            p_difficulty: difficulty === "hard" ? "hard" : "normal"
          });
        } catch (err) {
          // 云端不可用或网络失败时静默，本地成绩已保存
        }
      }
      function updateHud() {
        if (!game) return;
        document.getElementById("hud-score").innerHTML = `${Math.floor(game.distance)} <span>m</span>`;
        document.getElementById("hud-speed").innerHTML = `${Math.floor(game.speed)} <span>m/s</span>`;
        document.getElementById("hud-coins").textContent = game.runCoins;
        document.getElementById("hud-wallet").textContent = save.coins;
      }

      function frame(now) {
        if (!game?.running) return;
        const dt = Math.min((now - lastFrame) / 1000, .04);
        lastFrame = now;
        updateGame(dt);
        drawGame();
        updateHud();
        if (game.running) animationFrame = requestAnimationFrame(frame);
      }
      function updateGame(dt) {
        game.elapsed += dt;
        const flying = game.flightActive;
        if (flying) game.speed = MAX_SPEED;
        else game.speed = Math.min(game.maxSpeed, game.speed + dt * 2.6);
        const travel = game.speed * dt;
        game.distance += travel;
        const scroll = travel * PIXELS_PER_METER;
        game.obstacles.forEach(obstacle => obstacle.x -= scroll);
        game.coins.forEach(coin => coin.x -= scroll);
        if (game.obstacles.length && game.obstacles[0].x + game.obstacles[0].w < -20) game.obstacles.shift();
        if (game.coins.length && game.coins[0].x < -20) game.coins.shift();
        game.nextObstacle -= scroll;
        game.nextCoin -= scroll;
        if (game.nextObstacle <= 0) spawnObstacle();
        if (game.nextCoin <= 0) spawnCoins();

        if (game.playerY > 0 || game.verticalSpeed > 0) {
          game.playerY += game.verticalSpeed * dt;
          game.verticalSpeed -= 660 * dt;
          if (game.playerY <= 0) { game.playerY = 0; game.verticalSpeed = 0; }
        }
        for (const coin of game.coins) {
          if (!coin.collected && coin.x < 172 && coin.x > 112 && (game.playerY > 8 || game.flightActive || game.elapsed < game.duckUntil || coin.y > 280)) {
            coin.collected = true;
            collectCoin();
          }
        }
        for (const obstacle of game.obstacles) {
          if (hitObstacle(obstacle)) { finishRun(); break; }
        }
        for (const particle of game.particles) {
          particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 220 * dt; particle.life -= dt;
        }
        game.particles = game.particles.filter(particle => particle.life > 0);

        if (flying) {
          // 平滑升空：向 FLIGHT_ALTITUDE 抬升
          if (game.flightAltitude < FLIGHT_ALTITUDE) {
            game.flightAltitude = Math.min(FLIGHT_ALTITUDE, game.flightAltitude + FLIGHT_LIFT_SPEED * dt);
          }
          game.flightRemaining -= travel;
          if (game.flightRemaining <= 0) {
            game.flightRemaining = 0;
            game.flightActive = false;
            game.speed = game.flightStoredSpeed;
            // 落地安全：清除紧邻前方的第一个障碍物，并给一段落地无敌时间
            const near = game.obstacles.filter(obstacle => obstacle.x < 220 && obstacle.x + obstacle.w > 110);
            if (near.length) game.obstacles.splice(game.obstacles.indexOf(near[0]), 1);
            game.landInvincibleUntil = game.elapsed + FLIGHT_LAND_INVINCIBLE;
            showToast("安全落地，已恢复起飞前速度。");
          }
        } else if (game.flightAltitude > 0) {
          // 非飞行时若有残留高度，平滑降回地面
          game.flightAltitude = Math.max(0, game.flightAltitude - FLIGHT_LIFT_SPEED * dt);
        }
      }

      function drawGame() {
        const w = canvas.width, h = canvas.height, ground = 370;
        context.clearRect(0, 0, w, h);
        const sky = context.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#b6dfcf"); sky.addColorStop(1, "#e8e1c8");
        context.fillStyle = sky; context.fillRect(0, 0, w, h);
        context.fillStyle = "#ff7862"; context.beginPath(); context.arc(780, 95, 48, 0, Math.PI * 2); context.fill();
        context.fillStyle = "rgba(255,255,255,.62)";
        for (const cloud of [[125,87,1],[440,128,.72],[665,192,.55]]) {
          const [x,y,s] = cloud; context.beginPath(); context.ellipse(x,y,35*s,9*s,0,0,Math.PI*2); context.ellipse(x+25*s,y-6*s,22*s,11*s,0,0,Math.PI*2); context.ellipse(x-19*s,y-3*s,19*s,8*s,0,0,Math.PI*2); context.fill();
        }
        context.fillStyle = "#87b6a4"; context.beginPath(); context.moveTo(0,280); context.lineTo(120,212); context.lineTo(260,281); context.lineTo(415,204); context.lineTo(590,280); context.lineTo(755,218); context.lineTo(960,292); context.lineTo(960,ground); context.lineTo(0,ground); context.fill();
        context.fillStyle = "#456d5b"; context.fillRect(0, ground, w, h-ground);
        context.fillStyle = "#d7f36a"; context.fillRect(0, ground, w, 3);
        context.fillStyle = "rgba(215,243,106,.28)";
        const groundShift = (game.distance * PIXELS_PER_METER) % 70;
        for (let x = -groundShift; x < w; x += 70) context.fillRect(x, ground+22, 24, 2);
        const flying = game.flightActive;
        const ducking = game.elapsed < game.duckUntil;
        const altitude = flying ? game.flightAltitude : 0;
        drawDinosaur(145, ground - game.playerY - altitude, ducking, flying);
        for (const obstacle of game.obstacles) drawObstacle(obstacle, ground);
        for (const coin of game.coins) if (!coin.collected) drawCoin(coin);
        for (const particle of game.particles) { context.globalAlpha = Math.max(0, particle.life / .45); context.fillStyle = particle.color; context.fillRect(particle.x, particle.y, 4, 4); }
        context.globalAlpha = 1;
        if (flying) {
          context.fillStyle = "rgba(215,243,106,.92)"; context.font = "500 13px 'DM Mono', monospace"; context.fillText(`FLIGHT MODE  ·  ${Math.max(0, game.flightRemaining).toFixed(0)} m`, 22, 30);
          // 飞行高度参考线（跟随恐龙当前升空高度）
          const flightY = ground - game.flightAltitude;
          context.strokeStyle = "rgba(215,243,106,.42)"; context.setLineDash([6, 8]); context.beginPath(); context.moveTo(0, flightY); context.lineTo(w, flightY); context.stroke(); context.setLineDash([]);
        }
        if (game.elapsed < game.doubleUntil) {
          context.fillStyle = "#ff7862"; context.font = "500 13px 'DM Mono', monospace"; context.fillText(`COINS ×2  ·  ${(game.doubleUntil-game.elapsed).toFixed(1)}s`, 22, flying ? 51 : 30);
        }
      }

      function drawDinosaur(x, feet, ducking, flying) {
        context.save();
        context.lineJoin = "round";
        context.lineCap = "round";
        context.lineWidth = 3;
        const stride = game?.running ? Math.sin(game.elapsed * 16) * 5 : 0;
        if (flying) {
          // 飞行姿态：翅膀扇动 + 尾焰，替换原来的"光晕盾"
          const wingFlap = Math.sin(game.elapsed * 14);
          const wingAngle = wingFlap * 0.9;
          context.save();
          context.translate(x, feet);
          // 尾焰（向后喷出的火焰粒子流）
          for (let i = 0; i < 5; i++) {
            const fx2 = -14 - i * 9;
            const fy = -18 + Math.sin(game.elapsed * 20 + i * 1.3) * (3 + i);
            const len = 10 + i * 4;
            context.globalAlpha = 1 - i * 0.16;
            context.fillStyle = i < 2 ? "#ff7862" : "#d7f36a";
            context.beginPath(); context.ellipse(fx2 - len / 2, fy, len, 4 - i * 0.5, 0, 0, Math.PI * 2); context.fill();
          }
          context.globalAlpha = 1;
          context.restore();
        }
        // 身体主色：顶部亮、底部暗的纵向渐变，增强体积感
        const bodyGrad = context.createLinearGradient(0, feet - 92, 0, feet);
        bodyGrad.addColorStop(0, "#3f7a5d");
        bodyGrad.addColorStop(.55, "#315e49");
        bodyGrad.addColorStop(1, "#264834");
        context.fillStyle = bodyGrad;
        context.strokeStyle = "#18251e";
        if (ducking) {
          context.beginPath();
          context.moveTo(x-24, feet-27); context.quadraticCurveTo(x-42, feet-39, x-53, feet-34);
          context.lineTo(x-40, feet-22); context.lineTo(x-52, feet-17); context.lineTo(x-25, feet-12); context.closePath();
          context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x-29, feet-35, 62, 27, 11); context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x+11, feet-52, 39, 29, 11); context.fill(); context.stroke();
          context.fillStyle = "#a9ddd1"; context.beginPath(); context.roundRect(x-4, feet-23, 28, 12, 6); context.fill();
          context.fillStyle = "#d7f36a"; context.fillRect(x-15, feet-34, 5, 5); context.fillRect(x-4, feet-33, 5, 5);
          context.fillStyle = "#f0eddf"; context.beginPath(); context.arc(x+37, feet-43, 5, 0, Math.PI*2); context.fill();
          context.fillStyle = "#18251e"; context.beginPath(); context.arc(x+39, feet-43, 2.5, 0, Math.PI*2); context.fill();
          context.fillStyle = "#253b30"; context.fillRect(x-18, feet-10, 14, 8); context.fillRect(x+12, feet-10, 14, 8);
        } else {
          context.beginPath();
          context.moveTo(x-19, feet-49); context.quadraticCurveTo(x-38, feet-64, x-53, feet-54);
          context.lineTo(x-39, feet-42); context.quadraticCurveTo(x-47, feet-34, x-39, feet-29);
          context.lineTo(x-15, feet-36); context.closePath(); context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x-25, feet-65, 53, 51, 16); context.fill(); context.stroke();
          // 身体顶部高光（体积感）
          context.fillStyle = "rgba(215,243,106,.18)";
          context.beginPath(); context.roundRect(x-20, feet-63, 40, 9, 5); context.fill();
          context.beginPath();
          context.moveTo(x-18, feet-62); context.lineTo(x-9, feet-78); context.lineTo(x, feet-65);
          context.lineTo(x+10, feet-82); context.lineTo(x+18, feet-64); context.closePath();
          context.fillStyle = "#d7f36a"; context.fill(); context.stroke();
          context.fillStyle = "#a9ddd1"; context.beginPath(); context.roundRect(x-3, feet-47, 24, 29, 11); context.fill();
          context.fillStyle = "#315e49"; context.beginPath(); context.roundRect(x+5, feet-48, 21, 8, 4); context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x+8, feet-92, 40, 35, 13); context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x+34, feet-78, 25, 18, 8); context.fill(); context.stroke();
          context.fillStyle = "#d7f36a"; context.fillRect(x+14, feet-88, 5, 7); context.fillRect(x+25, feet-87, 5, 7);
          context.fillStyle = "#f0eddf"; context.beginPath(); context.arc(x+42, feet-82, 6, 0, Math.PI*2); context.fill();
          context.fillStyle = "#18251e"; context.beginPath(); context.arc(x+44, feet-82, 3, 0, Math.PI*2); context.fill();
          context.fillStyle = "#ff7862"; context.beginPath(); context.arc(x+55, feet-69, 2.5, 0, Math.PI*2); context.fill();
          context.fillStyle = "#253b30"; context.beginPath(); context.roundRect(x-14+stride, feet-20, 13, 19, 5); context.fill(); context.stroke();
          context.beginPath(); context.roundRect(x+6-stride, feet-20, 13, 19, 5); context.fill(); context.stroke();
          context.fillStyle = "#f0eddf"; context.fillRect(x-14+stride, feet-4, 13, 3); context.fillRect(x+6-stride, feet-4, 13, 3);
        }
        // 飞行翅膀：升空后恐龙展开双翼，随 flightAltitude 展开、随 wingFlap 扇动
        if (flying && !ducking) {
          const wingFlap = Math.sin(game.elapsed * 14);
          const wingAngle = wingFlap * 0.85;
          const wingScale = Math.min(1, game.flightAltitude / 60);   // 升空过程中翅膀逐渐展开
          context.save();
          context.translate(x - 4, feet - 55);
          // 远侧翅膀（身体后方，颜色更深）
          context.fillStyle = "#2a4a3a";
          context.beginPath();
          context.moveTo(0, 0);
          context.quadraticCurveTo(-22 * wingScale, -16 - wingAngle * 18, -46 * wingScale, -6 - wingAngle * 26);
          context.quadraticCurveTo(-24 * wingScale, 2 + wingAngle * 8, 0, 6);
          context.closePath(); context.fill();
          // 近侧翅膀（身体前方，颜色亮）
          context.fillStyle = "#3f7a5d";
          context.beginPath();
          context.moveTo(0, 0);
          context.quadraticCurveTo(-20 * wingScale, -14 + wingAngle * 16, -44 * wingScale, -4 + wingAngle * 24);
          context.quadraticCurveTo(-22 * wingScale, 4 - wingAngle * 8, 0, 6);
          context.closePath(); context.fill();
          context.strokeStyle = "#18251e"; context.lineWidth = 2; context.stroke();
          context.restore();
        }
        context.restore();
      }
      function drawObstacle(obstacle, ground) {
        context.save(); context.translate(Math.round(obstacle.x), 0);
        if (obstacle.type === "cactus") {
          context.fillStyle = "#287b61"; context.fillRect(12, ground-obstacle.h, 18, obstacle.h); context.fillRect(0, ground-obstacle.h+17, 15, 9); context.fillRect(0, ground-obstacle.h+8, 8, 18); context.fillRect(27, ground-obstacle.h+27, 16, 8); context.fillRect(36, ground-obstacle.h+19, 8, 18);
          context.fillStyle = "#a9ddd1"; context.fillRect(17, ground-obstacle.h+8, 2, 8); context.fillRect(24, ground-obstacle.h+22, 2, 8);
        } else if (obstacle.type === "overhead") {
          // 高栏杆（只能下蹲）：上半部分为实心挡板，挡板下端稍高于下蹲头顶，只能下蹲钻过；两侧立柱落地支撑
          const boardBottom = ground - 56;   // 挡板下端（地面以上 56px，稍高于下蹲头 52px）
          const boardTop = ground - 108;     // 挡板上端（足够高，跳不过去）
          const postW = 9;
          context.fillStyle = "#bc604e";
          // 实心挡板（上半部分）
          context.fillRect(0, boardTop, obstacle.w, boardBottom - boardTop);
          // 挡板底边加一条深色封边，强化"只能下蹲"的视觉
          context.fillStyle = "#8f4a3c";
          context.fillRect(0, boardBottom - 3, obstacle.w, 3);
          // 两侧立柱落地支撑挡板
          context.fillStyle = "#bc604e";
          context.fillRect(4, boardTop, postW, ground - boardTop);
          context.fillRect(obstacle.w - 4 - postW, boardTop, postW, ground - boardTop);
          // 地面底座
          context.fillStyle = "#8f4a3c";
          context.fillRect(2, ground - 5, obstacle.w - 4, 5);
          // 挡板上的警示斜纹装饰
          context.fillStyle = "#f0eddf";
          context.fillRect(14, boardTop + 10, 5, 14);
          context.fillRect(30, boardTop + 10, 5, 14);
        } else {
          // 矮栅栏（可跳可蹲）：顶部横杆 + 两侧立柱落地。横杆高于下蹲头顶（可钻过）、低于站立头（会撞）、可跳跃越过
          const top = ground - 66, barH = 8, postW = 7;
          context.fillStyle = "#c77948";
          context.fillRect(0, top, obstacle.w, barH);
          context.fillRect(4, top, postW, 66);
          context.fillRect(obstacle.w - 4 - postW, top, postW, 66);
          context.fillStyle = "#f0eddf";
          context.fillRect(14, top + 2, 4, 4);
          context.fillRect(28, top + 2, 4, 4);
        }
        context.restore();
      }
      function drawCoin(coin) {
        const bob = Math.sin(game.elapsed * 5 + coin.pulse) * 4;
        context.fillStyle = "#e1a83e"; context.beginPath(); context.arc(coin.x, coin.y + bob, 10, 0, Math.PI * 2); context.fill();
        context.strokeStyle = "#fff0aa"; context.lineWidth = 2; context.beginPath(); context.arc(coin.x, coin.y + bob, 6, 0, Math.PI * 2); context.stroke();
      }

      document.getElementById("start-button").addEventListener("click", beginRun);
      document.getElementById("classic-button").addEventListener("click", () => { currentName(); showView("runner-hub-view"); });
      document.getElementById("challenge-button").addEventListener("click", () => { currentName(); showView("challenge-view"); });
      // 难度选择
      document.getElementById("diff-normal").addEventListener("click", () => setDifficulty("normal"));
      document.getElementById("diff-hard").addEventListener("click", () => setDifficulty("hard"));
      function setDifficulty(mode) {
        difficulty = mode;
        const normalBtn = document.getElementById("diff-normal");
        const hardBtn = document.getElementById("diff-hard");
        normalBtn.classList.toggle("active", mode === "normal");
        normalBtn.classList.remove("hard-active");
        hardBtn.classList.toggle("active", mode === "hard");
        hardBtn.classList.toggle("hard-active", mode === "hard");
      }
      document.getElementById("continue-button").addEventListener("click", beginRun);
      document.getElementById("leaderboard-button").addEventListener("click", () => { currentName(); showView("leaderboard-view"); });
      // 清空本地排行榜纪录（仅清 bests，保留金币与道具）
      const clearBoardBtn = document.getElementById("clear-board");
      if (clearBoardBtn) {
        clearBoardBtn.addEventListener("click", () => {
          save.bests = {};
          persist();
          renderLeaderboard();
          showToast("本地排行榜纪录已清空。");
        });
      }
      document.getElementById("shop-button").addEventListener("click", () => { currentName(); showView("shop-view"); });
      document.querySelectorAll("[data-home]").forEach(button => button.addEventListener("click", () => showView("home-view")));
      document.querySelectorAll("[data-runner-hub]").forEach(button => button.addEventListener("click", () => showView("runner-hub-view")));
      document.getElementById("result-home-button").addEventListener("click", () => showView("home-view"));
      nameInput.addEventListener("change", () => { currentName(); updateHomeStats(); });
      document.getElementById("touch-jump").addEventListener("pointerdown", event => { event.preventDefault(); jump(); });
      document.getElementById("touch-duck").addEventListener("pointerdown", event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); duck(true); });
      document.getElementById("touch-duck").addEventListener("pointerup", () => duck(false));
      document.getElementById("touch-duck").addEventListener("pointercancel", () => duck(false));
      document.getElementById("touch-flight").addEventListener("pointerdown", activateFlight);
      document.getElementById("touch-double").addEventListener("pointerdown", activateDouble);
      // 触屏按键禁用长按选择/右键菜单/拖拽，避免长按失效
      document.querySelectorAll(".touch-controls button").forEach(button => {
        button.addEventListener("contextmenu", event => event.preventDefault());
        button.addEventListener("selectstart", event => event.preventDefault());
        button.addEventListener("dragstart", event => event.preventDefault());
      });
      window.addEventListener("keydown", event => {
        if (battle) return; // 战斗模式进行中，交由战斗逻辑处理
        if (event.code === "Space" || event.code === "ArrowUp") { event.preventDefault(); jump(); }
        if (event.code === "ArrowDown") { event.preventDefault(); duck(true); }
        if (event.code === "KeyF") activateFlight();
        if (event.code === "KeyG") activateDouble();
      });
      window.addEventListener("keyup", event => { if (!battle && event.code === "ArrowDown") duck(false); });
      window.addEventListener("blur", () => duck(false));

      // —— 页面可见性：切后台/失焦时暂停战斗，恢复时重置时间戳避免追帧 ——
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          // 切后台：若跑酷进行中，把累计金币立即落盘（避免中途丢失），副本由结束/切页逻辑负责
          if (game?.running) persist();
          return;
        }
        // 页面重新可见：重置跑酷与副本的 lastFrame，令恢复后的第一帧 dt 从 0 开始
        if (game?.running) { lastFrame = performance.now(); }
        if (battle && battle.stage !== "victory" && battle.stage !== "defeat") { battleLastFrame = performance.now(); }
      });

      updateHomeStats();
      drawTitleScene();
      function drawTitleScene() {
        context.fillStyle = "#b6dfcf"; context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "#ff7862"; context.beginPath(); context.arc(780, 95, 48, 0, Math.PI * 2); context.fill();
        context.fillStyle = "#87b6a4"; context.beginPath(); context.moveTo(0,280); context.lineTo(150,205); context.lineTo(330,285); context.lineTo(530,210); context.lineTo(760,285); context.lineTo(960,220); context.lineTo(960,370); context.lineTo(0,370); context.fill();
        context.fillStyle = "#456d5b"; context.fillRect(0,370,960,70); context.fillStyle = "#d7f36a"; context.fillRect(0,370,960,3);
        drawDinosaur(145, 370, false, false);
        context.fillStyle = "#287b61"; context.fillRect(675,318,20,52); context.fillRect(663,334,15,8); context.fillRect(663,324,8,20); context.fillRect(695,342,16,8); context.fillRect(703,334,8,18);
      }

      // ===================== 挑战模式 / 副本对战 =====================
      // —— 音效系统（Web Audio 合成，无外部资源）——
