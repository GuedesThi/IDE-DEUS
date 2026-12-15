import type { WorldVisualState } from '../engine/types';

const FIRE_CHARS = [' ', '.', ':', '~', '^', '*', '+', '#', '@'];
const WATER_CHARS = ['~', '-', '.', ':', '~'];
const LAND_CHARS = ['#', '%', '&', 'W', 'M', '^'];

function drawStatusBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  height: number,
  textColor: string,
  borderColor: string,
): void {
  ctx.font = 'bold 10px Consolas, monospace';
  const padX = 7;
  const boxH = 18;
  const boxW = ctx.measureText(text).width + padX * 2;
  const x = 6;
  const y = height - boxH - 6;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.86)';
  ctx.fillRect(x, y, boxW, boxH);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, boxW, boxH);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + padX, y + boxH / 2);
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  const targetX = state.radarDragging
    ? width * 0.5 + state.radarCrosshairX
    : width * 0.5 + Math.sin(timeSec * 0.4) * 10;
  const targetY = state.radarDragging
    ? height * 0.5 + state.radarCrosshairY
    : height * 0.5 + Math.cos(timeSec * 0.35) * 8;

  ctx.strokeStyle = '#f5b82e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(targetX - 36, targetY);
  ctx.lineTo(targetX + 36, targetY);
  ctx.moveTo(targetX, targetY - 36);
  ctx.lineTo(targetX, targetY + 36);
  ctx.stroke();
}

