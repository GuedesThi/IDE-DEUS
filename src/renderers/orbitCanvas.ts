import type { PlanetData, WorldVisualState } from '../engine/types';

function auToOrbitFactor(distanceAU: number): number {
  const clamped = Math.max(0.25, Math.min(35, distanceAU));
  return (Math.log(clamped + 0.65) - Math.log(0.9)) / (Math.log(35.65) - Math.log(0.9));
}

export function getSunScreenGeometry(
  width: number,
  height: number,
  state: WorldVisualState,
): { x: number; y: number; radius: number } | null {
  if (!state.hasSun) return null;
  const sunX = width * 0.54;
  const sunY = height * 0.24;
  const baseRadius = Math.min(width, height) * 0.11;
  const massFactor = 0.55 + 0.45 * Math.min(2.8, Math.max(0.3, state.sunMass));
  return { x: sunX, y: sunY, radius: baseRadius * massFactor };
}

function getPlanetScreenPos(
  width: number,
  height: number,
  planet: PlanetData,
  timeSec: number,
): { x: number; y: number } {
  const cx = width * 0.52;
  const cy = height * 0.62;
  const maxRx = width * 0.44;
  const maxRy = height * 0.26;

  const t = Math.max(0.12, Math.min(1, auToOrbitFactor(planet.distanceAU)));
  const rx = maxRx * (0.2 + t * 0.8);
  const ry = maxRy * (0.2 + t * 0.8);
  const angle = planet.angleRad + timeSec * planet.speed * 0.45;

  return {
    x: cx + Math.cos(angle) * rx,
    y: cy + Math.sin(angle) * ry,
  };
}

export function getOrbitBodyAtPoint(
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
  x: number,
  y: number,
): string | null {
  const sun = getSunScreenGeometry(width, height, state);
  if (sun && Math.hypot(x - sun.x, y - sun.y) <= sun.radius + 6) {
    return 'sun';
  }

  for (const planet of state.planets) {
    if (!planet.active) continue;
    const pos = getPlanetScreenPos(width, height, planet, timeSec);
    if (Math.hypot(x - pos.x, y - pos.y) <= planet.radiusPx + 9) {
      return planet.name;
    }
  }

  return null;
}

function drawHoverTooltip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  offsetX: number,
  label: string,
): void {
  ctx.font = 'bold 12px Consolas, monospace';
  const boxW = ctx.measureText(label).width + 14;
  const boxH = 22;
  const bx = x + offsetX;
  const by = y - boxH / 2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeStyle = '#f5b82e';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx, by, boxW, boxH);

  ctx.fillStyle = '#f5b82e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + boxW / 2, by + boxH / 2);
}

export function renderOrbitCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: WorldVisualState,
  timeSec: number,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, width, height);

  if (!state.hasSun && state.planets.length === 0) {
    const cx = width / 2;
    const cy = height / 2;
    ctx.strokeStyle = 'rgba(233, 30, 99, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) * 0.26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#7a7a85';
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VÁCUO CÓSMICO', cx, cy - 6);
    ctx.fillStyle = '#565660';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText('Aguardando criação do Sol...', cx, cy + 14);
    return;
  }

  const cx = width * 0.52;
  const cy = height * 0.62;
  const maxRx = width * 0.44;
  const maxRy = height * 0.26;

  // Draw Sun if created
  const sunGeo = getSunScreenGeometry(width, height, state);
  if (sunGeo) {
    const sunOverload = state.sunMass > 2.5;
    const sunHovered = state.hoveredBody === 'sun';
    const sunFocused = state.inspectActive && state.focusedBody === 'sun';
    const pulse = sunOverload
      ? 1 + Math.sin(timeSec * 12) * 0.09
      : 1 + Math.sin(timeSec * 2.2) * 0.04;
    const sunRadius = sunGeo.radius * pulse;

    ctx.fillStyle = sunOverload
      ? 'rgba(255, 36, 116, 0.30)'
      : sunHovered
        ? 'rgba(245, 184, 46, 0.28)'
        : 'rgba(22, 198, 12, 0.16)';
    ctx.beginPath();
    ctx.arc(sunGeo.x, sunGeo.y, sunRadius * 1.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sunOverload ? '#ff2474' : '#16c60c';
    ctx.beginPath();
    ctx.arc(sunGeo.x, sunGeo.y, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    if (sunFocused) {
      ctx.strokeStyle = '#00c4c7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sunGeo.x, sunGeo.y, sunRadius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (sunOverload) {
      ctx.fillStyle = '#ff6ea1';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INSTÁVEL (>2.50)', sunGeo.x, sunGeo.y - sunRadius - 10);
    }

    if (sunHovered) {
      ctx.strokeStyle = '#f5b82e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sunGeo.x, sunGeo.y, sunRadius + 3, 0, Math.PI * 2);
      ctx.stroke();
      drawHoverTooltip(ctx, sunGeo.x, sunGeo.y, sunRadius + 10, 'Sol');
    }
  }

  state.planets.forEach((planet, idx) => {
    const t = Math.max(0.12, Math.min(1, auToOrbitFactor(planet.distanceAU)));
    const rx = maxRx * (0.2 + t * 0.8);
    const ry = maxRy * (0.2 + t * 0.8);

    const isFocused = state.inspectActive && state.focusedBody === planet.name;
    const isHovered = state.hoveredBody === planet.name;

    ctx.strokeStyle = isFocused ? '#00c4c7' : '#e91e63';
    ctx.lineWidth = isFocused ? 1.6 : 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!planet.active) return;

    const angle = planet.angleRad + timeSec * planet.speed * 0.45;
    const px = cx + Math.cos(angle) * rx;
    const py = cy + Math.sin(angle) * ry;

    if (planet.hasRings) {
      ctx.strokeStyle = '#16e04d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(px, py, planet.radiusPx * 1.8, planet.radiusPx * 0.6, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = isFocused ? '#00c4c7' : '#16c60c';
    ctx.beginPath();
    ctx.arc(px, py, planet.radiusPx, 0, Math.PI * 2);
    ctx.fill();

    // Draw the Moon orbiting Earth when created in Level 2
    const isEarth =
      planet.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') === 'terra';
    if (isEarth && state.hasMoon) {
      const moonOrbitR = planet.radiusPx + 11;
      const moonAngle = timeSec * 1.9;
      const mx = px + Math.cos(moonAngle) * moonOrbitR;
      const my = py + Math.sin(moonAngle) * moonOrbitR * 0.72;

      ctx.strokeStyle = 'rgba(200, 214, 229, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(px, py, moonOrbitR, moonOrbitR * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#d1d5db';
      ctx.beginPath();
      ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isFocused) {
      ctx.strokeStyle = '#00c4c7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, planet.radiusPx + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    const labelText = `${planet.name} (${planet.distanceAU.toFixed(2)} UA)`;
    const offsetY = idx % 2 === 0 ? -22 : 24;
    const offsetX = Math.cos(angle) >= 0 ? 12 : -12;
    const lx = px + offsetX;
    const ly = py + offsetY;

    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.fillStyle = '#e6e6e6';
    ctx.font = '10px Consolas, monospace';
    ctx.textAlign = offsetX >= 0 ? 'left' : 'right';
    ctx.fillText(labelText, lx + (offsetX >= 0 ? 3 : -3), ly + 3);

    if (isHovered) {
      ctx.strokeStyle = '#f5b82e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, planet.radiusPx + 3, 0, Math.PI * 2);
      ctx.stroke();
      drawHoverTooltip(ctx, px, py, planet.radiusPx + 10, planet.name);
    }
  });
}
