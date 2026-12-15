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
  postZeroDelayMs: 1100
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

// Build pastel mandala SVG petals to match the Stanya visual motif
function populateMandala(svgEl) {
  if (!svgEl) return;
  const ns = "http://www.w3.org/2000/svg";
  const rings = [
    { count: 12, radius: 28, rx: 5, ry: 10, colors: ["#F9A8D4", "#FDBA74", "#93C5FD", "#C4B5FD"] },
    { count: 16, radius: 52, rx: 6, ry: 13, colors: ["#F472B6", "#FBBF24", "#60A5FA", "#A78BFA"] },
    { count: 20, radius: 78, rx: 5.5, ry: 12, colors: ["#FBCFE8", "#FDE68A", "#BFDBFE", "#DDD6FE"] }
  ];

  const group = document.createElementNS(ns, "g");
  group.setAttribute("opacity", "0.75");

  rings.forEach((ring) => {
    for (let i = 0; i < ring.count; i++) {
      const angle = (360 / ring.count) * i;
      const petal = document.createElementNS(ns, "ellipse");
      petal.setAttribute("cx", "100");
      petal.setAttribute("cy", String(100 - ring.radius));
      petal.setAttribute("rx", String(ring.rx));
      petal.setAttribute("ry", String(ring.ry));
      petal.setAttribute("fill", ring.colors[i % ring.colors.length]);
      petal.setAttribute("transform", `rotate(${angle} 100 100)`);
      group.appendChild(petal);
    }
  });

  svgEl.appendChild(group);
}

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

    // Gently rise in pitch over the last 3 seconds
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

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 major arpeggio
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.8);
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
      "veena",
      "lekha",
      "neerja",
      "heera",
      "samantha",
      "victoria",
      "karen",
      "moira",
      "tessa",
      "fiona",
      "serena",
      "kate",
      "ava",
      "allison",
      "susan",
      "zira",
      "hazel",
      "jenny",
      "aria",
      "sonia",
      "libby",
      "google uk english female",
      "google us english",
      "female",
      "woman"
    ];
    const maleKeywords = [
      "daniel",
      "alex",
      "rishi",
      "oliver",
      "arthur",
      "thomas",
      "david",
      "mark",
      "george",
      "ryan",
      "fred",
      "male"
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
  document.querySelectorAll(".mandala").forEach(populateMandala);

  const sound = new SoundEngine();
  const voice = new VoiceEngine();

  const voiceToggle = document.getElementById("voice-toggle");
  const voiceOnIcon = document.getElementById("voice-icon-on");
  const voiceOffIcon = document.getElementById("voice-icon-off");
  const voiceLabel = document.getElementById("voice-label");

  const soundToggle = document.getElementById("sound-toggle");
  const soundOnIcon = document.getElementById("sound-icon-on");
  const soundOffIcon = document.getElementById("sound-icon-off");
  const soundLabel = document.getElementById("sound-label");

  const prelaunchView = document.getElementById("prelaunch-view");
  const countdownView = document.getElementById("countdown-view");
  const launchBtn = document.getElementById("launch-btn");

  const ringProgress = document.getElementById("ring-progress");
  const countdownNumber = document.getElementById("countdown-number");
  const countdownUnit = document.getElementById("countdown-unit");
  const countdownStatus = document.getElementById("countdown-status");
  const countdownEyebrow = document.getElementById("countdown-eyebrow");
  const redirectNotice = document.getElementById("redirect-notice");
  const redirectNoticeText = document.getElementById("redirect-notice-text");
  const manualRedirectLink = document.getElementById("manual-redirect-link");

  const RING_CIRCUMFERENCE = 2 * Math.PI * 104; // matches r="104" in SVG
  ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);

  function bindPillToggle(button, onIcon, offIcon, labelEl, onText, offText, onChange) {
    let active = true;
    button.addEventListener("click", () => {
      active = !active;
      button.setAttribute("aria-pressed", String(active));
      onIcon.classList.toggle("hidden", !active);
      offIcon.classList.toggle("hidden", active);
      labelEl.textContent = active ? onText : offText;
      onChange(active);
    });
  }

  bindPillToggle(voiceToggle, voiceOnIcon, voiceOffIcon, voiceLabel, "Voice On", "Voice Muted", (enabled) => {
    voice.setEnabled(enabled);
  });

  bindPillToggle(soundToggle, soundOnIcon, soundOffIcon, soundLabel, "Chimes On", "Chimes Muted", (enabled) => {
    sound.enabled = enabled;
  });

  let timerId = null;
  let hasLaunched = false;

  function updateCountdownDisplay(remaining) {
    countdownNumber.textContent = String(remaining);
    countdownNumber.classList.remove("tick");
    // Trigger reflow to restart pop animation cleanly on each second
    void countdownNumber.offsetWidth;
    countdownNumber.classList.add("tick");

    countdownUnit.textContent = remaining === 1 ? "second" : remaining === 0 ? "launched" : "seconds";
    countdownStatus.textContent = STATUS_MESSAGES[remaining] || "Launching Stanya...";

    const fractionCompleted = (STANYA_CONFIG.countdownSeconds - remaining) / STANYA_CONFIG.countdownSeconds;
    ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - fractionCompleted));
  }

  function finishLaunch() {
    countdownEyebrow.textContent = "Welcome to Stanya";
    sound.playFanfare();

    const targetUrl = resolveTargetUrl();
    if (targetUrl) {
      manualRedirectLink.href = targetUrl;
      manualRedirectLink.classList.remove("hidden");
      redirectNoticeText.textContent = `Redirecting to ${targetUrl}...`;
      redirectNotice.classList.remove("hidden");

      setTimeout(() => {
        window.location.href = targetUrl;
      }, STANYA_CONFIG.postZeroDelayMs);
    } else {
      redirectNoticeText.innerHTML =
        'Countdown complete! Set <code>STANYA_CONFIG.redirectUrl</code> in <code>script.js</code> (or open with <code>?redirect=https://your-server-url</code>) to automatically redirect to the Stanya website.';
      redirectNotice.classList.remove("hidden");
    }
  }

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
        finishLaunch();
      }
    }, 1000);
  }

  launchBtn.addEventListener("click", startLaunchSequence);
});
