/**
 * Stanya Launch Cover Page Configuration
 * ------------------------------------------------------------------
 * Set `redirectUrl` to the live Stanya website URL on your server
 * (for example: "https://stanya.example.com").
 * You can also override it via query string: ?redirect=https://...
 */
const STANYA_CONFIG = {
  redirectUrl: "https://revoice-diagnostics.vercel.app/",
  countdownSeconds: 10,
  postZeroDelayMs: 2500
};

const STATUS_MESSAGES = {
  10: "Initiating official Stanya launch sequence...",
  9: "Preparing breastfeeding & early-care lessons...",
  8: "Connecting Paediatrics medical guidance...",
  7: "Activating vaccination check-in schedules...",
  6: "Enabling Hindi & English language support...",
  5: "Readying 24×7 doctor support channel...",
  4: "Verifying mother & newborn care portal...",
  3: "Finalizing server connection...",
  2: "Almost ready to unveil...",
  1: "Launching now...",
  0: "Stanya is live! Redirecting to the portal..."
};

// Web Audio synthesizer for gentle ceremonial countdown ticks and launch chord
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTick(secondsLeft) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const freq = secondsLeft <= 3 ? 660 + (3 - secondsLeft) * 60 : 520;
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.15, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  }
}

// Browser speech synthesis tuned to prefer a clear female English voice
class VoiceEngine {
  constructor() {
    this.enabled = true;
    this.supported =
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined";
    this.selectedVoice = null;
    this.isExplicitFemale = false;

    if (this.supported) {
      this.loadVoice();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", () => this.loadVoice());
      } else {
        window.speechSynthesis.onvoiceschanged = () => this.loadVoice();
      }
    }
  }

  loadVoice() {
    if (!this.supported) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;

    const femaleKeywords = [
      "veena", "lekha", "neerja", "heera", "samantha", "victoria",
      "karen", "moira", "tessa", "fiona", "serena", "kate", "ava",
      "allison", "susan", "zira", "hazel", "jenny", "aria", "sonia",
      "libby", "google uk english female", "google us english", "female", "woman"
    ];
    const maleKeywords = [
      "daniel", "alex", "rishi", "oliver", "arthur", "thomas",
      "david", "mark", "george", "ryan", "fred", "male"
    ];

    const isEnglish = (v) => /^en\b/i.test(v.lang || "");
    const hasKeyword = (v, list) => {
      const name = (v.name || "").toLowerCase();
      return list.some((kw) => name.includes(kw));
    };

    const englishFemale = voices.find(
      (v) => isEnglish(v) && hasKeyword(v, femaleKeywords) && !hasKeyword(v, maleKeywords)
    );
    const anyFemale = voices.find((v) => hasKeyword(v, femaleKeywords) && !hasKeyword(v, maleKeywords));
    const englishNeutral = voices.find((v) => isEnglish(v) && !hasKeyword(v, maleKeywords));
    const anyEnglish = voices.find(isEnglish);

    this.selectedVoice = englishFemale || anyFemale || englishNeutral || anyEnglish || voices[0];
    this.isExplicitFemale = Boolean(englishFemale || anyFemale);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled && this.supported) {
      window.speechSynthesis.cancel();
    }
  }

  speakCount(remaining) {
    if (!this.supported || !this.enabled) return;
    if (!this.selectedVoice) {
      this.loadVoice();
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(remaining === 0 ? "Zero" : String(remaining));
    if (this.selectedVoice) {
      utterance.voice = this.selectedVoice;
      utterance.lang = this.selectedVoice.lang || "en-IN";
    } else {
      utterance.lang = "en-IN";
    }
    utterance.rate = 1.0;
    utterance.pitch = this.isExplicitFemale ? 1.05 : 1.18;
    utterance.volume = 1.0;

    window.speechSynthesis.speak(utterance);
  }
}

// Celebratory particle confetti engine on HTML5 Canvas
class ConfettiCelebration {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.rafId = null;
    this.colors = ["#07b8b0", "#9ce4f9", "#f3887d", "#cc5496", "#fde047", "#ffffff"];
    this.onResize = () => this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  spawnBurst(originX, originY, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 10;
      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 7 + Math.random() * 7,
        h: 4 + Math.random() * 6,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        gravity: 0.18 + Math.random() * 0.08,
        drag: 0.985,
        alpha: 1
      });
    }
  }

  start() {
    if (!this.ctx) return;
    this.canvas.classList.remove("hidden");
    this.resize();
    window.addEventListener("resize", this.onResize);

    this.spawnBurst(this.width * 0.5, this.height * 0.45, 115);
    setTimeout(() => this.spawnBurst(this.width * 0.25, this.height * 0.4, 75), 240);
    setTimeout(() => this.spawnBurst(this.width * 0.75, this.height * 0.4, 75), 400);

    const render = () => {
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        if (p.y > this.height * 0.8) {
          p.alpha -= 0.025;
        }

        if (p.alpha <= 0 || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(p.alpha, 0);
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        this.ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(render);
      } else {
        this.stop();
      }
    };

    this.rafId = requestAnimationFrame(render);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener("resize", this.onResize);
    this.canvas.classList.add("hidden");
  }
}

