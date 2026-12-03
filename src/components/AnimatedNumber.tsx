"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  format: (n: number) => string;
  durationMs?: number;
  animateOnMount?: boolean;
  className?: string;
}

export function AnimatedNumber({
  value,
  format,
  durationMs = 460,
  animateOnMount = false,
  className,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState<number>(() =>
    animateOnMount ? 0 : value
  );
  const previousRef = useRef<number>(animateOnMount ? 0 : value);

  useEffect(() => {
    const startVal = previousRef.current;
    const targetVal = Number.isFinite(value) ? value : 0;

    if (startVal === targetVal) {
      setDisplayValue(targetVal);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || durationMs <= 0) {
      previousRef.current = targetVal;
      setDisplayValue(targetVal);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic untuk rasa berhenti yang lembut
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startVal + (targetVal - startVal) * eased;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = targetVal;
        setDisplayValue(targetVal);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      previousRef.current = targetVal;
    };
  }, [value, durationMs]);

  return <span className={className}>{format(displayValue)}</span>;
}