function renderSolarFirePixelMap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  const cols = 32;
  const rows = 22;
  const cellW = width / cols;
  const cellH = height / rows;

  ctx.fillStyle = '#0c0302';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `${Math.max(10, Math.floor(cellH * 0.82))}px Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const sunOverload = state.sunMass > 2.5;
  const zoomFactor = Math.max(0.5, Math.min(3.0, state.radarZoom));
  const panX = state.radarPanX * 0.03;
  const panY = state.radarPanY * 0.03;

  for (let r = 0; r < rows; r++) {
    const ny = (r / rows) * 2 - 1;
    const bottomHeat = Math.max(0, (r / rows) * 0.65);

    for (let c = 0; c < cols; c++) {
      const nx = (c / cols) * 2 - 1;

      const wave1 = Math.sin((nx * 3.2 - panX) / zoomFactor + timeSec * 2.6 + ny * 2.0);
      const wave2 = Math.cos((ny * 4.0 - panY + timeSec * 4.2) * zoomFactor - nx * 2.1);
      const wave3 = Math.sin((nx + ny) * 5.0 - timeSec * 5.4);

      const radialCore = Math.max(
        0,
        1 - Math.hypot((nx - panX * 0.35) / zoomFactor, (ny - panY * 0.35) / zoomFactor) * 0.85,
      );
      const intensity =
        0.34 + bottomHeat * 0.45 + radialCore * 0.45 + (wave1 + wave2 + wave3) * 0.19;

      const clamped = Math.max(0, Math.min(0.99, intensity));
      const charIdx = Math.floor(clamped * FIRE_CHARS.length);
      const ch = FIRE_CHARS[charIdx];
      if (ch === ' ') continue;

      if (sunOverload) {
        ctx.fillStyle =
          clamped > 0.78 ? '#ffffff' : clamped > 0.56 ? '#ff2474' : '#ff1744';
      } else {
        ctx.fillStyle =
          clamped > 0.82
            ? '#fff7b0'
            : clamped > 0.64
              ? '#ffe066'
              : clamped > 0.44
                ? '#ff9800'
                : '#ff3d00';
      }

      ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
    }
  }

  drawCrosshair(ctx, width, height, state, timeSec);

  drawStatusBadge(
    ctx,
    `PLASMA SOLAR | MASSA:${state.sunMass.toFixed(1)}x | ${state.radarZoom.toFixed(1)}x`,
    height,
    sunOverload ? '#ff6ea1' : '#ffe066',
    sunOverload ? 'rgba(255, 36, 116, 0.7)' : 'rgba(245, 184, 46, 0.65)',
  );
}

function renderPlanetSurfacePixelMap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  planetName: string,
  timeSec: number,
): void {
  const cols = 32;
  const rows = 22;
  const cellW = width / cols;
  const cellH = height / rows;

  const norm = planetName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const isEarth = norm === 'terra';
  const isGasGiant =
    norm === 'jupiter' || norm === 'saturno' || norm === 'urano' || norm === 'netuno';

  ctx.fillStyle = isEarth ? '#02101a' : '#090708';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `${Math.max(10, Math.floor(cellH * 0.82))}px Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const zoom = Math.max(0.5, Math.min(3.0, state.radarZoom));
  const panX = state.radarPanX * 0.08;
  const panY = state.radarPanY * 0.08;

  // Seed offset per planet so each world has distinct continents/terrain
  let seed = 0;
  for (let i = 0; i < norm.length; i++) seed += norm.charCodeAt(i) * (i + 1);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = (c - panX) / zoom + seed * 0.17;
      const sy = (r - panY) / zoom + seed * 0.11;

      if (isGasGiant) {
        const band =
          Math.sin(sy * 0.75 + Math.sin(sx * 0.25 + timeSec * 0.5) * 0.8) * 0.5 + 0.5;
        const ch = band > 0.68 ? '#' : band > 0.45 ? '=' : '~';
        ctx.fillStyle =
          norm === 'urano' || norm === 'netuno'
            ? band > 0.55
              ? '#00c4c7'
              : '#0077b6'
            : band > 0.55
              ? '#f5b82e'
              : '#d97706';
        ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
        continue;
      }

      // Organic multi-octave noise for continents & oceans
      const continentVal =
        Math.sin(sx * 0.28 + Math.cos(sy * 0.22) * 1.4) * 0.45 +
        Math.cos(sy * 0.31 - sx * 0.19) * 0.35 +
        Math.sin((sx + sy) * 0.52) * 0.2;

      if (isEarth) {
        const isLand = continentVal > 0.05;
        if (isLand) {
          const landIdx = Math.abs(Math.floor((c * 5 + r * 9 + continentVal * 10) % LAND_CHARS.length));
          ctx.fillStyle = continentVal > 0.38 ? '#27ff6b' : '#16a34a';
          ctx.fillText(LAND_CHARS[landIdx], (c + 0.5) * cellW, (r + 0.5) * cellH);
        } else {
          const waterIdx = Math.abs(
            Math.floor((c * 3 + r * 7 + timeSec * 1.8) % WATER_CHARS.length),
          );
          ctx.fillStyle = continentVal > -0.15 ? '#00c4c7' : '#0284c7';
          ctx.fillText(WATER_CHARS[waterIdx], (c + 0.5) * cellW, (r + 0.5) * cellH);
        }
      } else {
        const isHigh = continentVal > 0.0;
        const ch = isHigh
          ? LAND_CHARS[Math.abs((c * 3 + r * 5) % LAND_CHARS.length)]
          : '.';
        ctx.fillStyle =
          norm === 'marte'
            ? isHigh
              ? '#ff6b35'
              : '#9a3412'
            : norm === 'venus'
              ? isHigh
                ? '#f5b82e'
                : '#b45309'
              : isHigh
                ? '#9ca3af'
                : '#4b5563';
        ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
      }
    }
  }

  drawCrosshair(ctx, width, height, state, timeSec);

  const label = isEarth
    ? `TERRA | CONTINENTES & ÁGUA | ${state.radarZoom.toFixed(1)}x`
    : `${planetName.toUpperCase()} | SUPERFÍCIE | ${state.radarZoom.toFixed(1)}x`;

  drawStatusBadge(
    ctx,
    label,
    height,
    isEarth ? '#27ff6b' : '#f5b82e',
    isEarth ? 'rgba(39, 255, 107, 0.55)' : 'rgba(245, 184, 46, 0.55)',
  );
}

export function renderRadarCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  ctx.clearRect(0, 0, width, height);

  if (!state.hasSun || !state.inspectActive) {
    ctx.fillStyle = '#021406';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy);
    ctx.lineTo(cx + 24, cy);
    ctx.moveTo(cx, cy - 24);
    ctx.lineTo(cx, cy + 24);
    ctx.stroke();

    drawStatusBadge(
      ctx,
      state.hasSun ? '0L, 0C | OCULTO' : '0L, 0C | VÁCUO',
      height,
      '#27ff6b',
      'rgba(39, 255, 107, 0.45)',
    );
    return;
  }

  if (state.focusedBody === 'sun' || state.planets.length === 0) {
    renderSolarFirePixelMap(ctx, width, height, state, timeSec);
    return;
  }

  const targetPlanet =
    state.planets.find((p) => p.name === state.focusedBody) ??
    state.planets[state.planets.length - 1];

  renderPlanetSurfacePixelMap(ctx, width, height, state, targetPlanet.name, timeSec);
}
