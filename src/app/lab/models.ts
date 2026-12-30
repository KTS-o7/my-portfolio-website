// A fixed key set and stable server positions make each comparison repeatable.
export function ring(count: number, replicas: number) {
  const slots = Array.from({ length: count * replicas }, (_, i) => ({
    position: (i * 0.61803398875) % 1,
    owner: Math.floor(i / replicas),
  })).sort((a, b) => a.position - b.position);
  return slots;
}

export function compare(before: number, after: number, replicas: number) {
  const owners = [before, after].map((count) => {
    const slots = ring(count, replicas);
    return Array.from({ length: 120 }, (_, i) => {
      const position = (i + 0.5) / 120;
      return (slots.find((slot) => slot.position >= position) ?? slots[0])
        .owner;
    });
  });
  const moved = owners[1].map((owner, i) => owner !== owners[0][i]);
  return {
    moved,
    modulo: moved.filter((_, i) => i % before !== i % after).length,
  };
}

export const initialBreaker = {
  failures: 0,
  remaining: 0,
  blocked: 0,
  event: "Ready",
};
export function request(
  state: typeof initialBreaker,
  offline: boolean,
  threshold: number,
  cooldown: number,
) {
  if (state.remaining > 0)
    return {
      ...state,
      remaining: state.remaining - 1,
      blocked: state.blocked + 1,
      event: "Rejected locally",
    };
  const failures = offline ? state.failures + 1 : 0;
  const trip =
    offline && (state.failures >= threshold || failures >= threshold);
  return {
    ...state,
    failures,
    remaining: trip ? cooldown : 0,
    event: offline ? "Service failed" : "Success",
  };
}

export const initialPool = {
  busy: 0,
  leaked: 0,
  queue: 0,
  expired: 0,
  served: 0,
};
export function batch(
  state: typeof initialPool,
  capacity: number,
  incoming: number,
  leak: boolean,
) {
  // Each batch holds its connections for one tick. Queued requests get one retry.
  const leaked = state.leaked + Number(leak && state.busy > 0);
  const available = capacity - leaked;
  const expired = Math.max(0, state.queue - available);
  const busy = Math.min(available, incoming + state.queue);
  return {
    busy,
    leaked,
    queue: incoming + state.queue - expired - busy,
    expired: state.expired + expired,
    served: state.served + state.busy,
  };
}

// Fixed 32-token reservation per sequence versus pages allocated on demand.
// Rebuild from tick zero so finished sequences release their physical pages.
export function memory(tick: number, size: number) {
  const pages = Array<number>(128 / size).fill(-1);
  const lengths = Array<number>(6).fill(0);
  const targets = [24, 28, 8, 32, 24, 28];
  for (let t = 1; t <= tick; t++) {
    for (let i = 0; i < 6; i++) {
      if (lengths[i] === targets[i]) {
        lengths[i] = 0;
        for (let j = 0; j < pages.length; j++)
          if (pages[j] === i) pages[j] = -1;
      }
      if (t <= i || t > i + targets[i] / 4) continue;
      lengths[i] += 4;
      if (
        Math.ceil(lengths[i] / size) >
        pages.filter((owner) => owner === i).length
      ) {
        const free = pages.indexOf(-1);
        if (free >= 0) pages[free] = i;
      }
    }
  }
  return { pages, lengths };
}
