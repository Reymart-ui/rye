/* ========= SETTINGS: edit these ========= */
const NAME = "@clydetastrophe";

// In January this is the current year, otherwise the upcoming one
const today = new Date();
const YEAR = today.getMonth() === 0 ? today.getFullYear() : today.getFullYear() + 1;

const LETTER = `Guess what HAHAHAHAHAH? Dik ammo ibagak  and lol this might sound a little cringe. I don’t know exactly what this year was like for you, but I still wanted to CONGRATULATE YOU for getting through it. Just SURVIVING a year already says a lot. Wishing you a really good ${YEAR} and more GOOD DAYS, SMALL WINS, and LIGHTER MOMENTS. I also think it’d be nice to get to know youuuu lol … I have a feeling you’re someone worth knowing.🌟`;

const CLOSING = `Let go of the past in ${YEAR - 1} and step boldly into ${YEAR}. Every new year is a fresh start, so embrace it with open arms! 🌟`;

// [button text, sound file]
const NO_STEPS = [
  ["Are you sure? 🙈", "sound1.mp4"],
  ["Think again! 😏", "sound2.mp4"],
  ["Come on, give it a shot! 💪", "sound3.mp4"],
  ["Don't be shy! 🌟", "sound4.mp4"],
  ["You know you want to! 😉", "sound5.mp4"],
  ["One more try? 🎉", "sound6.mp4"],
  ["Let's make it happen! 🚀", "sound7.mp4"],
  ["Why not now? 🤔", "sound8.mp4"],
  ["Embrace the new year! 🥳", "sound9.mp4"],
  ["Final chance? 😊", "sound10.mp4"],
];

/* ========= HELPERS ========= */
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const play = (audio, volume = 1) => {
  audio.volume = volume;
  audio.play().catch(() => {});
};

function type(el, text, speed) {
  const chars = Array.from(text); // keeps emoji whole
  let i = 0;
  (function next() {
    if (i < chars.length) {
      el.textContent += chars[i++];
      setTimeout(next, speed);
    }
  })();
}

function show(id) {
  ["intro", "ask", "letter"].forEach((s) => ($(s).hidden = s !== id));
}

document.querySelectorAll(".year").forEach((el) => (el.textContent = YEAR));

/* ========= COUNTDOWN ========= */
const target = new Date(YEAR, 0, 1).getTime();

function tick() {
  const left = Math.max(0, target - Date.now());
  if (left === 0) {
    $("countdown").hidden = true;
    return;
  }
  const s = Math.floor(left / 1000);
  const parts = { d: s / 86400, h: (s / 3600) % 24, m: (s / 60) % 60, s: s % 60 };
  for (const [unit, value] of Object.entries(parts)) {
    document.querySelector(`[data-unit="${unit}"]`).textContent = String(Math.floor(value)).padStart(2, "0");
  }
}
tick();
setInterval(tick, 1000);

/* ========= SOUND ========= */
const bgMusic = $("bgMusic");
const noSounds = NO_STEPS.map(([, file]) => new Audio(file));
const yesSound = new Audio("sound10.mp4");
let muted = false;

$("mute").addEventListener("click", () => {
  muted = !muted;
  [bgMusic, $("finalMusic"), $("boom"), yesSound, ...noSounds].forEach((a) => (a.muted = muted));
  $("mute").textContent = muted ? "🔇" : "🔊";
  $("mute").setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
});

/* ========= OPEN ========= */
$("openBtn").addEventListener("click", () => {
  show("ask");
  $("mute").hidden = false;
  play(bgMusic, 0.6);
  type($("name"), NAME, 120);
});

/* ========= RUNAWAY "NOT YET" ========= */
const noBtn = $("noBtn");
const yesBtn = $("yesBtn");
let tries = 0;
let lastMove = 0;

function overlaps(x, y, w, h, r, gap = 16) {
  return x < r.right + gap && x + w > r.left - gap && y < r.bottom + gap && y + h > r.top - gap;
}

