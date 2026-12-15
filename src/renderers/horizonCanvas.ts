import type { WorldVisualState } from '../engine/types';

function wrapOffset(val: number, span: number): number {
  return ((((val % span) + span) % span) - span / 2);
}

interface PlanetPalette {
  base: string;
  patch: string;
  sky: string;
  ground: string;
  ring?: string;
}

function getPlanetPalette(name: string): PlanetPalette {
  const norm = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  switch (norm) {
    case 'mercurio':
      return { base: '#9ca3af', patch: '#4b5563', sky: '#07080c', ground: '#6b7280' };
    case 'venus':
      return { base: '#eab308', patch: '#fde68a', sky: '#92400e', ground: '#d97706' };
    case 'terra':
      return { base: '#0284c7', patch: '#22c55e', sky: '#00b4d8', ground: '#1c9e3e' };
    case 'marte':
      return { base: '#dc2626', patch: '#fb923c', sky: '#9a3412', ground: '#c2410c' };
    case 'jupiter':
      return { base: '#d97706', patch: '#fef3c7', sky: '#78350f', ground: '#b45309' };
    case 'saturno':
      return {
        base: '#eab308',
        patch: '#fef08a',
        sky: '#713f12',
        ground: '#ca8a04',
        ring: '#fde68a',
      };
    case 'urano':
      return { base: '#22d3ee', patch: '#a5f3fc', sky: '#0e7490', ground: '#06b6d4' };
    case 'netuno':
      return { base: '#2563eb', patch: '#60a5fa', sky: '#1e3a8a', ground: '#1d4ed8' };
    default:
      return { base: '#0284c7', patch: '#22c55e', sky: '#00b4d8', ground: '#1c9e3e' };
  }
}

