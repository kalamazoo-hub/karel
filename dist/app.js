(() => {
  "use strict";

  const DIRS = [
    { name: "EST", short: "E", dx: 1, dy: 0, angle: 0 },
    { name: "SUD", short: "S", dx: 0, dy: 1, angle: Math.PI / 2 },
    { name: "OVEST", short: "O", dx: -1, dy: 0, angle: Math.PI },
    { name: "NORD", short: "N", dx: 0, dy: -1, angle: -Math.PI / 2 }
  ];
  const COMMAND_GLYPHS = { forward: "↑", backward: "↓", left: "↶", right: "↷" };

  const state = {
    width: 8,
    height: 8,
    cells: [],
    expanded: [],
    robot: { x: 0, y: 0, dir: 0 },
    trail: [],
    steps: 0,
    view: "2d",
    program: [],
    running: false,
    won: false,
    seed: Date.now()
  };

  const mapCanvas = document.querySelector("#map-canvas");
  const mapCtx = mapCanvas.getContext("2d");
  const fpCanvas = document.querySelector("#first-person-canvas");
  const fpCtx = fpCanvas.getContext("2d");
  const canvasWrap = document.querySelector("#canvas-wrap");
  const toast = document.querySelector("#toast");
  let toastTimer;

  function random() {
    state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
    return state.seed / 4294967296;
  }

  function makeMaze(size) {
    state.width = size;
    state.height = size;
    state.seed = (Date.now() ^ (size << 16)) >>> 0;
    state.cells = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (_, x) => ({ x, y, visited: false, walls: [true, true, true, true] }))
    );

    const stack = [];
    let current = state.cells[0][0];
    current.visited = true;
    let visited = 1;

    while (visited < size * size) {
      const options = [];
      DIRS.forEach((dir, index) => {
        const nx = current.x + dir.dx;
        const ny = current.y + dir.dy;
        if (nx >= 0 && ny >= 0 && nx < size && ny < size && !state.cells[ny][nx].visited) {
          options.push({ cell: state.cells[ny][nx], dir: index });
        }
      });
      if (options.length) {
        const next = options[Math.floor(random() * options.length)];
        current.walls[next.dir] = false;
        next.cell.walls[(next.dir + 2) % 4] = false;
        stack.push(current);
        current = next.cell;
        current.visited = true;
        visited++;
      } else {
        current = stack.pop();
      }
    }

    state.expanded = buildExpandedGrid();
    resetRobot();
  }

  function buildExpandedGrid() {
    const w = state.width * 2 + 1;
    const h = state.height * 2 + 1;
    const grid = Array.from({ length: h }, () => Array(w).fill(1));
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const cell = state.cells[y][x];
        grid[y * 2 + 1][x * 2 + 1] = 0;
        if (!cell.walls[0]) grid[y * 2 + 1][x * 2 + 2] = 0;
        if (!cell.walls[1]) grid[y * 2 + 2][x * 2 + 1] = 0;
      }
    }
    return grid;
  }

  function resetRobot() {
    state.robot = { x: 0, y: 0, dir: 0 };
    state.trail = [{ x: 0, y: 0 }];
    state.steps = 0;
    state.won = false;
    state.running = false;
    document.querySelector("#success-card").classList.remove("show");
    updateStatus();
    render();
  }

  function canMove(directionSign) {
    const dir = directionSign === 1 ? state.robot.dir : (state.robot.dir + 2) % 4;
    return !state.cells[state.robot.y][state.robot.x].walls[dir];
  }

  function execute(command, quiet = false) {
    if (state.won || state.running && !quiet) return false;
    if (command === "left") {
      state.robot.dir = (state.robot.dir + 3) % 4;
    } else if (command === "right") {
      state.robot.dir = (state.robot.dir + 1) % 4;
    } else {
      const sign = command === "backward" ? -1 : 1;
      if (!canMove(sign)) {
        if (!quiet) showToast("C'è un muro: Karel non può passare.");
        bumpEffect();
        return false;
      }
      const dir = DIRS[state.robot.dir];
      state.robot.x += dir.dx * sign;
      state.robot.y += dir.dy * sign;
      state.steps++;
      state.trail.push({ x: state.robot.x, y: state.robot.y });
      if (state.robot.x === state.width - 1 && state.robot.y === state.height - 1) {
        state.won = true;
        setTimeout(() => document.querySelector("#success-card").classList.add("show"), 180);
      }
    }
    updateStatus();
    render();
    return true;
  }

  function bumpEffect() {
    canvasWrap.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
      { duration: 180, easing: "ease-out" }
    );
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { width, height, dpr };
  }

  function renderMap() {
    const { width, height, dpr } = resizeCanvas(mapCanvas);
    mapCtx.clearRect(0, 0, width, height);

    const margin = 31 * dpr;
    const cell = Math.min((width - margin * 2) / state.width, (height - margin * 2) / state.height);
    const mazeW = cell * state.width;
    const mazeH = cell * state.height;
    const ox = (width - mazeW) / 2;
    const oy = (height - mazeH) / 2;

    const bg = mapCtx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#0b1c2b");
    bg.addColorStop(1, "#07131f");
    mapCtx.fillStyle = bg;
    mapCtx.fillRect(0, 0, width, height);

    mapCtx.save();
    mapCtx.shadowColor = "rgba(30, 226, 217, .10)";
    mapCtx.shadowBlur = 30 * dpr;
    mapCtx.fillStyle = "#0b1a27";
    mapCtx.fillRect(ox, oy, mazeW, mazeH);
    mapCtx.restore();

    mapCtx.strokeStyle = "rgba(79, 120, 146, .12)";
    mapCtx.lineWidth = 1 * dpr;
    for (let x = 0; x <= state.width; x++) {
      mapCtx.beginPath(); mapCtx.moveTo(ox + x * cell, oy); mapCtx.lineTo(ox + x * cell, oy + mazeH); mapCtx.stroke();
    }
    for (let y = 0; y <= state.height; y++) {
      mapCtx.beginPath(); mapCtx.moveTo(ox, oy + y * cell); mapCtx.lineTo(ox + mazeW, oy + y * cell); mapCtx.stroke();
    }

    if (state.trail.length > 1) {
      mapCtx.strokeStyle = "rgba(49, 214, 210, .28)";
      mapCtx.lineWidth = Math.max(2 * dpr, cell * .07);
      mapCtx.lineCap = "round";
      mapCtx.beginPath();
      state.trail.forEach((p, i) => {
        const px = ox + (p.x + .5) * cell;
        const py = oy + (p.y + .5) * cell;
        if (!i) mapCtx.moveTo(px, py); else mapCtx.lineTo(px, py);
      });
      mapCtx.stroke();
    }

    drawGoal2D(mapCtx, ox + (state.width - .5) * cell, oy + (state.height - .5) * cell, cell, dpr);

    mapCtx.strokeStyle = "#4a718d";
    mapCtx.lineWidth = Math.max(2 * dpr, cell * .055);
    mapCtx.lineCap = "square";
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const walls = state.cells[y][x].walls;
        const x0 = ox + x * cell, y0 = oy + y * cell, x1 = x0 + cell, y1 = y0 + cell;
        if (walls[3]) { mapCtx.beginPath(); mapCtx.moveTo(x0, y0); mapCtx.lineTo(x1, y0); mapCtx.stroke(); }
        if (walls[2]) { mapCtx.beginPath(); mapCtx.moveTo(x0, y0); mapCtx.lineTo(x0, y1); mapCtx.stroke(); }
        if (y === state.height - 1 && walls[1]) { mapCtx.beginPath(); mapCtx.moveTo(x0, y1); mapCtx.lineTo(x1, y1); mapCtx.stroke(); }
        if (x === state.width - 1 && walls[0]) { mapCtx.beginPath(); mapCtx.moveTo(x1, y0); mapCtx.lineTo(x1, y1); mapCtx.stroke(); }
      }
    }

    drawRobot2D(mapCtx, ox + (state.robot.x + .5) * cell, oy + (state.robot.y + .5) * cell, cell, state.robot.dir, dpr);
  }

  function drawGoal2D(ctx, x, y, cell, dpr) {
    const r = Math.max(7 * dpr, cell * .20);
    ctx.save();
    ctx.shadowColor = "rgba(167,243,74,.8)"; ctx.shadowBlur = 18 * dpr;
    ctx.fillStyle = "rgba(167,243,74,.15)"; ctx.beginPath(); ctx.arc(x, y, r * 1.55, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 6 * dpr; ctx.strokeStyle = "#a7f34a"; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.moveTo(x - r * .45, y + r * .65); ctx.lineTo(x - r * .45, y - r * .75); ctx.stroke();
    ctx.fillStyle = "#a7f34a"; ctx.beginPath(); ctx.moveTo(x - r * .35, y - r * .72); ctx.lineTo(x + r * .75, y - r * .35); ctx.lineTo(x - r * .35, y); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawRobot2D(ctx, x, y, cell, dir, dpr) {
    const r = Math.max(10 * dpr, cell * .27);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(dir * Math.PI / 2);
    ctx.shadowColor = "rgba(49,214,210,.75)"; ctx.shadowBlur = 18 * dpr;
    ctx.fillStyle = "#102b3c"; ctx.strokeStyle = "#4ff5ea"; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.roundRect(-r, -r * .76, r * 2, r * 1.52, r * .32); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#6bfff5";
    ctx.beginPath(); ctx.arc(r * .33, -r * .22, r * .12, 0, Math.PI * 2); ctx.arc(r * .33, r * .22, r * .12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#31d6d2"; ctx.beginPath(); ctx.moveTo(r * 1.25, 0); ctx.lineTo(r * .78, -r * .34); ctx.lineTo(r * .78, r * .34); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function renderFirstPerson() {
    const { width, height, dpr } = resizeCanvas(fpCanvas);
    const horizon = height * .48;
    const sky = fpCtx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#061321"); sky.addColorStop(1, "#173a53");
    fpCtx.fillStyle = sky; fpCtx.fillRect(0, 0, width, horizon);
    const floor = fpCtx.createLinearGradient(0, horizon, 0, height);
    floor.addColorStop(0, "#142536"); floor.addColorStop(1, "#050b12");
    fpCtx.fillStyle = floor; fpCtx.fillRect(0, horizon, width, height - horizon);

    fpCtx.strokeStyle = "rgba(73,132,151,.14)"; fpCtx.lineWidth = dpr;
    for (let i = 1; i < 10; i++) {
      const y = horizon + (height - horizon) * (1 - 1 / (1 + i * .42));
      fpCtx.beginPath(); fpCtx.moveTo(0, y); fpCtx.lineTo(width, y); fpCtx.stroke();
    }
    for (let i = -10; i <= 10; i++) {
      fpCtx.beginPath(); fpCtx.moveTo(width / 2, horizon); fpCtx.lineTo(width / 2 + i * width * .12, height); fpCtx.stroke();
    }

    const posX = state.robot.x * 2 + 1.5;
    const posY = state.robot.y * 2 + 1.5;
    const baseAngle = DIRS[state.robot.dir].angle;
    const fov = Math.PI / 3;
    const columnWidth = Math.max(1, Math.floor(dpr * 2));

    for (let sx = 0; sx < width; sx += columnWidth) {
      const camera = (sx / width - .5) * fov;
      const angle = baseAngle + camera;
      const hit = castRay(posX, posY, angle);
      const corrected = Math.max(.001, hit.distance * Math.cos(camera));
      const wallHeight = Math.min(height * 1.8, (height * .92) / corrected);
      const top = horizon - wallHeight / 2;
      const sideShade = hit.side ? .74 : 1;
      const fog = Math.max(.18, 1 - corrected / 23);
      const stripe = ((hit.texture * 8) | 0) % 2 ? 1 : .86;
      const light = sideShade * fog * stripe;
      const red = Math.round(25 * light);
      const green = Math.round(156 * light + 18);
      const blue = Math.round(178 * light + 25);
      fpCtx.fillStyle = `rgb(${red},${green},${blue})`;
      fpCtx.fillRect(sx, top, columnWidth + 1, wallHeight);
      if (((hit.texture * 12) | 0) === 0) {
        fpCtx.fillStyle = `rgba(97,255,240,${Math.min(.24, fog * .2)})`;
        fpCtx.fillRect(sx, top, Math.max(1,dpr), wallHeight);
      }
    }

    drawGoal3D(width, height, horizon, posX, posY, baseAngle, fov, dpr);
    const vignette = fpCtx.createRadialGradient(width/2,height/2,height*.2,width/2,height/2,width*.7);
    vignette.addColorStop(0,"rgba(0,0,0,0)"); vignette.addColorStop(1,"rgba(0,0,0,.55)");
    fpCtx.fillStyle = vignette; fpCtx.fillRect(0,0,width,height);
    drawCrosshair(width, height, dpr);
  }

  function castRay(px, py, angle) {
    const rayX = Math.cos(angle), rayY = Math.sin(angle);
    let mapX = Math.floor(px), mapY = Math.floor(py);
    const deltaX = Math.abs(1 / (rayX || .000001));
    const deltaY = Math.abs(1 / (rayY || .000001));
    const stepX = rayX < 0 ? -1 : 1;
    const stepY = rayY < 0 ? -1 : 1;
    let sideX = (rayX < 0 ? px - mapX : mapX + 1 - px) * deltaX;
    let sideY = (rayY < 0 ? py - mapY : mapY + 1 - py) * deltaY;
    let side = 0;
    for (let safety = 0; safety < 100; safety++) {
      if (sideX < sideY) { sideX += deltaX; mapX += stepX; side = 0; }
      else { sideY += deltaY; mapY += stepY; side = 1; }
      if (!state.expanded[mapY] || state.expanded[mapY][mapX] === undefined || state.expanded[mapY][mapX] === 1) break;
    }
    const distance = side === 0 ? (mapX - px + (1 - stepX) / 2) / rayX : (mapY - py + (1 - stepY) / 2) / rayY;
    const hitPoint = side === 0 ? py + distance * rayY : px + distance * rayX;
    return { distance: Math.abs(distance), side, texture: hitPoint - Math.floor(hitPoint) };
  }

  function drawGoal3D(width, height, horizon, px, py, angle, fov, dpr) {
    const gx = (state.width - 1) * 2 + 1.5;
    const gy = (state.height - 1) * 2 + 1.5;
    const dx = gx - px, dy = gy - py;
    const dist = Math.hypot(dx, dy);
    let relative = Math.atan2(dy, dx) - angle;
    while (relative > Math.PI) relative -= Math.PI * 2;
    while (relative < -Math.PI) relative += Math.PI * 2;
    if (Math.abs(relative) > fov * .56 || dist < .1) return;
    const rayHit = castRay(px, py, Math.atan2(dy, dx));
    if (rayHit.distance < dist - .35) return;
    const x = width * (.5 + relative / fov);
    const scale = Math.min(height * .42, height * .9 / dist);
    const baseY = horizon + scale * .45;
    fpCtx.save();
    fpCtx.shadowColor = "#a7f34a"; fpCtx.shadowBlur = 16 * dpr;
    fpCtx.strokeStyle = "#a7f34a"; fpCtx.lineWidth = Math.max(2*dpr,scale*.05);
    fpCtx.beginPath(); fpCtx.moveTo(x-scale*.15,baseY); fpCtx.lineTo(x-scale*.15,baseY-scale*.85); fpCtx.stroke();
    fpCtx.fillStyle = "#a7f34a"; fpCtx.beginPath(); fpCtx.moveTo(x-scale*.1,baseY-scale*.82); fpCtx.lineTo(x+scale*.48,baseY-scale*.62); fpCtx.lineTo(x-scale*.1,baseY-scale*.4); fpCtx.closePath(); fpCtx.fill();
    fpCtx.restore();
  }

  function drawCrosshair(width, height, dpr) {
    fpCtx.strokeStyle = "rgba(220,255,252,.45)"; fpCtx.lineWidth = dpr;
    fpCtx.beginPath(); fpCtx.moveTo(width/2-8*dpr,height/2); fpCtx.lineTo(width/2-2*dpr,height/2); fpCtx.moveTo(width/2+2*dpr,height/2); fpCtx.lineTo(width/2+8*dpr,height/2); fpCtx.moveTo(width/2,height/2-8*dpr); fpCtx.lineTo(width/2,height/2-2*dpr); fpCtx.moveTo(width/2,height/2+2*dpr); fpCtx.lineTo(width/2,height/2+8*dpr); fpCtx.stroke();
  }

  function render() {
    if (!state.cells.length) return;
    if (state.view === "2d") renderMap(); else renderFirstPerson();
  }

  function updateStatus() {
    document.querySelector("#position-label").textContent = `${state.robot.x + 1}, ${state.robot.y + 1}`;
    document.querySelector("#direction-label").textContent = DIRS[state.robot.dir].name;
    document.querySelector("#steps-label").textContent = state.steps;
    document.querySelector("#compass").textContent = DIRS[state.robot.dir].short;
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".view-button").forEach(button => {
      const active = button.dataset.view === view;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    mapCanvas.classList.toggle("hidden", view !== "2d");
    fpCanvas.classList.toggle("hidden", view !== "3d");
    document.querySelector("#compass").classList.toggle("visible", view === "3d");
    document.querySelector("#view-hint").textContent = view === "2d" ? "Usa i comandi o i tasti freccia" : "Ora sei Karel: trova la bandiera luminosa";
    render();
  }

  function renderProgram(activeIndex = -1) {
    const list = document.querySelector("#program-list");
    list.innerHTML = "";
    list.classList.toggle("empty", state.program.length === 0);
    if (!state.program.length) {
      const empty = document.createElement("span");
      empty.textContent = "Aggiungi le istruzioni qui sopra";
      list.appendChild(empty);
    } else {
      state.program.forEach((command, index) => {
        const chip = document.createElement("span");
        chip.className = `program-chip${activeIndex === index ? " active" : ""}`;
        chip.textContent = COMMAND_GLYPHS[command];
        chip.title = command;
        list.appendChild(chip);
      });
    }
    document.querySelector("#run-program").disabled = !state.program.length || state.running;
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function runProgram() {
    if (!state.program.length || state.running || state.won) return;
    state.running = true;
    renderProgram();
    document.querySelectorAll(".move-button, .command-palette button").forEach(button => button.disabled = true);
    for (let i = 0; i < state.program.length; i++) {
      if (state.won) break;
      renderProgram(i);
      const moved = execute(state.program[i], true);
      if (!moved && ["forward", "backward"].includes(state.program[i])) {
        showToast(`Programma fermato all'istruzione ${i + 1}: c'è un muro.`);
        break;
      }
      await wait(380);
    }
    state.running = false;
    document.querySelectorAll(".move-button, .command-palette button").forEach(button => button.disabled = false);
    renderProgram();
  }

  document.querySelectorAll(".move-button").forEach(button => button.addEventListener("click", () => execute(button.dataset.command)));
  document.querySelectorAll(".view-button").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
  document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
    if (state.program.length >= 24) return showToast("Il programma può contenere al massimo 24 istruzioni.");
    state.program.push(button.dataset.add);
    renderProgram();
  }));
  document.querySelector("#clear-program").addEventListener("click", () => { state.program = []; renderProgram(); });
  document.querySelector("#run-program").addEventListener("click", runProgram);
  document.querySelector("#reset-robot").addEventListener("click", resetRobot);
  document.querySelector("#new-maze").addEventListener("click", () => makeMaze(Number(document.querySelector("#maze-size").value)));
  document.querySelector("#next-maze").addEventListener("click", () => makeMaze(state.width));
  document.querySelector("#maze-size").addEventListener("change", event => makeMaze(Number(event.target.value)));

  const helpDialog = document.querySelector("#help-dialog");
  document.querySelector("#help-button").addEventListener("click", () => helpDialog.showModal());
  document.querySelector("#close-help").addEventListener("click", () => helpDialog.close());
  document.querySelector("#start-playing").addEventListener("click", () => helpDialog.close());

  window.addEventListener("keydown", event => {
    if (helpDialog.open || state.running) return;
    const keymap = { ArrowUp: "forward", w: "forward", W: "forward", ArrowDown: "backward", s: "backward", S: "backward", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    if (keymap[event.key]) { event.preventDefault(); execute(keymap[event.key]); }
  });
  window.addEventListener("resize", render);
  new ResizeObserver(render).observe(canvasWrap);

  makeMaze(8);
  renderProgram();
})();