function dodge() {
  if (Date.now() - lastMove < 300 || tries >= NO_STEPS.length) return;
  lastMove = Date.now();

  noBtn.textContent = NO_STEPS[tries][0];
  play(noSounds[tries]);
  tries++;

  if (tries === NO_STEPS.length) {
    noBtn.remove();
    $("closing").textContent = CLOSING;
    $("closing").hidden = false;
    return;
  }

  // Move to <body>: the card's blur effect would otherwise trap a fixed element
  if (!noBtn.classList.contains("runaway")) {
    const r = noBtn.getBoundingClientRect();
    noBtn.style.left = `${r.left}px`;
    noBtn.style.top = `${r.top}px`;
    noBtn.classList.add("runaway");
    document.body.appendChild(noBtn);
    noBtn.offsetWidth; // apply the start position before animating
  }

  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  const yes = yesBtn.getBoundingClientRect();
  let x, y, attempts = 0;
  do {
    x = 12 + Math.random() * Math.max(0, document.documentElement.clientWidth - w - 24);
    y = 70 + Math.random() * Math.max(0, window.innerHeight - h - 82);
  } while (overlaps(x, y, w, h, yes) && ++attempts < 30);

  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
}

noBtn.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && dodge());
noBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); dodge(); });
noBtn.addEventListener("click", (e) => e.detail === 0 && dodge()); // keyboard

/* ========= YES ========= */
yesBtn.addEventListener("click", () => {
  yesBtn.disabled = true;
  noBtn.remove();
  play(yesSound);
  hearts(yesBtn.getBoundingClientRect());

  // Start these inside the tap so phones allow them
  const finalMusic = $("finalMusic");
  const boom = $("boom");
  play(finalMusic, 0);
  play(boom, 0);

  setTimeout(() => {
    bgMusic.pause();
    finalMusic.currentTime = 0;
    finalMusic.volume = 0.5;
    boom.volume = 0.25;
    show("letter");
    startFireworks();
    setTimeout(() => type($("message"), LETTER, 55), 900);
  }, 1200);
});

function hearts(from) {
  for (let i = 0; i < 30; i++) {
    const el = document.createElement("span");
    el.className = "heart";
    el.textContent = "💖";
    el.style.left = `${from.left + from.width / 2}px`;
    el.style.top = `${from.top}px`;
    el.style.setProperty("--x", `${Math.random() * 300 - 150}px`);
    el.style.setProperty("--y", `${Math.random() * 300 - 200}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }
}

/* ========= SKY: stars + fireworks ========= */
const canvas = $("sky");
const ctx = canvas.getContext("2d");
let W, H, stars = [], rockets = [], sparks = [];
const COLORS = ["#f4cf7a", "#ffe8b0", "#dfe6f5", "#ff7a93", "#8fc7ff"];

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6 }));
}
addEventListener("resize", resize);
resize();

function launch() {
  if (document.hidden) return;
  rockets.push({ x: W * (0.1 + Math.random() * 0.8), y: H, top: H * (0.08 + Math.random() * 0.37), color: COLORS[Math.floor(Math.random() * COLORS.length)] });
}

function explode({ x, y, color }) {
  for (let i = 0; i < 70; i++) {
    const angle = (Math.PI * 2 * i) / 70;
    const speed = 1 + Math.random() * 2.6;
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
  }
}

function startFireworks() {
  if (calm) return;
  launch();
  setInterval(launch, 900);
}

let last = 0;
function frame(time) {
  const step = Math.min((time - last) / 16.7, 3) || 1; // same speed on every screen
  last = time;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = "#fff";
  for (const s of stars) {
    ctx.globalAlpha = calm ? 0.6 : 0.4 + 0.35 * Math.sin(time / 700 + s.p);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  rockets = rockets.filter((r) => {
    r.y -= 7 * step;
    ctx.fillStyle = r.color;
    ctx.fillRect(r.x, r.y, 2, 14);
    if (r.y > r.top) return true;
    explode(r);
    return false;
  });

  sparks = sparks.filter((p) => {
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.vy += 0.03 * step;
    p.life -= 0.012 * step;
    if (p.life <= 0) return false;
    ctx.globalAlpha = p.life;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
    ctx.stroke();
    return true;
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
