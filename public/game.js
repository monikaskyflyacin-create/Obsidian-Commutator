(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);

  const W = 960;
  const H = 540;
  const PLAYER_R = 13;
  const FIXED_DT = 1 / 60;
  const GRAVITY = 0.5;
  const JUMP_VY = -11.4;
  const MOVE_SPEED = 3.8;

  const levelNames = [
    "First Spark",
    "Glass Steps",
    "Twin Contacts",
    "Crosswind",
    "Basalt Bridge",
    "Split Circuit",
    "Rotor Alley",
    "Shatter Line",
    "Three Nodes",
    "Quarry Run",
    "Wind Tunnel",
    "Obsidian Maze",
    "Rotor Relay",
    "Broken Shelf",
    "Signal Chain",
    "Storm Quarry",
    "Glass Labyrinth",
    "Dual Rotor",
    "Final Ascent",
    "The Last Current"
  ];

  const player = { x: 64, y: 440, vx: 0, vy: 0, onGround: false };
  const input = { left: false, right: false, jumpQueued: false };

  let level = 1;
  let started = false;
  let won = false;
  let lost = false;
  let elapsed = 0;
  let lastTick = performance.now();
  let accumulator = 0;
  let wind = 0;
  let sound = true;
  let audioCtx = null;
  let statusNotice = "";
  let statusNoticeTimer = 0;

  let switches = [];
  let platforms = [];
  let hazards = [];
  let rotors = [];
  let nodes = [];
  let windParticles = [];
  let sparks = [];
  let receiver = { x: 875, y: 255, w: 36, h: 42 };
  let generator = { x: 36, y: 452 };
  let progress = { unlockedLevel: 1, completed: [] };

  function platform(x, y, w, h = 18, glass = false) {
    return { x, y, w, h, glass };
  }

  function hazard(x, y, w, h = 28) {
    return { x, y, w, h };
  }

  function rotor(cx, cy, radius, speed, phase = 0) {
    return { cx, cy, radius, speed, phase, angle: phase };
  }

  function ensureAudio() {
    if (!sound) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.08, endFreq = null) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {
      // Ignore audio failures when device audio is restricted.
    }
  }

  function playSound(kind) {
    if (!sound) return;
    if (kind === "jump") {
      playTone(220, 0.12, "triangle", 0.07, 420);
    } else if (kind === "switchOn") {
      playTone(460, 0.08, "square", 0.05, 690);
    } else if (kind === "switchOff") {
      playTone(340, 0.07, "triangle", 0.05, 220);
    } else if (kind === "node") {
      playTone(580, 0.16, "sine", 0.08, 880);
    } else if (kind === "reject") {
      playTone(170, 0.14, "sawtooth", 0.05, 110);
    } else if (kind === "win") {
      playTone(523.25, 0.16, "triangle", 0.08, 659.25);
      setTimeout(() => playTone(783.99, 0.25, "sine", 0.08, 1046.5), 90);
    } else if (kind === "lose") {
      playTone(230, 0.22, "sawtooth", 0.07, 90);
    }
  }

  function spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.6;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color
      });
    }
  }

  function buildStageLayout(n) {
    // Base tier archetypes cycle and intensify across the 20 levels,
    // ensuring every jump stays within vertical <= 95px and gap <= 120px.
    const idx = n - 1;
    const nodeCount = 1 + Math.floor(idx / 3); // 1..7
    const switchCount = 2 + Math.floor(idx / 2); // 2..11 (capped visually at 8 for clean layout)
    const clampedSwitches = Math.min(8, switchCount);
    const windStrength = n <= 2 ? 0 : Math.min(0.48, 0.1 + idx * 0.02);

    let plats = [];
    let haz = [];
    let rots = [];
    let spawn = { x: 64, y: H - 55 - PLAYER_R };
    let rec = { x: 878, y: H - 295, w: 36, h: 42 };
    let gen = { x: 36, y: H - 86 };

    const layoutType = idx % 5;

    if (layoutType === 0) {
      // Ascending quarry staircase
      plats = [
        platform(0, H - 55, 210),
        platform(275, H - 120, 155, 18, n > 5),
        platform(495, H - 185, 155),
        platform(715, H - 250, 245)
      ];
      if (n > 4) {
        plats.push(platform(320, H - 265, 130, 18, true));
        plats.push(platform(535, H - 335, 135));
      }
      haz = [
        hazard(210, H - 30, 65, 30),
        hazard(430, H - 30, 65, 30),
        hazard(650, H - 30, 65, 30)
      ];
      rec = { x: 882, y: H - 292, w: 36, h: 42 };
    } else if (layoutType === 1) {
      // Glass Steps / Narrow shelf climb
      plats = [
        platform(0, H - 55, 185),
        platform(245, H - 125, 130, 16, true),
        platform(435, H - 195, 130, 16, true),
        platform(625, H - 265, 135, 16, true),
        platform(805, H - 320, 155)
      ];
      haz = [
        hazard(185, H - 28, 60, 28),
        hazard(375, H - 28, 60, 28),
        hazard(565, H - 28, 60, 28),
        hazard(760, H - 28, 45, 28)
      ];
      rec = { x: 882, y: H - 362, w: 36, h: 42 };
    } else if (layoutType === 2) {
      // Twin Contacts / Split upper & lower bridge
      plats = [
        platform(0, H - 60, 195),
        platform(265, H - 125, 180),
        platform(515, H - 125, 160),
        platform(740, H - 190, 220),
        platform(495, H - 260, 175, 16, true),
        platform(740, H - 330, 220)
      ];
      haz = [
        hazard(195, H - 28, 70, 28),
        hazard(445, H - 28, 70, 28),
        hazard(675, H - 28, 65, 28)
      ];
      if (n >= 13) {
        haz.push(hazard(335, H - 143, 40, 18));
      }
      rec = { x: 882, y: H - 372, w: 36, h: 42 };
    } else if (layoutType === 3) {
      // Zig-zag vertical quarry climb (right -> left -> right)
      plats = [
        platform(0, H - 55, 210),
        platform(280, H - 125, 170),
        platform(525, H - 195, 180),
        platform(320, H - 275, 155, 16, true),
        platform(545, H - 350, 175),
        platform(775, H - 395, 185)
      ];
      haz = [
        hazard(210, H - 28, 70, 28),
        hazard(450, H - 28, 75, 28),
        hazard(705, H - 28, 80, 28)
      ];
      rec = { x: 882, y: H - 437, w: 36, h: 42 };
    } else {
      // Basalt Bridge / High-span quarry run
      plats = [
        platform(0, H - 60, 170),
        platform(235, H - 130, 145),
        platform(445, H - 195, 220),
        platform(730, H - 260, 230)
      ];
      if (n >= 10) {
        plats.push(platform(500, H - 295, 130, 16, true));
        plats.push(platform(710, H - 365, 250));
        rec = { x: 884, y: H - 407, w: 36, h: 42 };
      } else {
        rec = { x: 884, y: H - 302, w: 36, h: 42 };
      }
      haz = [
        hazard(170, H - 28, 65, 28),
        hazard(380, H - 28, 65, 28),
        hazard(665, H - 28, 65, 28)
      ];
      if (n >= 10) {
        haz.push(hazard(530, H - 213, 46, 18));
      }
    }

    // Add oscillating arc rotors on rotor/storm levels (n >= 7)
    if (n === 7 || n === 13 || n === 16 || n >= 18) {
      rots.push(rotor(460, H - 255, 42, 1.8 + idx * 0.08, 0));
    }
    if (n === 18 || n === 20) {
      rots.push(rotor(695, H - 315, 38, -2.1 - idx * 0.05, Math.PI / 2));
    }

    // Place commutators cleanly in upper/mid quarry sky without overlapping platforms or receiver
    const sw = [];
    const cols = Math.min(4, clampedSwitches);
    for (let i = 0; i < clampedSwitches; i++) {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const spacing = cols === 2 ? 270 : cols === 3 ? 215 : 175;
      const startX = cols === 2 ? 250 : cols === 3 ? 190 : 150;
      const sx = startX + col * spacing + row * 40;
      const sy = 104 + row * 94;
      sw.push({
        id: i + 1,
        x: sx,
        y: sy,
        angle: 0,
        active: false,
        r: 23,
        phase: (i + n) % 2,
        flash: 0
      });
    }

    // Place energy nodes along the circuit bus leading to the receiver
    const nd = [];
    const spanStart = 210;
    const spanEnd = 785;
    for (let i = 0; i < nodeCount; i++) {
      const t = nodeCount === 1 ? 0.5 : i / (nodeCount - 1);
      const nx = Math.round(spanStart + t * (spanEnd - spanStart));
      const ny = Math.round(235 - Math.sin(t * Math.PI) * 35);
      nd.push({ x: nx, y: ny, active: false, r: 13 });
    }

    return {
      windStrength,
      plats,
      haz,
      rots,
      switches: sw,
      nodes: nd,
      spawn,
      rec,
      gen
    };
  }

  function initWindParticles(strength) {
    windParticles = [];
    const count = strength > 0 ? 22 : 0;
    for (let i = 0; i < count; i++) {
      windParticles.push({
        x: Math.random() * W,
        y: 60 + Math.random() * (H - 120),
        len: 14 + Math.random() * 24,
        speed: 0.7 + Math.random() * 0.8
      });
    }
  }

  function buildLevel(n, autoStart = true) {
    level = Math.max(1, Math.min(20, n));
    started = autoStart;
    won = false;
    lost = false;
    elapsed = 0;
    accumulator = 0;
    wind = 0;
    statusNotice = "";
    statusNoticeTimer = 0;
    sparks = [];
    lastTick = performance.now();

    const layout = buildStageLayout(level);
    platforms = layout.plats;
    hazards = layout.haz;
    rotors = layout.rots;
    switches = layout.switches;
    nodes = layout.nodes;
    receiver = layout.rec;
    generator = layout.gen;

    player.x = layout.spawn.x;
    player.y = layout.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;

    initWindParticles(layout.windStrength);

    $("levelText").textContent = `${String(level).padStart(2, "0")} / 20`;
    if (autoStart) {
      $("overlay").classList.add("hidden");
    }
    $("levelDrawer").classList.add("hidden");
    renderLevels();
    updateHud();
    draw();
  }

  function formatTime(s) {
    return (
      String(Math.floor(s / 60)).padStart(2, "0") +
      ":" +
      String(Math.floor(s % 60)).padStart(2, "0")
    );
  }

  function updateHud() {
    const activeNodes = nodes.filter((n) => n.active).length;
    const stable = activeNodes === nodes.length;
    $("chargeText").textContent = `${activeNodes} / ${nodes.length}`;
    const powerEl = $("powerText");
    powerEl.textContent = stable ? "STABLE" : "OFFLINE";
    powerEl.classList.toggle("stable", stable);
    powerEl.classList.toggle("offline", !stable);
    $("timeText").textContent = formatTime(elapsed);
  }

  function getContiguousActiveCount() {
    let count = 0;
    for (const sw of switches) {
      if (sw.active) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }

  function evaluateCircuit() {
    const prevActive = nodes.filter((n) => n.active).length;
    const contiguous = getContiguousActiveCount();
    const totalSwitches = switches.length;

    nodes.forEach((node, idx) => {
      // Each node requires proportional contiguous contacts from C1 onward.
      const required = Math.ceil(((idx + 1) * totalSwitches) / nodes.length);
      node.active = contiguous >= required;
    });

    const nextActive = nodes.filter((n) => n.active).length;
    if (nextActive > prevActive) {
      playSound("node");
      const newlyLit = nodes[nextActive - 1];
      if (newlyLit) spawnSparks(newlyLit.x, newlyLit.y, "#65f0d8", 12);
    }
    updateHud();
  }

  function flipAt(x, y) {
    if (!started || won || lost) return;
    let bestIndex = -1;
    let bestDist = Infinity;

    switches.forEach((sw, idx) => {
      const d = Math.hypot(sw.x - x, sw.y - y);
      if (d < sw.r + 18 && d < bestDist) {
        bestDist = d;
        bestIndex = idx;
      }
    });

    if (bestIndex === -1) return;
    const sw = switches[bestIndex];
    const upstreamPowered = bestIndex === 0 || switches[bestIndex - 1].active;

    if (!sw.active && !upstreamPowered) {
      // Contact requires upstream power from the previous commutator in order.
      sw.flash = 0.45;
      const neededIndex = getContiguousActiveCount() + 1;
      statusNotice = `Power C${neededIndex} first!`;
      statusNoticeTimer = 1.6;
      spawnSparks(sw.x, sw.y, "#ff7b54", 10);
      playSound("reject");
      return;
    }

    sw.active = !sw.active;
    sw.angle = sw.active ? 1 : 0;

    // Turning off an upstream switch automatically trips downstream contacts open.
    if (!sw.active) {
      for (let j = bestIndex + 1; j < switches.length; j++) {
        switches[j].active = false;
        switches[j].angle = 0;
      }
      playSound("switchOff");
    } else {
      spawnSparks(sw.x, sw.y, "#ffbd59", 9);
      playSound("switchOn");
    }

    evaluateCircuit();
  }

  function stepPhysics() {
    const layoutWind = level <= 2 ? 0 : Math.min(0.48, 0.1 + (level - 1) * 0.02);

    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;

    if (dir !== 0) {
      const targetVx = dir * MOVE_SPEED;
      player.vx += (targetVx - player.vx) * 0.32;
    } else {
      player.vx *= 0.78;
      if (Math.abs(player.vx) < 0.05) player.vx = 0;
    }

    if (input.jumpQueued && player.onGround) {
      player.vy = JUMP_VY;
      player.onGround = false;
      playSound("jump");
    }
    input.jumpQueued = false;

    const prevBottom = player.y + PLAYER_R;
    player.vy += GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    wind = Math.sin(elapsed * 2.0) * layoutWind;
    player.x += wind * 1.75;

    player.onGround = false;
    if (player.vy >= 0) {
      const nextBottom = player.y + PLAYER_R;
      for (const p of platforms) {
        const withinX = player.x + PLAYER_R * 0.75 > p.x && player.x - PLAYER_R * 0.75 < p.x + p.w;
        const crossedTop = prevBottom <= p.y + 8 && nextBottom >= p.y;
        if (withinX && crossedTop) {
          player.y = p.y - PLAYER_R;
          player.vy = 0;
          player.onGround = true;
          break;
        }
      }
    }

    if (player.x < PLAYER_R) {
      player.x = PLAYER_R;
      player.vx = 0;
    }
    if (player.x > W - PLAYER_R) {
      player.x = W - PLAYER_R;
      player.vx = 0;
    }

    if (player.y > H + 30) {
      endGame(false);
      return;
    }

    for (const h of hazards) {
      if (
        player.x + PLAYER_R * 0.7 > h.x &&
        player.x - PLAYER_R * 0.7 < h.x + h.w &&
        player.y + PLAYER_R * 0.7 > h.y + 4 &&
        player.y - PLAYER_R * 0.7 < h.y + h.h
      ) {
        endGame(false);
        return;
      }
    }

    for (const r of rotors) {
      r.angle += r.speed * FIXED_DT;
      const tip1x = r.cx + Math.cos(r.angle) * r.radius;
      const tip1y = r.cy + Math.sin(r.angle) * r.radius;
      const tip2x = r.cx - Math.cos(r.angle) * r.radius;
      const tip2y = r.cy - Math.sin(r.angle) * r.radius;
      if (distToSegment(player.x, player.y, tip1x, tip1y, tip2x, tip2y) < PLAYER_R + 5) {
        endGame(false);
        return;
      }
    }

    if (
      nodes.every((n) => n.active) &&
      player.x + PLAYER_R > receiver.x &&
      player.x - PLAYER_R < receiver.x + receiver.w &&
      player.y + PLAYER_R > receiver.y &&
      player.y - PLAYER_R < receiver.y + receiver.h
    ) {
      endGame(true);
    }
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function update(dt) {
    // Update visual effects even during overlays
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= dt;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    for (const sw of switches) {
      if (sw.flash > 0) sw.flash = Math.max(0, sw.flash - dt);
    }

    if (statusNoticeTimer > 0) {
      statusNoticeTimer = Math.max(0, statusNoticeTimer - dt);
      if (statusNoticeTimer === 0) statusNotice = "";
    }

    for (const wp of windParticles) {
      wp.x += wind * 14 * wp.speed;
      if (wp.x > W + 30) wp.x = -30;
      if (wp.x < -30) wp.x = W + 30;
    }

    if (!started || won || lost) return;

    elapsed += dt;
    accumulator += dt;
    while (accumulator >= FIXED_DT) {
      stepPhysics();
      accumulator -= FIXED_DT;
      if (won || lost) break;
    }

    updateHud();
  }

  function endGame(success) {
    if (success) {
      won = true;
      playSound("win");
      if (!progress.completed.includes(level)) {
        progress.completed.push(level);
      }
      progress.unlockedLevel = Math.min(20, Math.max(progress.unlockedLevel, level + 1));
      saveProgress();
      renderLevels();
      $("overlayTitle").textContent = level === 20 ? "Quarry Restored!" : "Level Complete!";
      $("overlayText").textContent =
        level === 20
          ? "You restored the final current across the Obsidian Quarry."
          : `Great work! "${levelNames[level - 1]}" stabilized in ${formatTime(elapsed)}. Continue to the next quarry section.`;
      $("startBtn").textContent = level === 20 ? "PLAY AGAIN" : "NEXT LEVEL";
    } else {
      lost = true;
      playSound("lose");
      spawnSparks(player.x, Math.min(H - 12, player.y), "#e06c4f", 16);
      $("overlayTitle").textContent = "Circuit Interrupted";
      $("overlayText").textContent =
        "The energy token fell or struck a hazard. Restart the level and try another route.";
      $("startBtn").textContent = "TRY AGAIN";
    }
    $("overlay").classList.remove("hidden");
  }

  async function loadProgress() {
    try {
      const r = await fetch("/api/progress/player1");
      if (r.ok) {
        const data = await r.json();
        progress = {
          unlockedLevel: Math.max(1, Math.min(20, Number(data.unlockedLevel) || 1)),
          completed: Array.isArray(data.completed) ? data.completed : []
        };
        return;
      }
    } catch (_) {
      // Fallback to localStorage below when server is unavailable.
    }

    try {
      const raw = localStorage.getItem("oc-progress");
      if (raw) {
        const parsed = JSON.parse(raw);
        progress = {
          unlockedLevel: Math.max(1, Math.min(20, Number(parsed.unlockedLevel) || 1)),
          completed: Array.isArray(parsed.completed) ? parsed.completed : []
        };
      }
    } catch (_) {
      progress = { unlockedLevel: 1, completed: [] };
    }
  }

  async function saveProgress() {
    try {
      localStorage.setItem("oc-progress", JSON.stringify(progress));
    } catch (_) {
      // Ignore storage quota failures.
    }
    try {
      await fetch("/api/progress/player1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(progress)
      });
    } catch (_) {
      // Offline mode continues cleanly via localStorage.
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#252b3a");
    bg.addColorStop(1, "#11141c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Distant volcanic cliffs
    ctx.fillStyle = "#343746";
    ctx.beginPath();
    ctx.moveTo(0, 310);
    for (let x = 0; x <= W; x += 80) {
      ctx.lineTo(x, 250 + Math.sin(x * 0.018 + level) * 42);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Quarry vertical struts
    ctx.fillStyle = "#1a202b";
    for (let i = 0; i < 18; i++) {
      const x = (i * 71 + level * 13) % W;
      ctx.fillRect(x, 80 + (i % 5) * 35, 2, 120);
    }

    // Wind streaks
    if (windParticles.length > 0 && Math.abs(wind) > 0.04) {
      ctx.strokeStyle = "rgba(170, 210, 235, 0.24)";
      ctx.lineWidth = 1.5;
      for (const wp of windParticles) {
        ctx.beginPath();
        ctx.moveTo(wp.x, wp.y);
        ctx.lineTo(wp.x + wp.len * Math.sign(wind || 1), wp.y);
        ctx.stroke();
      }
    }

    // Circuit wires connecting Generator -> Switches -> Nodes -> Receiver
    const chainPoints = [
      { x: generator.x, y: generator.y, lit: true },
      ...switches.map((s, idx) => ({
        x: s.x,
        y: s.y,
        lit: idx < getContiguousActiveCount()
      })),
      ...nodes.map((n) => ({ x: n.x, y: n.y, lit: n.active })),
      {
        x: receiver.x + receiver.w / 2,
        y: receiver.y + receiver.h / 2,
        lit: nodes.every((n) => n.active)
      }
    ];

    for (let i = 0; i < chainPoints.length - 1; i++) {
      const a = chainPoints[i];
      const b = chainPoints[i + 1];
      ctx.strokeStyle = a.lit && b.lit ? "#64e6df" : a.lit ? "#8b7245" : "#404a59";
      ctx.lineWidth = a.lit && b.lit ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Generator tower
    ctx.fillStyle = "#222938";
    ctx.fillRect(generator.x - 14, generator.y - 14, 28, 28);
    ctx.strokeStyle = "#ffbd59";
    ctx.lineWidth = 2;
    ctx.strokeRect(generator.x - 14, generator.y - 14, 28, 28);
    ctx.fillStyle = "#ffbd59";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText("GEN", generator.x - 10, generator.y + 3);

    // Platforms
    for (const p of platforms) {
      if (p.glass) {
        ctx.fillStyle = "#355368";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#8ae8f2";
        ctx.fillRect(p.x, p.y, p.w, 3);
      } else {
        ctx.fillStyle = "#5c6677";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#a9b3c0";
        ctx.fillRect(p.x, p.y, p.w, 4);
      }
    }

    // Hazards (obsidian spikes)
    for (const h of hazards) {
      ctx.fillStyle = "#e06c4f";
      const spikes = Math.max(2, Math.floor(h.w / 18));
      const sw = h.w / spikes;
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const sx = h.x + i * sw;
        ctx.moveTo(sx, h.y + h.h);
        ctx.lineTo(sx + sw * 0.5, h.y + 2);
        ctx.lineTo(sx + sw, h.y + h.h);
      }
      ctx.fill();
    }

    // Arc Rotors
    for (const r of rotors) {
      const tip1x = r.cx + Math.cos(r.angle) * r.radius;
      const tip1y = r.cy + Math.sin(r.angle) * r.radius;
      const tip2x = r.cx - Math.cos(r.angle) * r.radius;
      const tip2y = r.cy - Math.sin(r.angle) * r.radius;

      ctx.strokeStyle = "#ff6b4a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(tip1x, tip1y);
      ctx.lineTo(tip2x, tip2y);
      ctx.stroke();

      ctx.fillStyle = "#222938";
      ctx.beginPath();
      ctx.arc(r.cx, r.cy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffbd59";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Energy Nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.fillStyle = n.active ? "#65f0d8" : "#50596a";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = n.active ? "#e4fffb" : "#9aa6b8";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Commutators (switches)
    const nextRequiredIdx = getContiguousActiveCount();
    switches.forEach((s, i) => {
      ctx.fillStyle = "#151a24";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      // Highlight the next switch to flip with a subtle gold guide ring
      if (!s.active && i === nextRequiredIdx) {
        ctx.strokeStyle = "rgba(255, 189, 89, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = s.flash > 0 ? "#ff7b54" : s.active ? "#ffbf5e" : "#7c8798";
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.active ? Math.PI / 3 : -Math.PI / 3);
      ctx.fillRect(-5, -19, 10, 38);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = s.flash > 0 ? "#ff7b54" : s.active ? "#ffcf7b" : "#a7b0bf";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#e7edf5";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(`C${i + 1}`, s.x - 8, s.y + 40);
    });

    // Receiver (Exit)
    const allLit = nodes.every((n) => n.active);
    ctx.fillStyle = allLit ? "#63e6d6" : "#505969";
    ctx.fillRect(receiver.x, receiver.y, receiver.w, receiver.h);
    ctx.strokeStyle = allLit ? "#e0fffb" : "#8793a6";
    ctx.lineWidth = 2;
    ctx.strokeRect(receiver.x, receiver.y, receiver.w, receiver.h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("OUT", receiver.x + 6, receiver.y - 7);

    // Sparks
    for (const sp of sparks) {
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Player (Energy Token)
    ctx.fillStyle = "#ffbd59";
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff0ce";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Header HUD on canvas
    ctx.fillStyle = "#f0f3f7";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`${String(level).padStart(2, "0")} // ${levelNames[level - 1]}`, 24, 30);
    ctx.fillStyle = "#aeb8c9";
    ctx.font = "12px sans-serif";
    ctx.fillText("FLIP CONTACTS IN ORDER • POWER ALL NODES • REACH THE EXIT", 24, 50);

    // Optional wind readout
    if (level > 2) {
      const windLabel = wind >= 0 ? "WIND →" : "← WIND";
      ctx.fillStyle = "#8bc8de";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(`${windLabel} ${Math.abs(wind).toFixed(2)}`, W - 108, 30);
    }

    // Transient guidance banner
    if (statusNotice) {
      ctx.fillStyle = "rgba(255, 123, 84, 0.92)";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(statusNotice, W / 2 - 65, 34);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTick) / 1000));
    lastTick = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function renderLevels() {
    const grid = $("levelGrid");
    grid.innerHTML = "";
    for (let i = 1; i <= 20; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "level-cell" +
        (i > progress.unlockedLevel ? " locked" : "") +
        (progress.completed.includes(i) ? " done" : "") +
        (i === level ? " current" : "");
      b.textContent = String(i).padStart(2, "0");
      b.title = levelNames[i - 1];
      b.disabled = i > progress.unlockedLevel;
      b.onclick = () => buildLevel(i, true);
      grid.appendChild(b);
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    flipAt(((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height);
  });

  document.querySelectorAll(".pad").forEach((b) => {
    const dir = b.dataset.move;
    const press = (e) => {
      e.preventDefault();
      b.classList.add("pressed");
      if (dir === "left") input.left = true;
      if (dir === "right") input.right = true;
      if (dir === "jump") input.jumpQueued = true;
    };
    const release = () => {
      b.classList.remove("pressed");
      if (dir === "left") input.left = false;
      if (dir === "right") input.right = false;
    };
    b.addEventListener("pointerdown", press);
    b.addEventListener("pointerup", release);
    b.addEventListener("pointerleave", release);
    b.addEventListener("pointercancel", release);
  });

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) input.left = true;
    if (["ArrowRight", "d", "D"].includes(e.key)) input.right = true;
    if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      if (e.code === "Space" || e.key === "ArrowUp") e.preventDefault();
      if (!e.repeat) input.jumpQueued = true;
    }
    if ((e.key === "r" || e.key === "R") && started) {
      buildLevel(level, true);
    }
  });

  window.addEventListener("keyup", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) input.left = false;
    if (["ArrowRight", "d", "D"].includes(e.key)) input.right = false;
  });

  window.addEventListener("blur", () => {
    input.left = false;
    input.right = false;
    input.jumpQueued = false;
  });

  $("startBtn").onclick = () => {
    if (won && level < 20) {
      buildLevel(level + 1, true);
    } else if (won && level === 20) {
      buildLevel(1, true);
    } else {
      buildLevel(level, true);
    }
  };

  $("restartBtn").onclick = () => buildLevel(level, true);

  $("soundBtn").onclick = () => {
    sound = !sound;
    $("soundBtn").textContent = "Sound: " + (sound ? "On" : "Off");
    if (sound) playSound("switchOn");
  };

  $("levelsBtn").onclick = () => {
    $("levelDrawer").classList.toggle("hidden");
    renderLevels();
  };

  $("closeLevels").onclick = () => $("levelDrawer").classList.add("hidden");

  loadProgress().then(() => {
    buildLevel(1, false);
    $("overlay").classList.remove("hidden");
  });

  requestAnimationFrame(loop);
})();
