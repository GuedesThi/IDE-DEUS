import { useEffect, useRef } from 'react';
import type { WorldVisualState } from '../engine/types';

interface CanvasViewProps {
  worldState: WorldVisualState;
  cursorStyle?: string;
  allowTouchPan?: boolean;
  onCanvasMouseDown?: (x: number, y: number, width: number, height: number) => void;
  onCanvasMouseMove?: (
    x: number,
    y: number,
    width: number,
    height: number,
    timeSec: number,
  ) => void;
  onCanvasMouseUp?: () => void;
  onCanvasMouseLeave?: () => void;
  onCanvasClick?: (
    x: number,
    y: number,
    width: number,
    height: number,
    timeSec: number,
  ) => void;
  onCanvasDoubleClick?: () => void;
  onCanvasWheel?: (deltaY: number) => void;
  renderFn: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: WorldVisualState,
    timeSec: number,
  ) => void;
}

export function CanvasView({
  worldState,
  cursorStyle = 'default',
  allowTouchPan = true,
  onCanvasMouseDown,
  onCanvasMouseMove,
  onCanvasMouseUp,
  onCanvasMouseLeave,
  onCanvasClick,
  onCanvasDoubleClick,
  onCanvasWheel,
  renderFn,
}: CanvasViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(worldState);
  const timeSecRef = useRef(0);
  stateRef.current = worldState;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w > 0 && h > 0) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    const loop = (now: number) => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth ?? canvas.width;
      const h = parent?.clientHeight ?? canvas.height;
      const t = (now - startMs) / 1000;
      timeSecRef.current = t;
      renderFn(ctx, w, h, stateRef.current, t);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [renderFn]);

  const getLocalCoords = (clientX: number, clientY: number, el: HTMLCanvasElement) => {
    const rect = el.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      className="canvas-fill"
      style={{
        cursor: cursorStyle,
        touchAction:
          !allowTouchPan
            ? 'pan-y'
            : onCanvasMouseDown || onCanvasMouseMove
              ? 'none'
              : 'auto',
      }}
      onMouseDown={
        onCanvasMouseDown
          ? (e) => {
              const { x, y, width, height } = getLocalCoords(
                e.clientX,
                e.clientY,
                e.currentTarget,
              );
              onCanvasMouseDown(x, y, width, height);
            }
          : undefined
      }
      onMouseMove={
        onCanvasMouseMove
          ? (e) => {
              const { x, y, width, height } = getLocalCoords(
                e.clientX,
                e.clientY,
                e.currentTarget,
              );
              onCanvasMouseMove(x, y, width, height, timeSecRef.current);
            }
          : undefined
      }
      onMouseUp={onCanvasMouseUp}
      onMouseLeave={onCanvasMouseLeave}
      onTouchStart={
        allowTouchPan && onCanvasMouseDown
          ? (e) => {
              const touch = e.touches[0];
              if (!touch) return;
              const { x, y, width, height } = getLocalCoords(
                touch.clientX,
                touch.clientY,
                e.currentTarget,
              );
              onCanvasMouseDown(x, y, width, height);
            }
          : undefined
      }
      onTouchMove={
        allowTouchPan && onCanvasMouseMove
          ? (e) => {
              const touch = e.touches[0];
              if (!touch) return;
              const { x, y, width, height } = getLocalCoords(
                touch.clientX,
                touch.clientY,
                e.currentTarget,
              );
              onCanvasMouseMove(x, y, width, height, timeSecRef.current);
            }
          : undefined
      }
      onTouchEnd={allowTouchPan ? onCanvasMouseUp : undefined}
      onDoubleClick={onCanvasDoubleClick}
      onWheel={
        onCanvasWheel
          ? (e) => {
              e.preventDefault();
              onCanvasWheel(e.deltaY);
            }
          : undefined
      }
      onClick={
        onCanvasClick
          ? (e) => {
              const { x, y, width, height } = getLocalCoords(
                e.clientX,
                e.clientY,
                e.currentTarget,
              );
              onCanvasClick(x, y, width, height, timeSecRef.current);
            }
          : undefined
      }
    />
  );
}
