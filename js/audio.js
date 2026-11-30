let audioCtx = null;
      let soundOn = true;
      function ensureAudio() {
        if (!audioCtx) {
          try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioCtx = null; }
        }
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
        return audioCtx;
      }
      // 播放一个基础合成音：type=波形，freq0→freq1 滑频，dur 时长，vol 音量，delay 起始延迟
      function playTone(type, freq0, freq1, dur, vol, delay = 0) {
        if (!soundOn) return;
        const ctx = ensureAudio();
        if (!ctx) return;
        const t0 = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq0, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.02);
      }
      // 噪声（受击/挥刀的气声）
      function playNoise(dur, vol, delay = 0) {
        if (!soundOn) return;
        const ctx = ensureAudio();
        if (!ctx) return;
        const t0 = ctx.currentTime + delay;
        const bufferSize = Math.floor(ctx.sampleRate * dur);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass"; filter.frequency.value = 1200;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(t0);
      }
      const SFX = {
        slash: () => { playNoise(0.12, 0.25); playTone("sawtooth", 900, 220, 0.1, 0.12); },
        hit: () => { playTone("square", 180, 90, 0.08, 0.2); },
        crit: () => { playTone("square", 400, 800, 0.12, 0.25); playNoise(0.1, 0.3, 0.02); },
        hurt: () => { playTone("sawtooth", 200, 70, 0.15, 0.25); },
        levelup: () => { playTone("triangle", 523, 523, 0.1, 0.2); playTone("triangle", 659, 659, 0.1, 0.2, 0.09); playTone("triangle", 784, 784, 0.16, 0.2, 0.18); },
        bossIn: () => { playTone("sawtooth", 110, 55, 0.5, 0.3); playNoise(0.3, 0.2, 0.1); },
        victory: () => { [523, 659, 784, 1047].forEach((f, i) => playTone("triangle", f, f, 0.18, 0.22, i * 0.13)); },
        defeat: () => { [392, 330, 262, 196].forEach((f, i) => playTone("triangle", f, f * 0.95, 0.22, 0.2, i * 0.15)); },
        jump: () => playTone("sine", 300, 500, 0.1, 0.12)
      };
      document.getElementById("sound-toggle").addEventListener("click", () => {
        soundOn = !soundOn;
        document.getElementById("sound-toggle").textContent = soundOn ? "♪ 音效开" : "♪ 音效关";
        if (soundOn) ensureAudio();
      });