function drawDeepSpaceStars(
  ctx: CanvasRenderingContext2D,
  radius: number,
  yaw: number,
  pitch: number,
  zoom: number,
  timeSec: number,
): void {
  const starCount = 72;
  const span = radius * 3.2;

  for (let i = 0; i < starCount; i++) {
    // Deterministic pseudo-random seed per star
    const sxSeed = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    const sySeed = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const fx = sxSeed - Math.floor(sxSeed);
    const fy = sySeed - Math.floor(sySeed);
    const depth = 0.4 + (i % 5) * 0.16;

    const px = wrapOffset((fx - 0.5) * span - yaw * 2.4 * depth, span) * zoom;
    const py = wrapOffset((fy - 0.5) * span - pitch * 2.4 * depth, span) * zoom;

    if (px * px + py * py > radius * radius * 1.1) continue;

    const twinkle = 0.35 + 0.35 * Math.sin(timeSec * (1.2 + (i % 4) * 0.4) + i);
    const size = (i % 9 === 0 ? 1.6 : 1.0) * Math.max(0.7, Math.min(1.6, zoom));

    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(190, 235, 255, ${twinkle.toFixed(2)})`
        : `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderHorizonCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2 + 4;
  const radius = Math.max(40, Math.min(width / 2 - 20, height / 2 - 32));

  // Outer degree ticks & dynamic dial numbers
  ctx.save();
  ctx.strokeStyle = '#9aa88a';
  ctx.fillStyle = '#c8d6b9';
  ctx.font = '11px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top pitch/roll arc (-4..4) reacting to viewPitch
  const pitchShift = Math.max(-4, Math.min(4, state.viewPitch / 25));
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 19, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();

  const arcMarks = [-4, -2, 0, 2, 4];
  arcMarks.forEach((val, idx) => {
    const angle = -Math.PI / 2 + (idx - 2) * 0.26;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (radius + 13), cy + Math.sin(angle) * (radius + 13));
    ctx.lineTo(cx + Math.cos(angle) * (radius + 19), cy + Math.sin(angle) * (radius + 19));
    ctx.stroke();

    const displayVal = Math.round(val + pitchShift);
    ctx.fillText(
      String(displayVal),
      cx + Math.cos(angle) * (radius + 27),
      cy + Math.sin(angle) * (radius + 27),
    );
  });

  // Azimuth numbers around sphere (00..35) rotating with viewYaw
  const yawSteps = Math.round(state.viewYaw / 10);
  const slotCount = 8;
  for (let i = 0; i < slotCount; i++) {
    const angle = -Math.PI / 2 + (i + 0.5) * ((Math.PI * 2) / slotCount);
    const heading = ((((i * 4 + 3 + yawSteps) % 36) + 36) % 36)
      .toString()
      .padStart(2, '0');
    ctx.fillText(
      heading,
      cx + Math.cos(angle) * (radius + 11),
      cy + Math.sin(angle) * (radius + 11),
    );
  }
  ctx.restore();

  // Clipped sphere interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);

  const isUnfocusedOverview =
    state.hasSun && (!state.inspectActive || !state.focusedBody);
  const showSunClose =
    state.hasSun && state.inspectActive && state.focusedBody === 'sun';
  const showPlanetHorizon =
    state.hasSun &&
    state.inspectActive &&
    state.focusedBody !== null &&
    state.focusedBody !== 'sun' &&
    state.planets.length > 0;
  const pitchOffset = Math.sin(timeSec * 0.7) * 2 + state.horizonPitch - state.viewPitch * 1.4;

  const focusedPalette =
    showPlanetHorizon && state.focusedBody
      ? getPlanetPalette(state.focusedBody)
      : null;

  if (showPlanetHorizon && focusedPalette) {
    // Planetary horizon using the focused planet's real colors
    ctx.fillStyle = focusedPalette.sky;
    ctx.fillRect(-radius * 1.5, -radius * 1.5, radius * 3, radius * 1.5 + pitchOffset);

    ctx.fillStyle = focusedPalette.ground;
    ctx.fillRect(-radius * 1.5, pitchOffset, radius * 3, radius * 1.5);
  } else {
    // Deep space darkness + subtle distant star specks
    ctx.fillStyle = '#040408';
    ctx.fillRect(-radius * 1.5, -radius * 1.5, radius * 3, radius * 3);
    drawDeepSpaceStars(ctx, radius, state.viewYaw, state.viewPitch, state.viewZoom, timeSec);
  }

  // Far-away Solar System overview when nothing specific is focused
  if (isUnfocusedOverview) {
    const ox = -state.viewYaw * 1.8 * state.viewZoom;
    const oy = -state.viewPitch * 1.8 * state.viewZoom;
    const zoom = state.viewZoom;

    // Distant central Sun fireball
    const sunR = Math.max(5, radius * 0.13 * (0.7 + state.sunMass * 0.25) * zoom);
    const sunGrad = ctx.createRadialGradient(ox, oy, sunR * 0.2, ox, oy, sunR * 2.2);
    sunGrad.addColorStop(0, '#fffbe6');
    sunGrad.addColorStop(0.45, '#ffb300');
    sunGrad.addColorStop(1, 'rgba(255, 87, 34, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, sunR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = state.sunMass > 2.5 ? '#ff2474' : '#ffe066';
    ctx.beginPath();
    ctx.arc(ox, oy, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting planets around the Sun
    const total = Math.max(1, state.planets.length);
    state.planets.forEach((planet, idx) => {
      if (!planet.active) return;
      const orbitR = radius * (0.22 + ((idx + 1) / total) * 0.68) * zoom;

      ctx.strokeStyle = 'rgba(233, 30, 99, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ox, oy, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      const angle = planet.angleRad + timeSec * planet.speed * 0.55;
      const px = ox + Math.cos(angle) * orbitR;
      const py = oy + Math.sin(angle) * orbitR;
      const pr = Math.max(3, (planet.radiusPx * 0.58) * zoom);
      const pal = getPlanetPalette(planet.name);

      if (planet.hasRings) {
        ctx.strokeStyle = pal.ring ?? '#fde68a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 1.9, pr * 0.65, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Base planet sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = pal.base;
      ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);

      // Characteristic patches/continents/bands in real planet colors
      ctx.fillStyle = pal.patch;
      ctx.beginPath();
      ctx.arc(px - pr * 0.25, py - pr * 0.2, pr * 0.42, 0, Math.PI * 2);
      ctx.arc(px + pr * 0.3, py + pr * 0.22, pr * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Glowing fireball (Sun) when focused on Sun or in planetary sky
  if (showSunClose || showPlanetHorizon) {
    const focusedPlanet = showPlanetHorizon
      ? state.planets.find((p) => p.name === state.focusedBody)
      : undefined;
    const distanceFactor = focusedPlanet
      ? Math.max(
          0.22,
          Math.min(1.65, 1 / Math.pow(Math.max(0.25, focusedPlanet.distanceAU), 0.55)),
        )
      : 1;

    const sunOverload = state.sunMass > 2.5;
    const sunScale = Math.min(2.3, Math.max(0.7, 0.8 + state.sunMass * 0.35));
    const pulse = sunOverload
      ? 1 + Math.sin(timeSec * 12) * 0.1
      : 1 + Math.sin(timeSec * 3.2) * 0.05;
    const fireR = radius * 0.42 * sunScale * distanceFactor * pulse * state.viewZoom;
    const fireX = -state.viewYaw * 2.6 * state.viewZoom;
    const fireY =
      ((showPlanetHorizon ? pitchOffset - radius * 0.78 : 0) - state.viewPitch * 2.6) *
      state.viewZoom;

    const grad = ctx.createRadialGradient(fireX, fireY, fireR * 0.15, fireX, fireY, fireR * 1.9);
    if (sunOverload) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#ff2474');
      grad.addColorStop(0.7, '#ff1744');
      grad.addColorStop(1, 'rgba(255, 23, 68, 0)');
    } else {
      grad.addColorStop(0, '#fffbe6');
      grad.addColorStop(0.32, '#ffb300');
      grad.addColorStop(0.65, '#ff5722');
      grad.addColorStop(1, 'rgba(255, 61, 0, 0)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fireX, fireY, fireR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sunOverload ? '#ff6ea1' : '#ffe066';
    ctx.beginPath();
    ctx.arc(fireX, fireY, fireR * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle reticle grid inside sphere
  ctx.strokeStyle = showPlanetHorizon ? 'rgba(0, 0, 0, 0.4)' : 'rgba(154, 168, 138, 0.14)';
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    const x = i * (radius / 3.5);
    ctx.beginPath();
    ctx.moveTo(x, -radius);
    ctx.lineTo(x, radius);
    ctx.stroke();
  }
  for (let i = -3; i <= 3; i++) {
    const y = (showPlanetHorizon ? pitchOffset : 0) + i * (radius / 3.5);
    ctx.beginPath();
    ctx.moveTo(-radius, y);
    ctx.lineTo(radius, y);
    ctx.stroke();
  }

  ctx.restore();

  // Sphere border & center crosshair V
  ctx.strokeStyle = '#d4e2c6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f5f5dc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy);
  ctx.lineTo(cx - 8, cy);
  ctx.lineTo(cx, cy + 12);
  ctx.lineTo(cx + 8, cy);
  ctx.lineTo(cx + 26, cy);
  ctx.stroke();

  // Bottom ruler scale reacting to viewYaw
  const rulerY = cy + radius + 16;
  const rulerW = radius * 1.8;
  ctx.strokeStyle = '#9aa88a';
  ctx.fillStyle = '#00c4c7';
  ctx.fillRect(cx - rulerW * 0.35, rulerY - 7, rulerW * 0.7, 6);
  ctx.beginPath();
  ctx.moveTo(cx - rulerW / 2, rulerY);
  ctx.lineTo(cx + rulerW / 2, rulerY);
  ctx.stroke();

  ctx.fillStyle = '#f5b82e';
  const clampedYawRatio = Math.max(-1, Math.min(1, state.viewYaw / 120));
  const markerX = cx + clampedYawRatio * (rulerW * 0.42);
  ctx.beginPath();
  ctx.moveTo(markerX, rulerY + 6);
  ctx.lineTo(markerX - 5, rulerY + 15);
  ctx.lineTo(markerX + 5, rulerY + 15);
  ctx.closePath();
  ctx.fill();

  // Subtle zoom readout in bottom-left corner
  ctx.fillStyle = '#9aa88a';
  ctx.font = '10px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`ZOOM ${state.viewZoom.toFixed(1)}x`, 10, height - 10);
}
