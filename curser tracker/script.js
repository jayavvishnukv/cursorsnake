const loginOverlay = document.getElementById('login-overlay');
const loginBtn = document.getElementById('loginBtn');
const userInp = document.getElementById('username');
const passInp = document.getElementById('password');
const loginMsg = document.getElementById('login-msg');

loginBtn.addEventListener('click', () => {
    // Simple logic: Change these to whatever you want the login to be
    if (userInp.value === "admin" && passInp.value === "1234") {
        loginMsg.style.color = "var(--neon)";
        loginMsg.textContent = "IDENTITY VERIFIED. WELCOME.";
        
        // Hide login and show game after a short delay
        setTimeout(() => {
            loginOverlay.classList.add('login-exit');
        }, 800);
    } else {
        loginMsg.textContent = "ERROR: INVALID CREDENTIALS";
        // Shake effect or feedback
        loginBtn.style.background = "var(--accent)";
        setTimeout(() => loginBtn.style.background = "var(--neon)", 500);
    }
});

// Optional: Also allow "Enter" key to login
window.addEventListener('keydown', (e) => {
    if (e.key === "Enter" && !loginOverlay.classList.contains('login-exit')) {
        loginBtn.click();
    }
});
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const SEG = 18;
const SPEED = 90;

let snake = [], foods = [], particles = [];
let score = 0, best = 0;
let running = false;
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let lastStep = 0, frameId;

const cursorEl = document.getElementById('cursor');
document.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  cursorEl.style.left = e.clientX + 'px';
  cursorEl.style.top = e.clientY + 'px';
});

const overlay  = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');
const scoreVal = document.getElementById('scoreVal');
const lenVal   = document.getElementById('lenVal');
const bestVal  = document.getElementById('bestVal');

startBtn.addEventListener('click', startGame);
startBtn.addEventListener('mouseenter', () => cursorEl.style.transform = 'translate(-50%,-50%) scale(1.8)');
startBtn.addEventListener('mouseleave', () => cursorEl.style.transform = 'translate(-50%,-50%) scale(1)');

function startGame() {
  score = 0; snake = []; foods = []; particles = [];
  const cx = Math.round(canvas.width  / 2 / SEG) * SEG;
  const cy = Math.round(canvas.height / 2 / SEG) * SEG;
  for (let i = 0; i < 6; i++) snake.push({ x: cx, y: cy });
  mouse.x = cx; mouse.y = cy;
  spawnFood(3);
  updateHUD();
  overlay.classList.add('hidden');
  running = true;
  lastStep = performance.now();
  cancelAnimationFrame(frameId);
  frameId = requestAnimationFrame(loop);
}

function endGame() {
  running = false;
  if (score > best) best = score;
  spawnParticles(snake[0].x + SEG/2, snake[0].y + SEG/2, 30, '#ff2d78');
  setTimeout(() => {
    overlay.innerHTML = '';
    const dm = document.createElement('div'); dm.id = 'death-msg'; dm.textContent = 'TERMINATED';
    const gs = document.createElement('div'); gs.id = 'gameover-score'; gs.textContent = score;
    const gb = document.createElement('div'); gb.id = 'gameover-best'; gb.textContent = 'BEST: ' + best;
    const btn = document.createElement('button'); btn.className = 'start-btn'; btn.textContent = 'RESTART';
    btn.addEventListener('click', startGame);
    btn.addEventListener('mouseenter', () => cursorEl.style.transform = 'translate(-50%,-50%) scale(1.8)');
    btn.addEventListener('mouseleave', () => cursorEl.style.transform = 'translate(-50%,-50%) scale(1)');
    overlay.append(dm, gs, gb, btn);
    overlay.classList.remove('hidden');
  }, 600);
}

function spawnFood(n = 1) {
  for (let i = 0; i < n; i++) {
    let pos, tries = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * Math.floor((canvas.width  - SEG*2) / SEG)) * SEG + SEG,
        y: Math.floor(Math.random() * Math.floor((canvas.height - SEG*4) / SEG)) * SEG + SEG*3,
        pulse: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.5 ? 165 : 340
      };
      tries++;
    } while (tries < 20 && snake.some(s => dist(s, pos) < SEG*2));
    foods.push(pos);
  }
}

function spawnParticles(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.022 + Math.random() * 0.03,
      size: 2 + Math.random() * 4,
      color
    });
  }
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function updateHUD() {
  scoreVal.textContent = score;
  lenVal.textContent   = snake.length;
  bestVal.textContent  = best;
}

function loop(ts) {
  if (!running) return;
  if (ts - lastStep >= SPEED) { stepSnake(); lastStep = ts; }
  draw(ts);
  frameId = requestAnimationFrame(loop);
}

