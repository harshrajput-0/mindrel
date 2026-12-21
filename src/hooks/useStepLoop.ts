"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Plays a script over and over: each step waits, then changes the state.
// Only runs while `active` is true (the card is on screen). With reduced motion it
// shows the last frame and does not play.
export type LoopStep<S> = [wait: number, change: (state: S) => S];

const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function useStepLoop<S>(script: LoopStep<S>[], initial: S, active: boolean): S {
  const [state, setState] = useState<S>(initial);
  const [lap, setLap] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || reduced) return;
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      const step = script[index];
      if (!step) {
        setState(initial);
        setLap((n) => n + 1);
        return;
      }
      timer = setTimeout(() => {
        setState(step[1]);
        index += 1;
        next();
      }, step[0]);
    };
    next();
    return () => clearTimeout(timer);
  }, [active, reduced, lap, script, initial]);

  return reduced ? script.reduce((s, [, change]) => change(s), initial) : state;
}
