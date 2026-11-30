function battleMove(dir) { if (battle && battle.stage !== "victory" && battle.stage !== "defeat") battle.player.moveDir = dir; }
      const chapterBackBtn = document.getElementById("chapter-back");
      if (chapterBackBtn) chapterBackBtn.addEventListener("click", () => { if (typeof renderChapterList === "function") renderChapterList(); });
      document.getElementById("battle-quit").addEventListener("click", () => { cancelAnimationFrame(battleAnimation); battle = null; showView("home-view"); });
      document.getElementById("battle-retry").addEventListener("click", () => { const id = battle?.scenarioId; battle = null; if (id) startScenario(id); });
      document.getElementById("battle-home").addEventListener("click", () => { cancelAnimationFrame(battleAnimation); battle = null; showView("home-view"); });
      document.getElementById("touch-left").addEventListener("pointerdown", e => { e.preventDefault(); battleMove(-1); });
      document.getElementById("touch-left").addEventListener("pointerup", () => battleMove(0));
      document.getElementById("touch-left").addEventListener("pointercancel", () => battleMove(0));
      document.getElementById("touch-right").addEventListener("pointerdown", e => { e.preventDefault(); battleMove(1); });
      document.getElementById("touch-right").addEventListener("pointerup", () => battleMove(0));
      document.getElementById("touch-right").addEventListener("pointercancel", () => battleMove(0));
      document.getElementById("touch-attack").addEventListener("pointerdown", e => { e.preventDefault(); battleAttack(); });
      document.getElementById("touch-jump-battle").addEventListener("pointerdown", e => { e.preventDefault(); battleJump(); });
      // 键盘：移动 + 挥刀 + 跳跃
      window.addEventListener("keydown", event => {
        if (!battle || battle.stage === "victory" || battle.stage === "defeat") return;
        if (event.code === "ArrowLeft" || event.code === "KeyA") { battle.player.moveDir = -1; battle.player.facing = -1; }
        if (event.code === "ArrowRight" || event.code === "KeyD") { battle.player.moveDir = 1; battle.player.facing = 1; }
        if (event.code === "KeyJ" || event.code === "Space") { event.preventDefault(); battleAttack(); }
        if (event.code === "KeyW" || event.code === "ArrowUp" || event.code === "KeyK") { event.preventDefault(); battleJump(); }
        if (event.code === "KeyQ") { event.preventDefault(); castSkill(0); }
        if (event.code === "KeyE") { event.preventDefault(); castSkill(1); }
      });
      window.addEventListener("keyup", event => {
        if (!battle) return;
        if (event.code === "ArrowLeft" || event.code === "KeyA" || event.code === "ArrowRight" || event.code === "KeyD") battle.player.moveDir = 0;
      });

      document.getElementById("battle-canvas").addEventListener("pointerdown", () => { if (battle && battle.stage !== "victory" && battle.stage !== "defeat") battleAttack(); });
