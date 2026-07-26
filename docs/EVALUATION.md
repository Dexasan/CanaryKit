# Evaluation semantics

Percentage rollout uses the first four bytes of SHA-256 over `flagKey:contextKey`, reduced to a bucket from 0.00 through 99.99. Including the flag key prevents accidental correlation between unrelated experiments.

Targeting rules are ordered and use AND semantics. Supported operators are exact match, membership, and substring containment. Production implementations should validate rules on write, compile them once, and distribute signed configuration snapshots.

Decisions are explainable: `FLAG_DISABLED`, `TARGET_MATCH`, `ROLLOUT_MATCH`, or `FALLTHROUGH`.
