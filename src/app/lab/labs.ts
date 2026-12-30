export const labs = [
  [
    "consistent-hashing",
    "Consistent hashing",
    "Why would adding one server move 90 of 120 user profiles?",
    "systems/consistent-hashing",
  ],
  [
    "circuit-breaker",
    "Circuit breaker",
    "Should a shop keep sending payments to a bank that’s offline?",
    "systems/circuit-breakers-distributed-systems",
  ],
  [
    "connection-pool",
    "Connection pool",
    "Why do product searches slow down when the database is fast?",
    "systems/connection-pool-exhaustion",
  ],
  [
    "paged-attention",
    "PagedAttention",
    "Why can’t a fifth chat start when the GPU still has unused memory?",
    "ml/kv-cache-paged-attention",
  ],
  [
    "two-phase-commit",
    "Two-phase commit",
    "How can a shop avoid charging you for an order it can’t fill?",
    "systems/two-phase-commit",
  ],
] as const;

export type Slug = (typeof labs)[number][0];
