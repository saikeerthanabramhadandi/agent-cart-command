import { useEffect, useRef, useState } from "react";

/** Client-only interval tick counter (0,1,2…). Never runs during SSR. */
export function useTick(ms = 2000) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return tick;
}

/** Animates a number toward a drifting live value. */
export function useDriftingNumber(base: number, drift: number, ms = 2400) {
  const [value, setValue] = useState(base);
  const baseRef = useRef(base);
  useEffect(() => {
    const id = setInterval(() => {
      baseRef.current = baseRef.current + Math.random() * drift;
      setValue(Number(baseRef.current.toFixed(2)));
    }, ms);
    return () => clearInterval(id);
  }, [drift, ms]);
  return value;
}

/** Progressively reveals items from a rotating source list, newest first. */
export function useStream<T>(source: T[], ms = 3200, start = 3) {
  const [items, setItems] = useState<T[]>(() => source.slice(0, start));
  const cursor = useRef(start);
  useEffect(() => {
    if (source.length === 0) return;
    const id = setInterval(() => {
      const next = source[cursor.current % source.length] as T;
      cursor.current += 1;
      setItems((prev) => [next, ...prev].slice(0, 40));
    }, ms);
    return () => clearInterval(id);
  }, [source, ms]);
  return items;
}

export function useClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-US", { hour12: false, timeZone: "UTC" }) + " UTC";
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
