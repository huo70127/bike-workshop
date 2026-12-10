(() => {
  const W = 1200;
  const H = 460;
  const SPIN_MS = 5400;
  const SPIN_RAMP_MS = 900;
  const COAST_MS = 2100;
  const PEDAL_SPEED = 3 * Art.tau / (SPIN_MS - SPIN_RAMP_MS / 2);
  const RIDE_SETUP_MS = 1650;
  const RIDE_MS = 4100;
  const CAM = { x: 0, y: Art.ground, zoom: 1.32 };
  const START_X = 285;
  const REPAIR_SCALE = .88;
  const GATE_X = 1047;
  const RIDE_SCALE = .53;
  const RIDE_GROUND_Y = 414;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const modelX = (Art.rear.x + Art.front.x) / 2;
  const idleAngles = () => ({ crank: 0, cog: 0, rear: 0, front: 0, chain: 0 });

  const byId = (id) => document.getElementById(id);
  const scene = byId("scene");
  const street = byId("street");
  const ctx = street.getContext("2d");
  const target = byId("target");
  const spin = byId("spin");
  const go = byId("go");
  const replay = byId("replay");
  const sound = byId("sound");
  const observe = byId("observe");
  const observeText = byId("observe-text");
  const preview = byId("drag-preview");
  const parts = [...document.querySelectorAll(".part")];
  const steps = [...document.querySelectorAll(".progress li")];
  // Coordinates here refer to the bundled street's gate and road.
  const scenery = new Image();
  scenery.onload = () => render(performance.now());
  scenery.src = "assets/street.jpg";
  const prototype = new Image();
  prototype.onload = scenery.onload;
  prototype.src = "assets/bike-prototype.jpg";

  const instructions = {
    crank: ["装上牙盘", "把橙色脚踏拖到车架下面。", "hand"],
    testCrank: ["牙盘装好啦！", "转几圈，看看哪里在动。", "turn"],
    cog: ["装上小飞轮", "把小齿轮拖到后轮中间。", "hand"],
    testBefore: ["试转一下", "看一看，这次后轮会转吗？", "eye"],
    chain: ["脚踏转了，后轮为什么没转？", "想一想。再把链条套上两个齿轮。", "eye"],
    testAfter: ["链条装好啦！", "再转一次，看看后轮。", "turn"],
    ready: ["后轮也跟着转啦！", "修好啦，骑去幼儿园吧。", "check"],
    riding: ["骑去幼儿园", "车轮落地，准备出发。", "bike"],
    arrived: ["童车修好啦！", "脚踏带着链条走，后轮就转起来了。", "check"],
  };
  const slots = {
    crank: { x: Art.crank.x, y: Art.crank.y, width: 145, height: 128, name: "牙盘" },
    cog: { x: Art.cog.x, y: Art.cog.y, width: 111, height: 110, name: "飞轮" },
    chain: { x: (Art.cog.x + Art.crank.x) / 2, y: 318, width: 282, height: 124, name: "链条" },
  };
  const check = '<svg class="icon" aria-hidden="true"><use href="#icon-check"/></svg>';
  const installed = new Set();
  let colorIndex = 0;
  let phase = "crank";
  let angles = idleAngles();
  let selection = null;
  let drag = null;
  let returnAnimation = null;
  let activity = null;
  let snap = null;
  let frame = 0;
  let enabledSound = true;
  let audio = null;

  function openAudio() {
    if (!enabledSound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!audio) audio = new Audio();
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch {
      // Visual feedback always remains available.
    }
  }

  function tone(frequency, delay, length, type, volume) {
    if (!enabledSound || audio?.state !== "running") return;
    const at = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    if (type === "triangle") oscillator.frequency.exponentialRampToValueAtTime(frequency * .57, at + length);
    envelope.gain.setValueAtTime(.001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + .011);
    envelope.gain.exponentialRampToValueAtTime(.001, at + length);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  function playSnap() {
    if (!enabledSound || !audio) return;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * .11), audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) {
      const time = i / audio.sampleRate;
      const secondTap = Math.max(0, time - .026);
      const first = Math.min(1, time / .002) * Math.exp(-time / .015);
      const second = Math.min(1, secondTap / .002) * Math.exp(-secondTap / .012);
      samples[i] = (Math.random() * 2 - 1) * (.29 * first + .17 * second);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    filter.Q.value = .5;
    source.connect(filter).connect(audio.destination);
    source.start();
    tone(215, 0, .1, "triangle", .11);
  }

  function syncUI() {
    const slot = slots[phase];
    const [title, caption, icon] = instructions[phase];
    const rolling = phase === "riding" && activity.rolling;
    const testing = activity?.type === "spin";
    const canSpin = ["testCrank", "testBefore", "chain", "testAfter", "ready"].includes(phase);
    byId("instruction-title").textContent = title;
    byId("instruction-text").textContent = rolling ? "看，前轮和后轮都在转！" : caption;
    byId("tip-icon").setAttribute("href", "#icon-" + icon);
    byId("action").hidden = !canSpin;
    observe.hidden = !testing;
    observeText.textContent = testing && activity.coasting ? "脚踏停了，后轮还在转" : "看看后轮";
    byId("arrival").hidden = phase !== "arrived";
    const sceneLabel = { riding: "上学路上", arrived: "幼儿园" };
    byId("scene-label").textContent = sceneLabel[phase] || "修理区";
    spin.disabled = testing || !!drag;
    go.hidden = phase !== "ready";
    go.disabled = testing;
    target.hidden = !slot || testing;
    if (slot) target.setAttribute("aria-label", slot.name + "安装位置");
    parts.forEach((button) => {
      const part = button.dataset.part;
      const isInstalled = installed.has(part);
      const current = phase === part;
      button.hidden = !current && !isInstalled;
      button.disabled = !current || testing;
      button.classList.toggle("installed", isInstalled);
      button.querySelector(".part-check").hidden = !isInstalled;
      button.setAttribute("aria-label", slots[part].name + (isInstalled ? "，已安装" : ""));
      button.setAttribute("aria-pressed", String(selection === part));
    });
    const currentStep = phase === "crank" || phase === "testCrank" ? 0
      : phase === "cog" || phase === "testBefore" ? 1
      : phase === "chain" || phase === "testAfter" ? 2 : 3;
    steps.forEach((step, index) => {
      const done = index < currentStep;
      step.classList.toggle("done", done);
      if (index === currentStep) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
      const badge = step.querySelector("span");
      const badgeContent = done ? check : String(index + 1);
      if (badge.innerHTML !== badgeContent) badge.innerHTML = badgeContent;
    });
    const bikeName = Art.bikeColors[colorIndex].name + "童车";
    street.setAttribute("aria-label", phase === "arrived" ? bikeName + "停在幼儿园校门前"
      : phase === "riding" ? bikeName + "沿路骑向幼儿园" : "支架上的" + bikeName + "，两只轮胎悬空");
  }

  const clamp = (progress) => Math.max(0, Math.min(1, progress));
  const ease = (progress) => progress * progress * (3 - 2 * progress);

  function cameraPoint(x, y, zoom) {
    return { x: CAM.x + (x - CAM.x) * zoom, y: CAM.y + (y - CAM.y) * zoom };
  }

  function render(now) {
    const box = street.getBoundingClientRect();
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(box.width * density));
    const height = Math.max(1, Math.round(box.height * density));
    if (street.width !== width || street.height !== height) {
      street.width = width;
      street.height = height;
    }
    let zoom = CAM.zoom;
    let fold = 0;
    let drop = 0;
    let bikeX = START_X;
    let bikeY = Art.ground;
    let bikeScale = REPAIR_SCALE;
    if (activity?.type === "ride" || phase === "arrived") {
      const elapsed = phase === "arrived" ? RIDE_SETUP_MS + RIDE_MS : now - activity.start;
      const setup = clamp(elapsed / RIDE_SETUP_MS);
      const pullback = ease(setup);
      const roll = ease(clamp((elapsed - RIDE_SETUP_MS) / RIDE_MS));
      zoom = reduceMotion.matches ? 1 : CAM.zoom + (1 - CAM.zoom) * pullback;
      fold = ease(clamp(setup / .58));
      drop = (Art.ground - Art.rear.y - Art.rear.r) * ease(clamp((setup - .1) / .58));
      bikeX = START_X + (GATE_X - START_X) * roll;
      bikeY = Art.ground + (RIDE_GROUND_Y - Art.ground) * pullback;
      bikeScale = REPAIR_SCALE + (RIDE_SCALE - REPAIR_SCALE) * pullback;
    }

    ctx.setTransform(width / W, 0, 0, height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(CAM.x, CAM.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-CAM.x, -CAM.y);
    if (scenery.complete && scenery.naturalWidth) {
      const crop = scenery.naturalHeight / 16;
      ctx.drawImage(scenery, 0, crop, scenery.naturalWidth, scenery.naturalHeight - crop, 0, 0, W, H);
    }
    ctx.translate(bikeX, bikeY);
    ctx.scale(bikeScale, bikeScale);
    ctx.translate(-modelX, -Art.ground);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    Art.bike(ctx, {
      color: Art.bikeColors[colorIndex],
      prototype: colorIndex === 0 && prototype.complete && prototype.naturalWidth ? prototype : null,
      drop, fold, installed, angles,
      target: target.hidden ? null : phase,
      selected: !!selection || !!drag?.moved,
      moving: installed.has("chain") && ((activity?.type === "spin" && !activity.coasting) || !!activity?.rolling),
      snap: snap && { ...snap, progress: clamp((now - snap.start) / 540) },
    });
    ctx.restore();

    if (!target.hidden) {
      const slot = slots[phase];
      const worldX = START_X + (slot.x - modelX) * REPAIR_SCALE;
      const worldY = Art.ground + (slot.y - Art.ground) * REPAIR_SCALE;
      const point = cameraPoint(worldX, worldY, zoom);
      target.style.left = point.x / W * 100 + "%";
      target.style.top = point.y / H * 100 + "%";
      target.style.width = slot.width * REPAIR_SCALE * zoom / W * 100 + "%";
      target.style.height = slot.height * REPAIR_SCALE * zoom / H * 100 + "%";
    }
  }

  function tick(now) {
    frame = 0;
    if (activity?.type === "spin") {
      const { start, initial, connected, next } = activity;
      const elapsed = Math.max(0, now - start);
      const pedaling = Math.min(SPIN_MS, elapsed);
      const ramp = Math.min(pedaling, SPIN_RAMP_MS);
      const pedal = PEDAL_SPEED * (pedaling - ramp + ramp * ramp / (2 * SPIN_RAMP_MS));
      angles.crank = initial.crank + pedal;
      if (connected) {
        const travel = pedal * Art.crank.r;
        const coast = clamp((elapsed - SPIN_MS) / COAST_MS);
        const rearSpeed = PEDAL_SPEED * Art.crank.r / Art.cog.r;
        // The freewheel lets the rear hub keep spinning while the drivetrain rests.
        const coastAngle = rearSpeed * COAST_MS * coast * (1 - coast / 2);
        angles.chain = initial.chain + travel;
        angles.cog = initial.cog + travel / Art.cog.r;
        angles.rear = initial.rear + travel / Art.cog.r + coastAngle;
        if (coast > 0 && !activity.coasting) {
          activity.coasting = true;
          syncUI();
        }
      }
      if (elapsed >= SPIN_MS + (connected ? COAST_MS : 0)) {
        activity = null;
        phase = next;
        syncUI();
      }
    } else if (activity?.type === "ride") {
      const { start, initial } = activity;
      const progress = clamp((now - start - RIDE_SETUP_MS) / RIDE_MS);
      const distance = (GATE_X - START_X) * ease(progress);
      const tire = distance / (Art.rear.r * RIDE_SCALE);
      if (progress > 0 && !activity.rolling) {
        activity.rolling = true;
        syncUI();
      }
      angles.front = initial.front + tire;
      angles.rear = initial.rear + tire;
      angles.cog = initial.cog + tire;
      angles.chain = initial.chain + tire * Art.cog.r;
      angles.crank = initial.crank + tire * Art.cog.r / Art.crank.r;
      if (progress === 1) {
        activity = null;
        phase = "arrived";
        tone(523, 0, .27, "sine", .07);
        tone(659, .10, .27, "sine", .07);
        tone(784, .20, .36, "sine", .07);
        syncUI();
        replay.focus({ preventScroll: true });
      }
    }
    if (snap && now >= snap.start + 540) snap = null;
    render(now);
    if (activity || snap) queueFrame();
  }

  function queueFrame() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function reset() {
    installed.clear();
    cancelReturn();
    phase = "crank";
    angles = idleAngles();
    selection = null;
    drag = null;
    activity = null;
    snap = null;
    syncUI();
    render(performance.now());
  }

  function install(part) {
    if (part !== phase || activity) return;
    openAudio();
    installed.add(part);
    phase = { crank: "testCrank", cog: "testBefore", chain: "testAfter" }[part];
    selection = null;
    snap = { ...slots[part], start: performance.now() };
    playSnap();
    syncUI();
    queueFrame();
  }

  function select(part) {
    if (part !== phase || activity) return;
    selection = selection === part ? null : part;
    syncUI();
    render(performance.now());
  }

  function movePreview(x, y) {
    preview.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }

  function nearSlot(x, y) {
    const box = target.getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }

  function cancelReturn() {
    if (returnAnimation) {
      returnAnimation.cancel();
      returnAnimation = null;
    }
    preview.hidden = true;
  }

  function finishDrag(shouldInstall, shouldReturn) {
    const { id, button, part, moved } = drag;
    drag = null;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    button.classList.remove("dragging");
    if (!shouldInstall && shouldReturn && moved && !reduceMotion.matches) {
      const box = button.querySelector("canvas").getBoundingClientRect();
      const from = preview.style.transform;
      movePreview(box.left + box.width / 2, box.top + box.height / 2);
      returnAnimation = preview.animate([
        { transform: from, opacity: 1 },
        { transform: preview.style.transform + " scale(.64)", opacity: .15 },
      ], { duration: 270, easing: "ease-out" });
      returnAnimation.onfinish = () => {
        returnAnimation = null;
        preview.hidden = true;
      };
    } else {
      preview.hidden = true;
    }
    if (shouldInstall) install(part);
    else if (!moved && !shouldReturn) select(part);
    else {
      selection = null;
      syncUI();
      render(performance.now());
    }
  }

  parts.forEach((button) => {
    const part = button.dataset.part;
    Art.drawPart(button.querySelector("canvas"), part);
    button.addEventListener("pointerdown", (event) => {
      if (button.disabled || drag || event.button !== 0 || !event.isPrimary) return;
      cancelReturn();
      openAudio();
      drag = { id: event.pointerId, button, part, x: event.clientX, y: event.clientY, moved: false };
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      if (!drag.moved) {
        drag.moved = true;
        selection = part;
        button.classList.add("dragging");
        Art.drawPart(preview, part);
        preview.hidden = false;
        syncUI();
        render(performance.now());
      }
      movePreview(event.clientX, event.clientY);
      if (nearSlot(event.clientX, event.clientY)) finishDrag(true, false);
    });
    button.addEventListener("pointerup", (event) => {
      if (drag?.id !== event.pointerId) return;
      finishDrag(drag.moved && nearSlot(event.clientX, event.clientY), drag.moved);
    });
    for (const type of ["pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, (event) => {
        if (drag?.id === event.pointerId) finishDrag(false, true);
      });
    }
    button.addEventListener("click", (event) => {
      if (event.detail === 0) select(part);
    });
  });

  function onPress(button, action) {
    button.addEventListener("click", action);
    button.addEventListener("touchend", (event) => {
      const touch = event.changedTouches[0];
      if (!touch || button.disabled || event.touches.length > 0) return;
      const hit = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!button.contains(hit)) return;
      event.preventDefault();
      action();
    }, { passive: false });
  }

  onPress(target, () => {
    if (selection !== phase) return;
    install(phase);
  });
  onPress(spin, () => {
    const next = { testCrank: "cog", testBefore: "chain", chain: "chain", testAfter: "ready", ready: "ready" }[phase];
    if (!next || activity || drag) return;
    openAudio();
    selection = null;
    activity = { type: "spin", start: performance.now(), initial: { ...angles }, connected: installed.has("chain"), next };
    syncUI();
    queueFrame();
  });
  onPress(go, () => {
    if (phase !== "ready" || activity) return;
    openAudio();
    phase = "riding";
    activity = { type: "ride", start: performance.now(), initial: { ...angles } };
    syncUI();
    queueFrame();
  });
  onPress(replay, () => {
    if (phase !== "arrived") return;
    colorIndex = (colorIndex + 1) % Art.bikeColors.length;
    reset();
    parts[0].focus({ preventScroll: true });
  });
  onPress(sound, () => {
    enabledSound = !enabledSound;
    sound.setAttribute("aria-pressed", String(enabledSound));
    sound.querySelector("span").textContent = enabledSound ? "声音开" : "声音关";
    if (enabledSound) openAudio();
  });
  new ResizeObserver(() => render(performance.now())).observe(scene);
  reset();
})();
