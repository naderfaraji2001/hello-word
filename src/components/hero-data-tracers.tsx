'use client';

import { useEffect, useRef } from 'react';

type Crossing = { x: number; y: number; distance: number };
type Pulse = {
  route: Crossing[];
  distance: number;
  speed: number;
  tail: number;
};

function between(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function newPulse(width: number, height: number, cell: number, mobile: boolean): Pulse {
  const firstColumn = Math.ceil(width * .58 / cell);
  const lastColumn = Math.max(firstColumn, Math.floor((width - 8) / cell));
  const column = Math.floor(between(firstColumn, lastColumn + 1));
  const row = Math.floor(between(0, Math.max(1, height * .58 / cell)));
  const down = Math.floor(between(4, mobile ? 8 : 10));
  const side = (column === firstColumn || (column < lastColumn && Math.random() < .5)) ? 1 : -1;
  const turn = firstColumn < lastColumn && Math.random() < .35;
  const route: Crossing[] = [{ x: column * cell + .5, y: row * cell + .5, distance: 0 }];
  function addCrossing(xCells: number, yCells: number) {
    const previous = route[route.length - 1];
    route.push({
      x: previous.x + xCells * cell,
      y: previous.y + yCells * cell,
      distance: previous.distance + (Math.abs(xCells) + yCells) * cell,
    });
  }

  if (turn) {
    const beforeTurn = Math.floor(between(1, down - 1));
    addCrossing(0, beforeTurn);
    addCrossing(side, 0);
    addCrossing(0, down - beforeTurn);
  } else {
    addCrossing(0, down);
  }

  return {
    route, distance: 0,
    speed: mobile ? between(105, 150) : between(135, 185),
    tail: mobile ? between(27, 45) : between(40, 66),
  };
}

function drawPulse(ctx: CanvasRenderingContext2D, pulse: Pulse, mint: string) {
  const { distance, route, tail } = pulse;
  const end = route[route.length - 1].distance;
  const start = Math.max(0, distance - tail);
  const envelope = Math.min(1, distance / 26, (end - distance) / 36);
  const color = (alpha: number) => `color-mix(in srgb, ${mint} ${alpha * 100}%, transparent)`;

  for (let i = 1; i < route.length; i++) {
    const from = route[i - 1];
    const to = route[i];
    const visibleFrom = Math.max(start, from.distance);
    const visibleTo = Math.min(distance, to.distance);
    if (visibleFrom >= visibleTo) continue;

    const length = to.distance - from.distance;
    const startFraction = (visibleFrom - from.distance) / length;
    const endFraction = (visibleTo - from.distance) / length;
    const x0 = from.x + (to.x - from.x) * startFraction;
    const y0 = from.y + (to.y - from.y) * startFraction;
    const x1 = from.x + (to.x - from.x) * endFraction;
    const y1 = from.y + (to.y - from.y) * endFraction;

    const trail = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const stop of [0, .5, 1]) {
      const position = visibleFrom + (visibleTo - visibleFrom) * stop;
      const strength = Math.max(0, 1 - (distance - position) / tail);
      trail.addColorStop(stop, color(.62 * envelope * strength ** 1.65));
    }
    ctx.strokeStyle = trail;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    if (visibleTo === distance) {
      const glow = ctx.createRadialGradient(x1, y1, 0, x1, y1, 9);
      glow.addColorStop(0, color(.69 * envelope));
      glow.addColorStop(.28, color(.20 * envelope));
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(x1 - 9, y1 - 9, 18, 18);
    }
  }
}

export function HeroDataTracers() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const layer = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !layer || !ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compact = window.matchMedia('(max-width: 767px)');
    let width = 0;
    let height = 0;
    let cell = 0;
    let mint = '';
    let mobile = false;
    let visible = false;
    let frame = 0;
    let lastTime = 0;
    let spawnIn = between(.4, 1);
    let pulses: Pulse[] = [];

    const clear = () => {
      ctx.clearRect(width / 2, 0, width / 2, height);
    };

    const draw = (now: number) => {
      // The route is measured in pixels. A pulse turns at a crossing even if a frame skips over it.
      const dt = lastTime ? (now - lastTime) / 1000 : 0;
      lastTime = now;
      if (pulses.length) clear();
      for (const pulse of pulses) pulse.distance += pulse.speed * dt;
      pulses = pulses.filter(pulse => pulse.distance < pulse.route[pulse.route.length - 1].distance);

      spawnIn -= dt;
      if (spawnIn <= 0) {
        if (pulses.length < (mobile ? 1 : 3)) pulses.push(newPulse(width, height, cell, mobile));
        spawnIn = mobile ? between(3.1, 5.6) : between(1.35, 3.7);
      }

      for (const pulse of pulses) drawPulse(ctx, pulse, mint);
      frame = requestAnimationFrame(draw);
    };

    function updatePlayback() {
      if (visible && !document.hidden && !reducedMotion.matches && width && height) {
        if (!frame) frame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        if (reducedMotion.matches) {
          clear();
          pulses = [];
        }
      }
    }

    const resize = () => {
      const bounds = layer.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const style = getComputedStyle(layer);
      width = bounds.width;
      height = bounds.height;
      cell = parseFloat(style.getPropertyValue('--hero-grid-step'));
      mint = style.getPropertyValue('--mint').trim();
      mobile = compact.matches;
      canvas.width = Math.round(width / 2 * scale);
      canvas.height = Math.round(height * scale);
      const scaleX = canvas.width / (width / 2);
      const scaleY = canvas.height / height;
      ctx.setTransform(scaleX, 0, 0, scaleY, -width / 2 * scaleX, 0);
      ctx.lineWidth = 1.25;
      pulses = [];
      spawnIn = between(.4, 1);
      updatePlayback();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(layer);
    intersection.observe(layer);
    reducedMotion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resizeObserver.disconnect();
      reducedMotion.removeEventListener('change', updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
    };
  }, []);

  return <div className="hero-data-tracers" aria-hidden="true">
    <canvas ref={canvasRef} />
  </div>;
}
