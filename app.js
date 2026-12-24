(() => {
  const canvas = document.getElementById("coastCanvas");
  const ctx = canvas.getContext("2d");

  const titleOverlay = document.getElementById("titleOverlay");
  const startBtn = document.getElementById("startBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const howToPlayModal = document.getElementById("howToPlayModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalGotItBtn = document.getElementById("modalGotItBtn");
  const soundToggle = document.getElementById("soundToggle");
  const soundIconOn = document.getElementById("soundIconOn");
  const soundIconOff = document.getElementById("soundIconOff");
  const soundLabel = document.getElementById("soundLabel");

  const gameHud = document.getElementById("gameHud");
  const gameHint = document.getElementById("gameHint");
  const mangroveCountEl = document.getElementById("mangroveCount");
  const coastHealthEl = document.getElementById("coastHealth");
  const coastHealthBar = document.getElementById("coastHealthBar");
  const waterLevelFill = document.getElementById("waterLevelFill");
  const waterWarningIcon = document.getElementById("waterWarningIcon");
  const waveTimerEl = document.getElementById("waveTimer");
  const waveGroupValueEl = document.getElementById("waveGroupValue");
  const waveCountdownBadgeEl = document.getElementById("waveCountdownBadge");
  const pauseBtn = document.getElementById("pauseBtn");
  const scoreValueEl = document.getElementById("scoreValue");
  const multiplierBadgeEl = document.getElementById("multiplierBadge");
  const backToTitleBtn = document.getElementById("backToTitleBtn");
  const continueBtn = document.getElementById("continueBtn");
  const performanceModal = document.getElementById("performanceModal");
  const perfLevelBadge = document.getElementById("perfLevelBadge");
  const perfSummary = document.getElementById("perfSummary");
  const starsRow = document.getElementById("starsRow");
  const replayBtn = document.getElementById("replayBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const prepBanner = document.getElementById("prepBanner");
  const stormWarningBanner = document.getElementById("stormWarningBanner");
  const emergencyBanner = document.getElementById("emergencyBanner");
  const emergencyZoneNameEl = document.getElementById("emergencyZoneName");
  const emergencyTimerEl = document.getElementById("emergencyTimer");
  const prepGoalEl = document.getElementById("prepGoal");
  const prepTimerEl = document.getElementById("prepTimer");
  const timeExpiredModal = document.getElementById("timeExpiredModal");
  const retryExpiredBtn = document.getElementById("retryExpiredBtn");
  const zoneBar = document.getElementById("zoneBar");
  const zonePills = zoneBar.querySelectorAll(".zone-pill");
  const zoneNames = ["Village Zone", "Wildlife Zone", "Fishing Zone"];
  let selectedZoneFilter = 0;
  const saplingTray = document.getElementById("saplingTray");
  const saplingItem = document.getElementById("saplingItem");
  const plantBestBtn = document.getElementById("plantBestBtn");
  const resourceWarning = document.getElementById("resourceWarning");
  const saplingInventoryEl = document.getElementById("saplingInventory");
  const dragGhost = document.getElementById("dragGhost");

  let width = 0;
  let height = 0;
  let time = 0;
  let isPlaying = false;
  let isPaused = false;
  let coastHealth = 100;
  let shorelineHealth = 100;
  let waterLevel = 35;
  let lastWaterSoundLevel = 35;
  let waveTimeLeft = 60;
  let prepTimeLeft = 12;
  let lastPrepSecond = 12;
  let inPrepPhase = true;
  const requiredMangroves = 3;
  let emergencyActive = false;
  let emergencyTriggered = false;
  let emergencyTimeLeft = 8;
  let emergencyZoneIdx = 0;
  let waveGroupIndex = 1;
  const totalWaveGroups = 4;
  let groupCountdown = 3.5;
  let score = 0;
  let multiplier = 1.0;
  let currentLevel = 1;
  let levelCompleted = false;
  let saplingInventory = 4;
  let saplingSelected = true;
  let isDraggingSapling = false;
  let hoveredZone = null;
  let pointerPos = { x: -100, y: -100, active: false };

  // Scene entities
  const clouds = [];
  const birds = [];
  const mangroveZones = [];
  const houses = [];
  const palmTrees = [];
  const particles = [];
  const confirmations = [];
  const incomingWaves = [];
  const raindrops = [];
  const sandbanks = [];
  let sandShiftTimer = 0;
  let lightningAlpha = 0;
  let screenShakeTimer = 0;
  let waveSpawnTimer = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initEntities();
  }

  function initEntities() {
    clouds.length = 0;
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: (width / 6) * i + Math.random() * 80,
        y: height * (0.08 + Math.random() * 0.18),
        scale: 0.7 + Math.random() * 0.65,
        speed: 0.18 + Math.random() * 0.22,
      });
    }

    birds.length = 0;
    for (let i = 0; i < 7; i++) {
      birds.push({
        x: Math.random() * width,
        y: height * (0.12 + Math.random() * 0.22),
        speed: 0.6 + Math.random() * 0.65,
        wingPhase: Math.random() * Math.PI * 2,
        size: 7 + Math.random() * 5,
      });
    }

    // Three coastal houses with individual health bars
    houses.length = 0;
    const houseCount = 3;
    for (let i = 0; i < houseCount; i++) {
      const hx = width * (0.22 + i * 0.28);
      const hy = height * 0.73 + (i % 2 === 0 ? -6 : 6);
      houses.push({
        x: hx,
        y: hy,
        w: 60,
        h: 42,
        hp: 100,
        maxHp: 100,
        shakeTimer: 0,
        warningTimer: 0,
        roofColor: i % 2 === 0 ? "#d96b43" : "#c85a32",
        wallColor: "#fff3dc",
      });
    }

    // Swaying palm trees near houses
    palmTrees.length = 0;
    for (let i = 0; i < houseCount + 1; i++) {
      palmTrees.push({
        x: width * (0.1 + (i * 0.8) / houseCount),
        y: height * 0.74 + (Math.random() * 14 - 7),
        height: 68 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Moving sandbanks along the changing coastline
    sandbanks.length = 0;
    for (let i = 0; i < 3; i++) {
      sandbanks.push({
        x: width * (0.2 + i * 0.3),
        y: height * 0.59 + (i % 2 === 0 ? -6 : 6),
        rx: 65 + i * 10,
        ry: 14,
        phase: i * 2.1,
      });
    }

    // Multiple strategic mangrove planting zones (front-line + buffer row)
    const prevPlanted = mangroveZones.map((z) => z.planted);
    mangroveZones.length = 0;
    const frontCount = width < 650 ? 4 : 6;
    for (let i = 0; i < frontCount; i++) {
      const zx = width * (0.14 + (i * 0.72) / (frontCount - 1));
      const zy = height * 0.58 + Math.sin(i * 1.2) * 6;
      mangroveZones.push({
        x: zx,
        y: zy,
        baseX: zx,
        baseY: zy,
        altX: zx + (i % 2 === 0 ? 28 : -28),
        altY: zy + (i % 2 === 0 ? 12 : -10),
        useAlt: false,
        radius: 25,
        planted: prevPlanted[i] || false,
        unavailable: false,
        hp: 100,
        maxHp: 100,
        growth: prevPlanted[i] ? 1 : 0,
      });
    }
    const backCount = width < 650 ? 2 : 3;
    for (let i = 0; i < backCount; i++) {
      const zx = width * (0.26 + (i * 0.48) / Math.max(1, backCount - 1));
      const zy = height * 0.65;
      const idx = frontCount + i;
      mangroveZones.push({
        x: zx,
        y: zy,
        baseX: zx,
        baseY: zy,
        altX: zx + (i % 2 === 0 ? -24 : 24),
        altY: zy - 12,
        useAlt: false,
        radius: 24,
        planted: prevPlanted[idx] || false,
        unavailable: false,
        hp: 100,
        maxHp: 100,
        growth: prevPlanted[idx] ? 1 : 0,
      });
    }
    updateHud();
  }

  function updateHud() {
    const planted = mangroveZones.filter((z) => z.planted).length;
    mangroveCountEl.textContent = `${planted} / ${mangroveZones.length}`;
    if (houses.length > 0) {
      const avgHouseHp = houses.reduce((sum, h) => sum + h.hp, 0) / houses.length;
      coastHealth = Math.round((avgHouseHp + shorelineHealth) / 2);
      houses.forEach((h, idx) => {
        const bar = document.getElementById(`zoneBar${idx}`);
        const txt = document.getElementById(`zoneHp${idx}`);
        if (bar && txt) {
          bar.style.width = `${Math.max(0, h.hp)}%`;
          bar.style.background = h.hp > 60 ? "#22c55e" : h.hp > 30 ? "#f59e0b" : "#ef4444";
          txt.textContent = `${Math.round(h.hp)}%`;
        }
      });
    }
    coastHealthEl.textContent = `${Math.round(coastHealth)}%`;
    coastHealthBar.style.width = `${Math.max(0, coastHealth)}%`;
    coastHealthBar.style.background = coastHealth > 60 ? "#22c55e" : coastHealth > 30 ? "#f59e0b" : "#ef4444";
    waterLevelFill.style.width = `${Math.min(100, Math.max(0, waterLevel))}%`;
    waterWarningIcon.classList.toggle("hidden", waterLevel < 65);
    waveTimerEl.textContent = `${Math.max(0, Math.ceil(waveTimeLeft))}s`;
    waveGroupValueEl.textContent = `${Math.min(waveGroupIndex, totalWaveGroups)}/${totalWaveGroups}`;
    waveCountdownBadgeEl.textContent = isPaused ? "Paused" : `${Math.max(0, Math.ceil(groupCountdown))}s`;
    scoreValueEl.textContent = String(score);
    multiplierBadgeEl.textContent = `x${multiplier.toFixed(1)}`;
    saplingInventoryEl.textContent = String(saplingInventory);
    saplingItem.classList.toggle("empty", saplingInventory <= 0);
    saplingItem.classList.toggle("selected", saplingSelected && saplingInventory > 0);
    resourceWarning.classList.toggle("hidden", saplingInventory > 1);
    resourceWarning.textContent = saplingInventory === 0 ? "⚠ Out of Saplings!" : "⚠ Low Saplings!";
    continueBtn.classList.toggle("hidden", planted === 0 && waveTimeLeft > 0);
  }

  function updateSoundUI(playing) {
    soundToggle.setAttribute("aria-pressed", String(playing));
    soundIconOn.classList.toggle("hidden", !playing);
    soundIconOff.classList.toggle("hidden", playing);
    soundLabel.textContent = playing ? "Sound: On" : "Sound: Off";
  }

  // Event Listeners
  soundToggle.addEventListener("click", () => {
    const playing = window.tropicalAudio.toggle();
    updateSoundUI(playing);
    if (playing) window.tropicalAudio.playButtonClick();
  });

  startBtn.addEventListener("click", () => {
    isPlaying = true;
    titleOverlay.classList.add("hidden");
    gameHud.classList.remove("hidden");
    saplingTray.classList.remove("hidden");
    zoneBar.classList.remove("hidden");
    gameHint.classList.remove("hidden");
    canvas.classList.add("planting-cursor");

    if (!window.tropicalAudio.isPlaying) {
      window.tropicalAudio.start();
      updateSoundUI(true);
    }
    prepBanner.classList.toggle("hidden", !inPrepPhase);
    window.tropicalAudio.playButtonClick();
  });

  backToTitleBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    isPlaying = false;
    titleOverlay.classList.remove("hidden");
    gameHud.classList.add("hidden");
    saplingTray.classList.add("hidden");
    zoneBar.classList.add("hidden");
    gameHint.classList.add("hidden");
    canvas.classList.remove("planting-cursor");
  });

  function resetLevel(levelNum) {
    currentLevel = levelNum;
    levelCompleted = false;
    isPaused = false;
    pauseBtn.textContent = "Pause";
    waveTimeLeft = 60;
    prepTimeLeft = 12;
    lastPrepSecond = 12;
    inPrepPhase = true;
    emergencyActive = false;
    emergencyTriggered = false;
    emergencyTimeLeft = 8;
    emergencyBanner.classList.add("hidden");
    timeExpiredModal.classList.add("hidden");
    prepBanner.classList.toggle("hidden", !isPlaying);
    waveGroupIndex = 1;
    groupCountdown = 3.5;
    shorelineHealth = 100;
    waterLevel = 35;
    lastWaterSoundLevel = 35;
    saplingInventory = 4;
    incomingWaves.length = 0;
    performanceModal.classList.add("hidden");
    for (const z of mangroveZones) {
      z.planted = false;
      z.growth = 0;
    }
    for (const h of houses) {
      h.hp = 100;
      h.shakeTimer = 0;
      h.warningTimer = 0;
    }
    updateHud();
  }

  function showPerformanceScreen() {
    if (levelCompleted) return;
    levelCompleted = true;
    window.tropicalAudio.stormMode = false;
    window.tropicalAudio.playVictoryMusic();

    // Animated victory confetti/sparkle burst
    for (let i = 0; i < 36; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 4;
      particles.push({
        x: width / 2,
        y: height * 0.45,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 2,
        life: 1.4,
        color: ["#fbbf24", "#2ec4b6", "#ff7b54", "#22c55e"][i % 4],
        size: 4 + Math.random() * 4,
      });
    }

    const stars = coastHealth >= 80 ? 3 : coastHealth >= 50 ? 2 : 1;
    const housesIntact = houses.filter((h) => h.hp > 0).length;
    perfLevelBadge.textContent = `Level ${currentLevel} Complete`;
    perfSummary.textContent = `Score: ${score} • Houses Protected: ${housesIntact}/${houses.length} • Coastline Health: ${coastHealth}%`;

    const starEls = starsRow.querySelectorAll(".star-slot");
    starEls.forEach((el) => el.classList.remove("earned"));
    starEls.forEach((el, idx) => {
      if (idx < stars) {
        setTimeout(() => el.classList.add("earned"), 180 * (idx + 1));
      }
    });

    performanceModal.classList.remove("hidden");
  }

  zonePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      selectedZoneFilter = Number(pill.dataset.zone);
      zonePills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      window.tropicalAudio.playSelectSound();
    });
  });

  pauseBtn.addEventListener("click", () => {
    if (!isPlaying || levelCompleted) return;
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? "Resume" : "Pause";
    window.tropicalAudio.playButtonClick();
    updateHud();
  });

  retryExpiredBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    resetLevel(currentLevel);
  });

  replayBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    score = 0;
    multiplier = 1.0;
    resetLevel(currentLevel);
  });

  nextLevelBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    resetLevel(currentLevel + 1);
  });

  continueBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    resetLevel(currentLevel + 1);
  });

  howToPlayBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    howToPlayModal.classList.remove("hidden");
  });

  closeModalBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    howToPlayModal.classList.add("hidden");
  });

  modalGotItBtn.addEventListener("click", () => {
    window.tropicalAudio.playButtonClick();
    howToPlayModal.classList.add("hidden");
  });

  function findZoneAt(mx, my) {
    for (const zone of mangroveZones) {
      const dx = mx - zone.x;
      const dy = my - zone.y;
      if (dx * dx + dy * dy <= (zone.radius + 14) * (zone.radius + 14)) {
        return zone;
      }
    }
    return null;
  }

  function plantAtZone(zone) {
    if (!zone || zone.planted || zone.unavailable || saplingInventory <= 0) return false;
    zone.planted = true;
    zone.hp = 100;
    zone.growth = 0.05;
    saplingInventory -= 1;
    shorelineHealth = Math.min(100, shorelineHealth + 4);
    updateHud();

    window.tropicalAudio.playDigSound();
    setTimeout(() => window.tropicalAudio.playPlantSound(), 110);

    // Soil-digging & leaf-sparkle particles
    for (let i = 0; i < 14; i++) {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = 1.2 + Math.random() * 2.4;
      particles.push({
        x: zone.x + (Math.random() * 14 - 7),
        y: zone.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        color: i % 3 === 0 ? "#2a9d5c" : "#8d6e63",
        size: 3 + Math.random() * 3,
      });
    }

    // Visual confirmation & repair notification
    confirmations.push({
      x: zone.x,
      y: zone.y - 36,
      text: "✓ Mangrove Planted! (+4 Shore)",
      alpha: 1,
    });

    updateHud();
    return true;
  }

  // Sapling drag-and-drop & strategic placement
  saplingItem.addEventListener("pointerdown", (e) => {
    if (!isPlaying) return;
    if (saplingInventory <= 0) {
      window.tropicalAudio.playResourceExhaustedSound();
      return;
    }
    saplingSelected = true;
    isDraggingSapling = true;
    window.tropicalAudio.playSelectSound();
    dragGhost.style.left = `${e.clientX}px`;
    dragGhost.style.top = `${e.clientY}px`;
    dragGhost.classList.remove("hidden");
    updateHud();
  });

  plantBestBtn.addEventListener("click", () => {
    if (!isPlaying) return;
    if (saplingInventory <= 0) {
      window.tropicalAudio.playResourceExhaustedSound();
      return;
    }
    window.tropicalAudio.playSelectSound();
    const openZone = mangroveZones.find((z) => !z.planted);
    if (openZone) {
      plantAtZone(openZone);
    }
  });

  window.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    pointerPos = { x: mx, y: my, active: isPlaying && (isDraggingSapling || saplingSelected) };
    hoveredZone = isPlaying ? findZoneAt(mx, my) : null;

    if (!isDraggingSapling) return;
    dragGhost.style.left = `${e.clientX}px`;
    dragGhost.style.top = `${e.clientY}px`;
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDraggingSapling) return;
    isDraggingSapling = false;
    dragGhost.classList.add("hidden");
    const rect = canvas.getBoundingClientRect();
    const zone = findZoneAt(e.clientX - rect.left, e.clientY - rect.top);
    if (zone && !zone.planted && !zone.unavailable) {
      plantAtZone(zone);
    } else {
      window.tropicalAudio.playResourceExhaustedSound();
      confirmations.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 18,
        text: "✕ Invalid Location!",
        alpha: 0.95,
      });
    }
    hoveredZone = null;
  });

  canvas.addEventListener("click", (e) => {
    if (!isPlaying || !saplingSelected) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const zone = findZoneAt(mx, my);
    if (zone && !zone.planted && !zone.unavailable) {
      if (saplingInventory <= 0) {
        window.tropicalAudio.playResourceExhaustedSound();
        return;
      }
      plantAtZone(zone);
    } else if (saplingInventory > 0) {
      window.tropicalAudio.playResourceExhaustedSound();
      confirmations.push({
        x: mx,
        y: my - 18,
        text: "✕ Invalid Location!",
        alpha: 0.95,
      });
    }
  });

  // Drawing helpers
  function drawSky() {
    const storm = isPlaying && !inPrepPhase;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.55);
    skyGrad.addColorStop(0, storm ? "#1e3a5f" : "#4ea8de");
    skyGrad.addColorStop(0.55, storm ? "#3d5a80" : "#89d2dc");
    skyGrad.addColorStop(1, storm ? "#98c1d9" : "#ffe5b4");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height * 0.55);

    // Warm tropical sun
    const sunX = width * 0.82;
    const sunY = height * 0.16;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 110);
    sunGlow.addColorStop(0, "rgba(255, 248, 200, 0.95)");
    sunGlow.addColorStop(0.35, "rgba(255, 224, 130, 0.45)");
    sunGlow.addColorStop(1, "rgba(255, 224, 130, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawClouds() {
    const storm = isPlaying && !inPrepPhase;
    ctx.fillStyle = storm ? "rgba(71, 85, 105, 0.88)" : "rgba(255, 255, 255, 0.86)";
    for (const c of clouds) {
      c.x += c.speed * (storm ? 2.2 : 1);
      if (c.x - 100 > width) c.x = -120;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(26, -8, 32, 0, Math.PI * 2);
      ctx.arc(58, -2, 24, 0, Math.PI * 2);
      ctx.arc(30, 10, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBirds() {
    ctx.strokeStyle = "#1d3557";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    for (const b of birds) {
      b.x += b.speed;
      b.wingPhase += 0.12;
      if (b.x - 20 > width) {
        b.x = -20;
        b.y = height * (0.1 + Math.random() * 0.22);
      }

      const flap = Math.sin(b.wingPhase) * (b.size * 0.55);
      ctx.beginPath();
      ctx.moveTo(b.x - b.size, b.y + flap);
      ctx.quadraticCurveTo(b.x - b.size * 0.4, b.y - b.size * 0.4, b.x, b.y);
      ctx.quadraticCurveTo(b.x + b.size * 0.4, b.y - b.size * 0.4, b.x + b.size, b.y + flap);
      ctx.stroke();
    }
  }

  function getShoreY() {
    // Ocean rises slightly as waterLevel increases
    return height * (0.58 + (waterLevel - 35) * 0.0008);
  }

  function drawOcean() {
    const horizonY = height * 0.42;
    const shoreY = getShoreY() + 12;

    const oceanGrad = ctx.createLinearGradient(0, horizonY, 0, shoreY);
    oceanGrad.addColorStop(0, "#0077b6");
    oceanGrad.addColorStop(0.6, "#00b4d8");
    oceanGrad.addColorStop(1, "#48cae4");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, horizonY, width, shoreY - horizonY + 20);

    // Animated rolling wave lines
    for (let layer = 0; layer < 4; layer++) {
      const yBase = horizonY + 24 + layer * ((shoreY - horizonY) / 4.2);
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.018 + time * (1.2 + layer * 0.25) + layer) * (4 + layer * 1.5);
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 + layer * 0.12})`;
      ctx.lineWidth = 2 + layer * 0.5;
      ctx.stroke();
    }
  }

  function drawBeach() {
    const shoreY = getShoreY();

    // Wet sand near water
    ctx.beginPath();
    ctx.moveTo(0, shoreY);
    for (let x = 0; x <= width; x += 30) {
      const curve = Math.sin(x * 0.008 + time * 0.8) * 6;
      ctx.lineTo(x, shoreY + curve);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const sandGrad = ctx.createLinearGradient(0, shoreY, 0, height);
    sandGrad.addColorStop(0, "#e6c280");
    sandGrad.addColorStop(0.18, "#f5deb3");
    sandGrad.addColorStop(1, "#ebd09c");
    ctx.fillStyle = sandGrad;
    ctx.fill();

    // Gentle seafoam along shoreline
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const curve = Math.sin(x * 0.008 + time * 0.8) * 6;
      if (x === 0) ctx.moveTo(x, shoreY + curve);
      else ctx.lineTo(x, shoreY + curve);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Animated moving sandbanks
    for (const sb of sandbanks) {
      const sx = sb.x + Math.sin(time * 0.45 + sb.phase) * 28;
      const sy = shoreY + Math.cos(time * 0.6 + sb.phase) * 4;
      ctx.fillStyle = "rgba(235, 208, 156, 0.75)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, sb.rx, sb.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Narrow coastal channels leading toward each house
    for (const h of houses) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 180, 216, 0.42)";
      ctx.beginPath();
      ctx.moveTo(h.x - 18, shoreY - 2);
      ctx.lineTo(h.x + 18, shoreY - 2);
      ctx.lineTo(h.x + 10, h.y - h.h / 2);
      ctx.lineTo(h.x - 10, h.y - h.h / 2);
      ctx.closePath();
      ctx.fill();

      // Animated channel flow & entrance arrow
      const flowY = shoreY + ((time * 28) % Math.max(12, h.y - shoreY - 20));
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(h.x - 7, flowY);
      ctx.lineTo(h.x + 7, flowY);
      ctx.stroke();

      const arrowY = shoreY + 8 + Math.sin(time * 5) * 3;
      ctx.fillStyle = "rgba(255, 214, 102, 0.85)";
      ctx.beginPath();
      ctx.moveTo(h.x, arrowY + 7);
      ctx.lineTo(h.x - 5, arrowY);
      ctx.lineTo(h.x + 5, arrowY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Wooden bridges spanning the channels & connecting coastal zones
    for (let i = 0; i < houses.length - 1; i++) {
      const bx1 = houses[i].x + 36;
      const bx2 = houses[i + 1].x - 36;
      const by = height * 0.72;
      ctx.strokeStyle = "#8d6e63";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bx1, by);
      ctx.quadraticCurveTo((bx1 + bx2) / 2, by - 8, bx2, by);
      ctx.stroke();
    }

    // Wildlife Habitat (center zone) & animated crabs/herons
    if (houses[1]) {
      const wx = houses[1].x - 55;
      const wy = height * 0.69;
      ctx.fillStyle = "#40916c";
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.ellipse(wx + r * 6, wy, 2, 10, Math.sin(time * 2 + r) * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      // Animated crab scurrying
      const crabX = wx + Math.sin(time * 1.4) * 18;
      ctx.fillStyle = "#e76f51";
      ctx.beginPath();
      ctx.arc(crabX, wy + 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fishing Area (right zone) with wooden pier & bobbing boat
    if (houses[2]) {
      const fx = houses[2].x + 48;
      const fy = shoreY + 6;
      ctx.fillStyle = "#7f5539";
      ctx.fillRect(fx - 4, fy - 18, 8, 28);
      ctx.fillRect(fx - 14, fy - 18, 28, 5);
      // Bobbing fishing boat
      const boatY = fy - 24 + Math.sin(time * 2.2) * 2.5;
      ctx.fillStyle = "#e9c46a";
      ctx.beginPath();
      ctx.moveTo(fx - 14, boatY);
      ctx.lineTo(fx + 14, boatY);
      ctx.lineTo(fx + 9, boatY + 7);
      ctx.lineTo(fx - 9, boatY + 7);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawPalmTrees() {
    for (const p of palmTrees) {
      const sway = Math.sin(time * 1.3 + p.phase) * 5;
      const topX = p.x + sway;
      const topY = p.y - p.height;

      // Trunk
      ctx.strokeStyle = "#7f5539";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(p.x + sway * 0.4, p.y - p.height * 0.5, topX, topY);
      ctx.stroke();

      // Fronds
      ctx.fillStyle = "#2d8a4e";
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI + (i * Math.PI) / 4 + sway * 0.015;
        ctx.save();
        ctx.translate(topX, topY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawHouses() {
    for (const h of houses) {
      if (h.shakeTimer > 0) h.shakeTimer = Math.max(0, h.shakeTimer - 0.016);
      if (h.warningTimer > 0) h.warningTimer = Math.max(0, h.warningTimer - 0.016);

      const shakeX = h.shakeTimer > 0 ? Math.sin(time * 55) * 5 : 0;
      const hx = h.x + shakeX;

      // Shadow
      ctx.fillStyle = "rgba(11, 60, 73, 0.14)";
      ctx.beginPath();
      ctx.ellipse(hx, h.y + h.h * 0.5 + 4, h.w * 0.65, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Walls (flash red briefly when damaged)
      ctx.fillStyle = h.shakeTimer > 0 ? "#ffd6d6" : h.wallColor;
      ctx.fillRect(hx - h.w / 2, h.y - h.h / 2, h.w, h.h);

      // Roof
      ctx.fillStyle = h.roofColor;
      ctx.beginPath();
      ctx.moveTo(hx - h.w / 2 - 8, h.y - h.h / 2);
      ctx.lineTo(hx, h.y - h.h / 2 - 24);
      ctx.lineTo(hx + h.w / 2 + 8, h.y - h.h / 2);
      ctx.closePath();
      ctx.fill();

      // Door & warm window
      ctx.fillStyle = "#6f4e37";
      ctx.fillRect(hx - 8, h.y + 2, 14, h.h / 2 - 2);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(hx + 12, h.y - 6, 10, 10);

      // Individual House Health Bar
      const barW = 54;
      const barH = 7;
      const barX = hx - barW / 2;
      const barY = h.y - h.h / 2 - 36;
      const hpRatio = Math.max(0, h.hp / h.maxHp);

      ctx.fillStyle = "rgba(11, 60, 73, 0.55)";
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
      ctx.fillStyle = hpRatio > 0.6 ? "#22c55e" : hpRatio > 0.3 ? "#f59e0b" : "#ef4444";
      ctx.fillRect(barX, barY, barW * hpRatio, barH);

      // Warning icon when damaged, low health, or emergency target
      if (h.warningTimer > 0 || hpRatio <= 0.4 || (emergencyActive && houses.indexOf(h) === emergencyZoneIdx)) {
        const pulse = 0.7 + Math.sin(time * 8) * 0.3;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(hx, barY - 12, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("!", hx, barY - 8);
        ctx.restore();
      }
    }
  }

  function drawMangroveZones() {
    for (const z of mangroveZones) {
      if (!z.planted && z.unavailable) {
        // Temporarily unavailable zone indicator
        ctx.save();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.75)";
        ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.ellipse(z.x, z.y, z.radius, z.radius * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#475569";
        ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("✕", z.x, z.y + 4);
        ctx.restore();
      } else if (!z.planted) {
        // Green indicator for valid planting zones
        const isHovered = hoveredZone === z;
        const pulse = isHovered ? 0.98 : 0.6 + Math.sin(time * 3) * 0.25;
        ctx.save();
        ctx.strokeStyle = isHovered ? `rgba(34, 197, 94, ${pulse})` : `rgba(42, 157, 92, ${pulse})`;
        ctx.fillStyle = isHovered ? "rgba(34, 197, 94, 0.38)" : `rgba(46, 196, 182, ${pulse * 0.25})`;
        ctx.lineWidth = isHovered ? 3.2 : 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(z.x, z.y, z.radius * (isHovered ? 1.15 : 1), z.radius * 0.55 * (isHovered ? 1.15 : 1), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        z.growth = Math.min(1, z.growth + 0.03);
        // Gradual tree recovery animation
        if (isPlaying && !isPaused && z.hp < z.maxHp) {
          z.hp = Math.min(z.maxHp, z.hp + 0.025);
        }
        const s = z.growth;
        const hpRatio = z.hp / z.maxHp;

        // Mangrove prop roots
        ctx.strokeStyle = "#5c4033";
        ctx.lineWidth = 2.5;
        for (let r = -2; r <= 2; r++) {
          ctx.beginPath();
          ctx.moveTo(z.x, z.y - 16 * s);
          ctx.quadraticCurveTo(z.x + r * 7 * s, z.y - 4 * s, z.x + r * 9 * s, z.y + 6 * s);
          ctx.stroke();
        }

        // Lush or weakened mangrove canopy
        ctx.fillStyle = hpRatio > 0.5 ? "#1b7a43" : "#6b8e23";
        ctx.beginPath();
        ctx.arc(z.x, z.y - 22 * s, 18 * s, 0, Math.PI * 2);
        ctx.arc(z.x - 12 * s, z.y - 16 * s, 13 * s, 0, Math.PI * 2);
        ctx.arc(z.x + 12 * s, z.y - 16 * s, 13 * s, 0, Math.PI * 2);
        ctx.fill();

        // Mangrove health indicator & damaged-tree icon
        if (hpRatio < 1) {
          const bw = 32;
          const bx = z.x - bw / 2;
          const by = z.y - 44 * s;
          ctx.fillStyle = "rgba(11, 60, 73, 0.55)";
          ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
          ctx.fillStyle = hpRatio > 0.5 ? "#22c55e" : "#f59e0b";
          ctx.fillRect(bx, by, bw * hpRatio, 4);
          if (hpRatio <= 0.5) {
            ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
            ctx.textAlign = "center";
            ctx.fillText("🩹", z.x, by - 4);
          }
        }
      }
    }
  }

  function drawEffects() {
    // Soil-digging & leaf particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 0.028;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating visual confirmations
    ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    for (let i = confirmations.length - 1; i >= 0; i--) {
      const c = confirmations[i];
      c.y -= 0.7;
      c.alpha -= 0.016;
      if (c.alpha <= 0) {
        confirmations.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, c.alpha);
      ctx.fillStyle = "#0b3c49";
      ctx.fillText(c.text, c.x + 1, c.y + 1);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(c.text, c.x, c.y);
    }
    ctx.globalAlpha = 1;

    // Red indicator when hovering an invalid location while placing a sapling
    if (pointerPos.active && saplingInventory > 0 && (!hoveredZone || hoveredZone.planted)) {
      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
      ctx.fillStyle = "rgba(239, 68, 68, 0.18)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pointerPos.x, pointerPos.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function spawnIncomingWave() {
    const dirs = ["left", "right", "diagonal-left", "diagonal-right"];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    const baseSpeed = 1.45 + Math.random() * 0.55;

    let x = width * (0.2 + Math.random() * 0.6);
    let y = height * 0.43;
    let vx = 0;
    let vy = baseSpeed;

    if (dir === "left") {
      x = width * 0.08;
      y = height * (0.46 + Math.random() * 0.08);
      vx = baseSpeed * 0.72;
      vy = baseSpeed * 0.68;
    } else if (dir === "right") {
      x = width * 0.92;
      y = height * (0.46 + Math.random() * 0.08);
      vx = -baseSpeed * 0.72;
      vy = baseSpeed * 0.68;
    } else if (dir === "diagonal-left") {
      x = width * (0.18 + Math.random() * 0.25);
      vx = baseSpeed * 0.45;
      vy = baseSpeed * 0.88;
    } else {
      x = width * (0.57 + Math.random() * 0.25);
      vx = -baseSpeed * 0.45;
      vy = baseSpeed * 0.88;
    }

    const isStormWave = Math.random() < 0.45;
    incomingWaves.push({
      x,
      y,
      vx,
      vy,
      angle: Math.atan2(vy, vx),
      width: isStormWave ? 112 + Math.random() * 20 : 68 + Math.random() * 26,
      amplitude: isStormWave ? 1.9 : 1.25,
      isStormWave,
      slowed: false,
      alpha: 0.94,
      trail: [],
    });
  }

  function updateAndDrawIncomingWaves() {
    if (isPlaying && !isPaused && !levelCompleted) {
      if (inPrepPhase) {
        const plantedCount = mangroveZones.filter((z) => z.planted).length;
        const remainingNeeded = Math.max(0, requiredMangroves - plantedCount);
        prepGoalEl.textContent = String(remainingNeeded);
        prepTimerEl.textContent = `${Math.max(0, Math.ceil(prepTimeLeft))}s`;

        if (plantedCount >= requiredMangroves) {
          inPrepPhase = false;
          window.tropicalAudio.stormMode = true;
          prepBanner.classList.add("hidden");
          stormWarningBanner.classList.remove("hidden");
          window.tropicalAudio.playStormAlarmSound();
          setTimeout(() => stormWarningBanner.classList.add("hidden"), 3200);
          confirmations.push({
            x: width / 2,
            y: height * 0.42,
            text: "Defenses Ready! Storm Approaching",
            alpha: 1.2,
          });
        } else {
          prepTimeLeft -= 0.016;
          const sec = Math.ceil(prepTimeLeft);
          if (sec !== lastPrepSecond && sec > 0) {
            lastPrepSecond = sec;
            if (sec <= 3) window.tropicalAudio.playWarningBeep();
            else window.tropicalAudio.playTickSound();
          }
          if (prepTimeLeft <= 0) {
            isPaused = true;
            window.tropicalAudio.playWarningBeep();
            prepBanner.classList.add("hidden");
            timeExpiredModal.classList.remove("hidden");
          }
        }
      } else {
        groupCountdown -= 0.016;
        if (groupCountdown <= 0) {
          groupCountdown = 3.2;
          if (waveGroupIndex <= totalWaveGroups) {
            window.tropicalAudio.playRapidWarningSound();
            window.tropicalAudio.playStormSurgeSound();
            window.tropicalAudio.playThunderSound();
            lightningAlpha = 0.42;
            for (let g = 0; g < 3; g++) {
              spawnIncomingWave();
            }
            waveGroupIndex = Math.min(totalWaveGroups, waveGroupIndex + 1);
          }
        }
      }
    }

    const houseLineY = height * 0.72;

    for (let i = incomingWaves.length - 1; i >= 0; i--) {
      const w = incomingWaves[i];
      if (!isPaused) {
        w.trail.push({ x: w.x, y: w.y });
        if (w.trail.length > 6) w.trail.shift();
        w.x += w.vx;
        w.y += w.vy;
      }

      // Check collision with planted mangrove barriers
      if (!w.slowed) {
        for (const z of mangroveZones) {
          if (z.planted && Math.abs(w.x - z.x) < w.width * 0.65 && Math.abs(w.y - z.y) < 18) {
            w.slowed = true;
            w.vx *= 0.32;
            w.vy *= 0.32;
            w.amplitude = 0.45;
            if (w.isStormWave) {
              window.tropicalAudio.playStrongSplashSound();
              screenShakeTimer = 0.2;
            } else {
              window.tropicalAudio.playSplashSound();
            }
            window.tropicalAudio.playWaveBlockSound();

            // Weaken mangrove after repeated wave attacks
            z.hp -= w.isStormWave ? 35 : 20;
            if (z.hp <= 0) {
              z.planted = false;
              z.growth = 0;
              z.hp = 100;
              confirmations.push({
                x: z.x,
                y: z.y - 24,
                text: "Tree Lost! Replant",
                alpha: 1.1,
              });
              updateHud();
            }

            // Water splash droplets
            for (let p = 0; p < 10; p++) {
              const angle = -Math.PI + Math.random() * Math.PI;
              const spd = 1 + Math.random() * 2;
              particles.push({
                x: w.x + (Math.random() * 20 - 10),
                y: w.y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 0.6,
                life: 0.9,
                color: "#caf0f8",
                size: 2.5 + Math.random() * 2.5,
              });
            }

            // Floating protection score indicator, multiplier & defense bonus
            const gained = Math.round(15 * multiplier);
            score += gained;
            multiplier = Math.min(4.0, multiplier + 0.5);
            updateHud();
            confirmations.push({
              x: z.x,
              y: z.y - 42,
              text: `+${gained} Defense Bonus! (x${multiplier.toFixed(1)})`,
              alpha: 1,
            });
            break;
          }
        }
      }

      if (w.slowed) {
        w.alpha -= 0.012;
      }

      // Animated wave trail
      if (w.trail && w.trail.length > 1) {
        for (let t = 0; t < w.trail.length; t++) {
          const pt = w.trail[t];
          ctx.save();
          ctx.globalAlpha = ((t + 1) / w.trail.length) * 0.25 * w.alpha;
          ctx.fillStyle = "#90e0ef";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw animated wave crest oriented perpendicular to movement
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle - Math.PI / 2);
      ctx.globalAlpha = Math.max(0, w.alpha);
      ctx.strokeStyle = w.slowed ? "#90e0ef" : "#ffffff";
      ctx.lineWidth = w.slowed ? 2.2 : 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      const half = w.width / 2;
      for (let dx = -half; dx <= half; dx += 8) {
        const wy = Math.sin(dx * 0.14 + time * 5) * (4 * w.amplitude);
        if (dx === -half) ctx.moveTo(dx, wy);
        else ctx.lineTo(dx, wy);
      }
      ctx.stroke();

      // Animated directional arrow & speed indicator ahead of unblocked waves
      if (!w.slowed) {
        const arrowOffset = 18 + Math.sin(time * 7) * 4;
        ctx.fillStyle = "rgba(255, 214, 102, 0.92)";
        ctx.beginPath();
        ctx.moveTo(0, arrowOffset + 9);
        ctx.lineTo(-7, arrowOffset);
        ctx.lineTo(7, arrowOffset);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(w.isStormWave ? "⚠️ STRONG" : "⚡", 0, -10);
      }
      ctx.restore();

      // Remove faded or shoreline-reaching waves
      if (w.alpha <= 0 || w.y >= houseLineY) {
        if (!w.slowed && isPlaying && w.y >= houseLineY && houses.length > 0) {
          // Find nearest house to this wave
          let nearest = houses[0];
          let minDist = Math.abs(w.x - houses[0].x);
          for (const h of houses) {
            const d = Math.abs(w.x - h.x);
            if (d < minDist) {
              minDist = d;
              nearest = h;
            }
          }
          const coverage = mangroveZones.filter((z) => z.planted).length / Math.max(1, mangroveZones.length);
          const baseDmg = w.isStormWave ? 22 : 14;
          const damage = Math.max(4, Math.round(baseDmg * (1 - coverage * 0.65)));

          const nearestIdx = houses.indexOf(nearest);
          nearest.hp = Math.max(0, nearest.hp - damage);
          shorelineHealth = Math.max(0, shorelineHealth - Math.round(damage * 0.7));
          nearest.shakeTimer = w.isStormWave ? 0.65 : 0.45;
          nearest.warningTimer = 1.8;
          if (w.isStormWave) screenShakeTimer = 0.35;
          multiplier = 1.0;
          if (w.isStormWave) window.tropicalAudio.playStrongSplashSound();
          window.tropicalAudio.playWaveHitHouseSound();
          if (nearestIdx >= 0) window.tropicalAudio.playZoneWarningSound(nearestIdx);

          confirmations.push({
            x: nearest.x,
            y: nearest.y - 46,
            text: `-${damage} HP`,
            alpha: 1.1,
          });
          updateHud();
        }
        incomingWaves.splice(i, 1);
      }
    }

    // Emergency countdown & vulnerable zone prioritization
    if (isPlaying && !isPaused && !inPrepPhase && !levelCompleted) {
      if (!emergencyTriggered && waveTimeLeft <= 38) {
        emergencyTriggered = true;
        emergencyActive = true;
        emergencyTimeLeft = 8;
        // Identify most damaged house/zone
        let minHp = Infinity;
        houses.forEach((h, idx) => {
          if (h.hp < minHp) {
            minHp = h.hp;
            emergencyZoneIdx = idx;
          }
        });
        saplingInventory = Math.min(4, saplingInventory + 2);
        emergencyZoneNameEl.textContent = zoneNames[emergencyZoneIdx] || "Shoreline";
        emergencyBanner.classList.remove("hidden");
        window.tropicalAudio.playEmergencySiren();
        updateHud();
      }

      if (emergencyActive) {
        emergencyTimeLeft -= 0.016;
        emergencyTimerEl.textContent = `${Math.max(0, Math.ceil(emergencyTimeLeft))}s`;
        if (emergencyTimeLeft <= 0) {
          emergencyActive = false;
          emergencyBanner.classList.add("hidden");
          confirmations.push({
            x: width / 2,
            y: height * 0.42,
            text: "✓ Emergency Survived!",
            alpha: 1.2,
          });
        }
      }
    }

    // Countdown timer, rising water, & shifting sandbanks during active play
    if (isPlaying && !isPaused && waveTimeLeft > 0 && !levelCompleted) {
      sandShiftTimer += 0.016;
      if (sandShiftTimer >= 9.0) {
        sandShiftTimer = 0;
        window.tropicalAudio.playSandShiftSound();
        for (const z of mangroveZones) {
          z.unavailable = false;
          if (!z.planted) {
            z.useAlt = !z.useAlt;
            z.x = z.useAlt ? z.altX : z.baseX;
            z.y = z.useAlt ? z.altY : z.baseY;
          }
        }
        const unplanted = mangroveZones.filter((z) => !z.planted);
        if (unplanted.length > 2) {
          const pick = unplanted[Math.floor(Math.random() * unplanted.length)];
          pick.unavailable = true;
        }
      }
      waveTimeLeft = Math.max(0, waveTimeLeft - 0.016);
      const plantedCount = mangroveZones.filter((z) => z.planted).length;
      const riseRate = Math.max(0.25, 0.95 - plantedCount * 0.1);
      waterLevel = Math.min(95, waterLevel + riseRate * 0.016);

      if (waterLevel - lastWaterSoundLevel >= 12) {
        lastWaterSoundLevel = waterLevel;
        window.tropicalAudio.playRisingWaterSound();
      }

      updateHud();
      if (waveTimeLeft === 0) {
        showPerformanceScreen();
      }
    }
  }

  function animate() {
    time += 0.016;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    if (screenShakeTimer > 0) {
      screenShakeTimer = Math.max(0, screenShakeTimer - 0.016);
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    drawSky();
    drawClouds();
    drawBirds();
    drawOcean();
    drawBeach();
    updateAndDrawIncomingWaves();
    drawMangroveZones();
    drawPalmTrees();
    drawHouses();
    // Highlight selected zone on the interactive coastline map
    if (isPlaying && houses[selectedZoneFilter]) {
      const hz = houses[selectedZoneFilter];
      ctx.save();
      ctx.strokeStyle = "rgba(46, 196, 182, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(hz.x, hz.y - 10, 56, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawEffects();

    // Heavy storm rainfall, wind, & lightning flash during active storm
    if (isPlaying && !isPaused && !levelCompleted && !inPrepPhase) {
      if (raindrops.length < 110) {
        raindrops.push({
          x: Math.random() * width,
          y: -10,
          len: 14 + Math.random() * 12,
          speed: 9 + Math.random() * 5,
        });
      }
      ctx.save();
      ctx.strokeStyle = "rgba(202, 240, 248, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = raindrops.length - 1; i >= 0; i--) {
        const r = raindrops[i];
        r.x -= 3.6; // Strong wind slant
        r.y += r.speed;
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 5, r.y + r.len);
        if (r.y > height) {
          r.y = -10;
          r.x = Math.random() * width;
        }
      }
      ctx.stroke();
      ctx.restore();

      if (lightningAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${lightningAlpha})`;
        ctx.fillRect(0, 0, width, height);
        lightningAlpha = Math.max(0, lightningAlpha - 0.025);
      }
    }

    ctx.restore();
    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
})();
