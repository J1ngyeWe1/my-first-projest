      const chapterBackBtn = document.getElementById("chapter-back");
      if (chapterBackBtn) chapterBackBtn.addEventListener("click", () => { if (typeof renderChapterList === "function") renderChapterList(); });

      // —— 方向状态：左右键独立跟踪，组合得出 moveDir（同时按/松开任一时不误清零）——
      const battleDir = { left: false, right: false };
      function battleApplyDir() {
        const p = battle?.player;
        if (!p) return;
        const dir = (battleDir.right ? 1 : 0) - (battleDir.left ? 1 : 0);
        p.moveDir = dir;
        if (dir !== 0) p.facing = dir;
      }

      document.getElementById("battle-quit").addEventListener("click", () => { cancelAnimationFrame(battleAnimation); battle = null; showView("home-view"); });
      document.getElementById("battle-retry").addEventListener("click", () => { const id = battle?.scenarioId; battle = null; if (id) startScenario(id); });
      document.getElementById("battle-home").addEventListener("click", () => { cancelAnimationFrame(battleAnimation); battle = null; showView("home-view"); });

      // 触屏方向键：setPointerCapture + pointerleave 兜底，防止手指滑出后残留移动状态
      function bindBattleDirTouch(id, dirKey) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("pointerdown", e => {
          e.preventDefault();
          try { el.setPointerCapture(e.pointerId); } catch { /* 忽略不支持的环境 */ }
          battleDir[dirKey] = true;
          battleApplyDir();
        });
        const release = () => { battleDir[dirKey] = false; battleApplyDir(); };
        el.addEventListener("pointerup", release);
        el.addEventListener("pointercancel", release);
        el.addEventListener("pointerleave", release);
        el.addEventListener("lostpointercapture", release);
      }
      bindBattleDirTouch("touch-left", "left");
      bindBattleDirTouch("touch-right", "right");

      document.getElementById("touch-attack").addEventListener("pointerdown", e => { e.preventDefault(); battleAttack(); });
      document.getElementById("touch-jump-battle").addEventListener("pointerdown", e => { e.preventDefault(); battleJump(); });
      // 键盘：移动 + 挥刀 + 跳跃（左右键独立状态，keyup 只清除对应方向）
      window.addEventListener("keydown", event => {
        if (!battle || battle.stage === "victory" || battle.stage === "defeat") return;
        if (event.code === "ArrowLeft" || event.code === "KeyA") { battleDir.left = true; battleApplyDir(); }
        if (event.code === "ArrowRight" || event.code === "KeyD") { battleDir.right = true; battleApplyDir(); }
        if (event.code === "KeyJ" || event.code === "Space") { event.preventDefault(); battleAttack(); }
        if (event.code === "KeyW" || event.code === "ArrowUp" || event.code === "KeyK") { event.preventDefault(); battleJump(); }
        if (event.code === "KeyQ") { event.preventDefault(); castSkill(0); }
        if (event.code === "KeyE") { event.preventDefault(); castSkill(1); }
      });
      window.addEventListener("keyup", event => {
        if (!battle) return;
        if (event.code === "ArrowLeft" || event.code === "KeyA") { battleDir.left = false; battleApplyDir(); }
        if (event.code === "ArrowRight" || event.code === "KeyD") { battleDir.right = false; battleApplyDir(); }
      });

      document.getElementById("battle-canvas").addEventListener("pointerdown", () => { if (battle && battle.stage !== "victory" && battle.stage !== "defeat") battleAttack(); });
