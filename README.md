# CanaryKit

An inspectable feature-flag evaluator for targeted releases and deterministic percentage rollouts.

```bash
npm start
# http://localhost:4400
```

No dependency installation is required on Node 24.

## Evaluation contract

1. Disabled flags return their default variation.
2. Rules are evaluated in order.
3. Every condition in a rule must match.
4. Percentage rules use a stable SHA-256 bucket of flag key + identity key.
5. Fallthrough is explicit.
6. Every response includes the reason, matching rule, bucket, and request ID.

Stable bucketing keeps the same person in the same variation while isolating assignments between flags. Rule evaluation remains pure, making it safe to embed in an edge worker or SDK.

The service includes three example flags, a decision workbench, an in-memory audit feed, six unit tests, a non-root Docker image, and CI.

Read [evaluation semantics](docs/EVALUATION.md) and [production notes](docs/PRODUCTION.md).