function resolveTargetUrl() {
  const params = new URLSearchParams(window.location.search);
  const queryUrl = params.get("redirect") || params.get("url");
  const candidate = (queryUrl || STANYA_CONFIG.redirectUrl || "").trim();
  if (!candidate) return "";
  try {
    const parsed = new URL(candidate, window.location.href);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

document.addEventListener("DOMContentLoaded", () => {
  const sound = new SoundEngine();
  const voice = new VoiceEngine();
  const confetti = new ConfettiCelebration(document.getElementById("celebration-canvas"));

  const voiceToggle = document.getElementById("voice-toggle");
  const voiceOnIcon = document.getElementById("voice-icon-on");
  const voiceOffIcon = document.getElementById("voice-icon-off");

  const soundToggle = document.getElementById("sound-toggle");
  const soundOnIcon = document.getElementById("sound-icon-on");
  const soundOffIcon = document.getElementById("sound-icon-off");

  const prelaunchView = document.getElementById("prelaunch-view");
  const countdownView = document.getElementById("countdown-view");
  const launchBtn = document.getElementById("launch-btn");

  const ringProgress = document.getElementById("ring-progress");
  const countdownNumber = document.getElementById("countdown-number");
  const countdownUnit = document.getElementById("countdown-unit");
  const countdownStatus = document.getElementById("countdown-status");

  const celebrationModal = document.getElementById("celebration-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const websiteLinkBox = document.getElementById("website-link-box");
  const celebrationUrlLink = document.getElementById("celebration-url-link");
  const openWebsiteBtn = document.getElementById("open-website-btn");
  const autoOpenStatus = document.getElementById("auto-open-status");

  // Matches r="108" in SVG progress ring
  const RING_CIRCUMFERENCE = 2 * Math.PI * 108;
  ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);

  function bindIconToggle(button, onIcon, offIcon, onChange) {
    let active = true;
    button.addEventListener("click", () => {
      active = !active;
      button.setAttribute("aria-pressed", String(active));
      onIcon.classList.toggle("hidden", !active);
      offIcon.classList.toggle("hidden", active);
      onChange(active);
    });
  }

  bindIconToggle(voiceToggle, voiceOnIcon, voiceOffIcon, (enabled) => {
    voice.setEnabled(enabled);
  });

  bindIconToggle(soundToggle, soundOnIcon, soundOffIcon, (enabled) => {
    sound.enabled = enabled;
  });

  let timerId = null;
  let redirectIntervalId = null;
  let redirectTimeoutId = null;
  let hasLaunched = false;

  function updateCountdownDisplay(remaining) {
    countdownNumber.textContent = String(remaining);
    countdownNumber.classList.remove("tick");
    void countdownNumber.offsetWidth;
    countdownNumber.classList.add("tick");

    countdownUnit.textContent = remaining === 1 ? "second" : remaining === 0 ? "launched" : "seconds";
    countdownStatus.textContent = STATUS_MESSAGES[remaining] || "Launching Stanya...";

    const fractionCompleted = (STANYA_CONFIG.countdownSeconds - remaining) / STANYA_CONFIG.countdownSeconds;
    ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - fractionCompleted));
  }

  function showCelebrationPopup() {
    sound.playFanfare();
    confetti.start();

    const targetUrl = resolveTargetUrl();
    celebrationModal.classList.remove("hidden");

    if (targetUrl) {
      websiteLinkBox.classList.remove("hidden");
      celebrationUrlLink.href = targetUrl;
      celebrationUrlLink.textContent = targetUrl;

      openWebsiteBtn.href = targetUrl;
      openWebsiteBtn.classList.remove("hidden");

      let secondsLeft = Math.max(1, Math.ceil(STANYA_CONFIG.postZeroDelayMs / 1000));
      autoOpenStatus.textContent = `Opening website in ${secondsLeft}s...`;

      redirectIntervalId = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft > 0) {
          autoOpenStatus.textContent = `Opening website in ${secondsLeft}s...`;
        } else {
          clearInterval(redirectIntervalId);
          redirectIntervalId = null;
          autoOpenStatus.textContent = "Opening Stanya website...";
        }
      }, 1000);

      redirectTimeoutId = setTimeout(() => {
        window.location.href = targetUrl;
      }, STANYA_CONFIG.postZeroDelayMs);
    } else {
      autoOpenStatus.textContent = "Set STANYA_CONFIG.redirectUrl in script.js to auto-open the website.";
    }
  }

  modalCloseBtn.addEventListener("click", () => {
    if (redirectIntervalId) {
      clearInterval(redirectIntervalId);
      redirectIntervalId = null;
    }
    if (redirectTimeoutId) {
      clearTimeout(redirectTimeoutId);
      redirectTimeoutId = null;
      autoOpenStatus.textContent = "Auto-open paused. Click above to open the website.";
    }
    celebrationModal.classList.add("hidden");
  });

  function startLaunchSequence() {
    if (hasLaunched) return;
    hasLaunched = true;

    prelaunchView.classList.add("hidden");
    countdownView.classList.remove("hidden");

    let remaining = STANYA_CONFIG.countdownSeconds;
    ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    updateCountdownDisplay(remaining);
    sound.playTick(remaining);
    voice.speakCount(remaining);

    timerId = setInterval(() => {
      remaining -= 1;
      updateCountdownDisplay(remaining);

      if (remaining > 0) {
        sound.playTick(remaining);
        voice.speakCount(remaining);
      } else {
        clearInterval(timerId);
        voice.speakCount(0);
        showCelebrationPopup();
      }
    }, 1000);
  }

  launchBtn.addEventListener("click", startLaunchSequence);
});
