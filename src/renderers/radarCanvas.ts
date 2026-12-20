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

function getContinentVal(sx: number, sy: number): number {
  return (
    Math.sin(sx * 0.28 + Math.cos(sy * 0.22) * 1.4) * 0.45 +
    Math.cos(sy * 0.31 - sx * 0.19) * 0.35 +
    Math.sin((sx + sy) * 0.52) * 0.2
  );
}

function drawEarthLifeRadarSilhouettes(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  panX: number,
  panY: number,
  zoom: number,
  seed: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  if (!state.hasOcean) return;

  const waterSpots: Array<{ x: number; y: number }> = [];
  const landSpots: Array<{ x: number; y: number }> = [];

  for (let r = 2; r < rows - 3; r += 2) {
    for (let c = 2; c < cols - 2; c += 2) {
      const sx = (c - panX) / zoom + seed * 0.17;
      const sy = (r - panY) / zoom + seed * 0.11;
      const val = getContinentVal(sx, sy);
      const px = (c + 0.5) * cellW;
      const py = (r + 0.5) * cellH;
      if (val <= -0.05) {
        waterSpots.push({ x: px, y: py });
      } else if (val >= 0.16) {
        landSpots.push({ x: px, y: py });
      }
    }
  }

  // Cyanobacteria / micro-life glowing specks in water
  if (state.hasMicroLife && waterSpots.length > 0) {
    const step = Math.max(1, Math.floor(waterSpots.length / 8));
    for (let i = 0; i < waterSpots.length; i += step) {
      const sp = waterSpots[i];
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3 + i);
      ctx.fillStyle = `rgba(103, 232, 249, ${pulse.toFixed(2)})`;
      ctx.fillRect(sp.x - 1.5, sp.y - 1.5, 3, 3);
    }
  }

  // Marine life silhouettes (tiny pixel fish/trilobites) in water
  if (state.hasMarineLife && waterSpots.length > 0) {
    const count = Math.min(6, waterSpots.length);
    for (let i = 0; i < count; i++) {
      const sp = waterSpots[Math.floor((i * waterSpots.length) / count)];
      const swimX = sp.x + Math.sin(timeSec * 1.6 + i * 1.7) * 5;
      const swimY = sp.y + Math.cos(timeSec * 1.1 + i) * 2;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(swimX - 3, swimY - 1.5, 5, 3);
      ctx.fillRect(swimX - 5, swimY - 2.5, 2, 1.5);
      ctx.fillRect(swimX - 5, swimY + 1, 2, 1.5);
    }
  }

  // Prehistoric vegetation / fern clusters on land
  if (state.vegetationCoverage > 0 && landSpots.length > 0) {
    const step = Math.max(1, Math.floor(landSpots.length / 9));
    for (let i = 0; i < landSpots.length; i += step) {
      const sp = landSpots[i];
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(sp.x - 2.5, sp.y - 3, 5, 2.5);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(sp.x - 1, sp.y - 0.5, 2, 3);
    }
  }

  // Amphibians on land
  if (state.hasAmphibians && landSpots.length > 0) {
    const sp = landSpots[Math.floor(landSpots.length * 0.25)];
    const hopX = sp.x + Math.sin(timeSec * 2 + 1) * 3;
    ctx.fillStyle = '#bef264';
    ctx.fillRect(hopX - 2.5, sp.y - 1.5, 5, 2.5);
    ctx.fillRect(hopX + 2, sp.y - 2.5, 2, 2);
  }

  // Herbivore dinosaur (Brachiosaurus) pixel silhouette on land
  if (state.hasHerbivoreDino && landSpots.length > 0) {
    const count = Math.min(2, landSpots.length);
    for (let i = 0; i < count; i++) {
      const sp = landSpots[Math.floor(((i + 0.4) * landSpots.length) / (count + 0.5))];
      const wx = sp.x + Math.sin(timeSec * 0.8 + i) * 3;
      const wy = sp.y;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(wx - 4, wy - 2, 6, 3); // body
      ctx.fillRect(wx + 1, wy - 6, 2, 5); // long neck
      ctx.fillRect(wx + 2, wy - 7, 3, 2); // head
      ctx.fillRect(wx - 6, wy - 1, 2, 1.5); // tail
      ctx.fillRect(wx - 3, wy + 1, 1.5, 2); // leg
      ctx.fillRect(wx, wy + 1, 1.5, 2); // leg
    }
  }

  // Carnivore dinosaur (T-Rex) pixel silhouette on land
  if (state.hasCarnivoreDino && landSpots.length > 0) {
    const sp = landSpots[Math.floor(landSpots.length * 0.72)];
    const wx = sp.x - Math.sin(timeSec * 1.1) * 4;
    const wy = sp.y;
    ctx.fillStyle = '#ff2474';
    ctx.fillRect(wx - 3, wy - 3, 5, 3.5); // torso
    ctx.fillRect(wx - 5, wy - 5.5, 4, 2.5); // head
    ctx.fillRect(wx + 2, wy - 2, 3, 1.5); // tail
    ctx.fillRect(wx - 2, wy + 0.5, 1.5, 2.5); // leg
    ctx.fillRect(wx + 0.5, wy + 0.5, 1.5, 2.5); // leg
  }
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
      const continentVal = getContinentVal(sx, sy);

      if (isEarth) {
        if (state.activeFolder === 'planetaTerra' && !state.hasOcean) {
          const isMagma = continentVal > -0.05;
          const ch = isMagma
            ? LAND_CHARS[Math.abs((c * 5 + r * 7) % LAND_CHARS.length)]
            : '.';
          ctx.fillStyle = continentVal > 0.25 ? '#ff5722' : isMagma ? '#b45309' : '#451a03';
          ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
          continue;
        }

        const isLand = continentVal > 0.05;
        if (isLand) {
          const landIdx = Math.abs(Math.floor((c * 5 + r * 9 + continentVal * 10) % LAND_CHARS.length));
          const lush = state.earthEra === 'paleozoico' || state.earthEra === 'mesozoico';
          ctx.fillStyle = lush
            ? continentVal > 0.28
              ? '#27ff6b'
              : '#16a34a'
            : continentVal > 0.38
              ? '#4ade80'
              : '#854d0e';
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

  if (isEarth) {
    drawEarthLifeRadarSilhouettes(
      ctx,
      cols,
      rows,
      cellW,
      cellH,
      panX,
      panY,
      zoom,
      seed,
      state,
      timeSec,
    );
  }

  drawCrosshair(ctx, width, height, state, timeSec);

  const eraLabelMap: Record<string, string> = {
    primordial: 'TERRA PRIMORDIAL',
    hadeano: 'HADEANO/ARQUEANO',
    proterozoico: 'PROTEROZOICO',
    paleozoico: 'PALEOZOICO',
    mesozoico: 'DINOSSAUROS',
  };

  const label = isEarth
    ? state.activeFolder === 'planetaTerra'
      ? `TERRA | ${eraLabelMap[state.earthEra] ?? 'EVOLUÇÃO'} | ${state.radarZoom.toFixed(1)}x`
      : `TERRA | CONTINENTES & ÁGUA | ${state.radarZoom.toFixed(1)}x`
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
