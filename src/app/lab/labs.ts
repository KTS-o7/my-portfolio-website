export const labs = [
  [
    "consistent-hashing",
    "Consistent hashing",
    "Add a server and see how many keys change hands.",
    "systems/consistent-hashing",
  ],
  [
    "circuit-breaker",
    "Circuit breaker",
    "Take a service offline and watch the breaker test for recovery.",
    "systems/circuit-breakers-distributed-systems",
  ],
  [
    "connection-pool",
    "Connection pool",
    "Push a database pool to its limit and track the waiting requests.",
    "systems/connection-pool-exhaustion",
  ],
  [
    "paged-attention",
    "PagedAttention",
    "Compare two ways to allocate GPU memory as sequences grow.",
    "ml/kv-cache-paged-attention",
  ],
  [
    "two-phase-commit",
    "Two-phase commit",
    "Can three databases agree to save an order before time runs out?",
    "systems/two-phase-commit",
  ],
] as const;

export type Slug = (typeof labs)[number][0];
