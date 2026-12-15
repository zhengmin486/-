import { useEffect, useRef, useState } from "react";
import { WHEEL_ITEMS } from "../data";
import type { WheelItem } from "../types";
import { Icon } from "./Icon";

interface WheelGameProps {
  onBack: () => void;
  onEmit: (name: string, ...args: string[]) => void;
  disabled?: boolean;
  onResult?: (item: WheelItem) => void;
}

const SLICE = 360 / WHEEL_ITEMS.length;
const SPIN_MS = 2600;

function easeOutQuart(progress: number): number {
  return 1 - Math.pow(1 - progress, 4);
}

export function WheelGame({ onBack, onEmit, disabled = false, onResult }: WheelGameProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [resultIndex, setResultIndex] = useState<number | null>(null);
  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const wheelGradient = `conic-gradient(${WHEEL_ITEMS.map(
    (item, index) => `${item.color} ${index * SLICE}deg ${(index + 1) * SLICE}deg`,
  ).join(", ")})`;

  const handleSpin = () => {
    if (spinning || disabled) return;

    let next = Math.floor(Math.random() * WHEEL_ITEMS.length);
    if (next === resultIndex) {
      next = (next + 1 + Math.floor(Math.random() * (WHEEL_ITEMS.length - 1))) % WHEEL_ITEMS.length;
    }

    const startRotation = rotationRef.current;
    const center = next * SLICE + SLICE / 2;
    const jitter = (Math.random() - 0.5) * (SLICE - 22);
    const targetMod = ((-(center + jitter)) % 360 + 360) % 360;
    const currentMod = ((startRotation % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;
    const targetRotation = startRotation + 360 * 5 + delta;

    setResultIndex(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotationRef.current = targetRotation;
      setRotation(targetRotation);
      setResultIndex(next);
      const item = WHEEL_ITEMS[next];
      onResult?.(item);
      onEmit("haptic", "light");
      onEmit("setMood", "happy");
      onEmit("toast", `今晚吃${item.label}！`);
      return;
    }

    setSpinning(true);
    onEmit("haptic", "light");

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / SPIN_MS);
      const value = startRotation + (targetRotation - startRotation) * easeOutQuart(progress);
      rotationRef.current = value;
      setRotation(value);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      rafRef.current = null;
      setSpinning(false);
      setResultIndex(next);
      const item = WHEEL_ITEMS[next];
      onResult?.(item);
      onEmit("setMood", "happy");
      onEmit("toast", `今晚吃${item.label}！`);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const result = resultIndex !== null ? WHEEL_ITEMS[resultIndex] : null;

  return (
    <div className="play-view" aria-label="今晚吃什么转盘">
      <header className="play-bar">
        <button type="button" className="play-back" onClick={onBack} aria-label="返回小小世界">
          <Icon name="chevronLeft" size={18} />
        </button>
        <div className="play-bar-title">
          <strong>今晚吃什么转盘</strong>
          <span>游戏屋</span>
        </div>
      </header>

      <div className="play-scroll wheel-scroll">
        <p className="play-lead">今天吃什么？转一下。</p>

        <div className="wheel-wrap">
          <span className="wheel-pointer" aria-hidden="true" />
          <div
            className="wheel-disc"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <div
              className="wheel-face"
              style={{ background: wheelGradient }}
              aria-hidden="true"
            />
            {WHEEL_ITEMS.map((item, index) => (
              <span
                key={item.label}
                className="wheel-emoji"
                style={{
                  transform: `rotate(${index * SLICE + SLICE / 2}deg) translateY(-84px)`,
                }}
                aria-hidden="true"
              >
                {item.emoji}
              </span>
            ))}
          </div>
          <span className="wheel-hub" aria-hidden="true">
            🍽️
          </span>
        </div>

        <div className="wheel-status" aria-live="polite">
          {result ? (
            <div className="wheel-result" key={result.label}>
              <span className="wheel-result-emoji" aria-hidden="true">
                {result.emoji}
              </span>
              <div>
                <span>今晚就吃</span>
                <strong>{result.label}</strong>
              </div>
            </div>
          ) : spinning ? (
            <div className="wheel-spinning">
              <span className="mini-spinner" aria-hidden="true" />
              正在转…
            </div>
          ) : (
            <div className="wheel-idle">准备开始</div>
          )}
        </div>

        <button
          type="button"
          className="play-cta wheel-cta"
          onClick={handleSpin}
          disabled={spinning || disabled}
        >
          {spinning ? "转动中…" : result ? "再转一次" : "开始转"}
        </button>
      </div>
      <div className="home-indicator" aria-hidden="true" />
    </div>
  );
}