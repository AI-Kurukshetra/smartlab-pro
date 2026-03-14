type CounterMap = Map<string, number>;

const counters: CounterMap = new Map();

export function incrementCounter(name: string, delta = 1): void {
  const current = counters.get(name) ?? 0;
  counters.set(name, current + delta);
}

export function getCounters(): Record<string, number> {
  return Object.fromEntries(counters.entries());
}