function stepSnake() {
  const head = snake[0];
  const dx = mouse.x - head.x;
  const dy = mouse.y - head.y;
  let nx = head.x, ny = head.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    nx = head.x + (dx > 0 ? SEG : -SEG); ny = head.y;
  } else {
    nx = head.x; ny = head.y + (dy > 0 ? SEG : -SEG);
  }

  if (dist({ x: nx, y: ny }, mouse) > dist(head, mouse) + SEG * 0.5
      && dist(head, mouse) < SEG * 0.8) return;

  if (nx < 0) nx = Math.floor((canvas.width  - 1) / SEG) * SEG;
  if (nx >= canvas.width)  nx = 0;
  if (ny < SEG*2) ny = Math.floor((canvas.height - 1) / SEG) * SEG;
  if (ny >= canvas.height) ny = SEG * 2;

  for (let i = 3; i < snake.length; i++) {
    if (snake[i].x === nx && snake[i].y === ny) { endGame(); return; }
  }

  snake.unshift({ x: nx, y: ny });

  let ate = false;
  for (let i = foods.length - 1; i >= 0; i--) {
    if (dist(snake[0], foods[i]) < SEG * 1.2) {
      score += 10;
      spawnParticles(foods[i].x + SEG/2, foods[i].y + SEG/2, 14,
        foods[i].hue === 165 ? '#00ffb3' : '#ff2d78');
      foods.splice(i, 1);
      spawnFood(1);
      ate = true; break;
    }
  }
  if (!ate) snake.pop();
  updateHUD();
}

function draw(ts) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.94; p.vy *= 0.94;
    p.life -= p.decay;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  // Food
  for (const f of foods) {
    f.pulse += 0.07;
    const r = SEG * 0.45 + Math.sin(f.pulse) * SEG * 0.1;
    const color = f.hue === 165 ? '#00ffb3' : '#ff2d78';
    const glow  = f.hue === 165 ? '#00ffb388' : '#ff2d7888';
    ctx.save();
    ctx.beginPath(); ctx.arc(f.x + SEG/2, f.y + SEG/2, SEG * 0.75, 0, Math.PI*2);
    const rg = ctx.createRadialGradient(f.x+SEG/2, f.y+SEG/2, 0, f.x+SEG/2, f.y+SEG/2, SEG*0.75);
    rg.addColorStop(0, glow); rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg; ctx.fill();
    ctx.shadowColor = color; ctx.shadowBlur = 16 + Math.sin(f.pulse) * 8;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(f.x + SEG/2, f.y + SEG/2, r, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 4; ctx.fillStyle = '#ffffff99';
    ctx.beginPath(); ctx.arc(f.x + SEG/2 - r*0.2, f.y + SEG/2 - r*0.2, r*0.28, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  if (!snake.length) return;

  // Snake
  for (let i = snake.length - 1; i >= 0; i--) {
    const s = snake[i];
    const t = 1 - i / snake.length;
    const isHead = i === 0;
    ctx.save();
    if (isHead) {
      ctx.shadowColor = '#00ffb3'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff';
    } else {
      const hue = 165 + (1-t) * 15;
      const alpha = 0.25 + t * 0.75;
      ctx.shadowColor = `hsla(${hue},100%,60%,0.6)`; ctx.shadowBlur = 10 * t;
      ctx.fillStyle = `hsla(${hue},100%,${50 + t*20}%,${alpha})`;
    }
    const sz  = isHead ? SEG - 1 : (SEG - 2) * (0.5 + t * 0.5);
    const pad = (SEG - sz) / 2;
    roundRect(ctx, s.x + pad, s.y + pad, sz, sz, isHead ? 5 : 3);
    ctx.fill();

    if (isHead) {
      const neck = snake[1] || snake[0];
      const ddx = snake[0].x - neck.x, ddy = snake[0].y - neck.y;
      let ex1, ey1, ex2, ey2;
      const eo = 4;
      if (Math.abs(ddx) > Math.abs(ddy)) {
        ex1 = snake[0].x+SEG/2+(ddx>0?3:-3); ey1 = snake[0].y+SEG/2-eo;
        ex2 = snake[0].x+SEG/2+(ddx>0?3:-3); ey2 = snake[0].y+SEG/2+eo;
      } else {
        ex1 = snake[0].x+SEG/2-eo; ey1 = snake[0].y+SEG/2+(ddy>0?3:-3);
        ex2 = snake[0].x+SEG/2+eo; ey2 = snake[0].y+SEG/2+(ddy>0?3:-3);
      }
      ctx.shadowBlur = 6; ctx.shadowColor = '#00cfff'; ctx.fillStyle = '#00cfff';
      ctx.beginPath(); ctx.arc(ex1, ey1, 3, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex2, ey2, 3, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(ex1, ey1, 1.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex2, ey2, 1.5, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  // Cursor guide line
  const h = snake[0];
  if (Math.hypot(mouse.x - h.x, mouse.y - h.y) > SEG * 1.5) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0,255,179,0.12)'; ctx.lineWidth = 2;
    ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.moveTo(h.x + SEG/2, h.y + SEG/2); ctx.lineTo(mouse.x, mouse.y);
    ctx.stroke(); ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.lineTo(x+w-r, y); ctx.quadraticCurveTo(x+w, y, x+w, y+r);
  ctx.lineTo(x+w, y+h-r); ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x+r, y+h); ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y+r); ctx.quadraticCurveTo(x, y, x+r, y);
  ctx.closePath();
}