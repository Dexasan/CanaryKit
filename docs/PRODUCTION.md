# Production notes

A production control plane should version every flag mutation, require review for sensitive flags, sign configuration bundles, and stream changes to regional evaluators. Evaluators should serve the last verified bundle during control-plane outages.

Protect context attributes as customer data. Avoid placing secrets or unnecessary personal information in evaluation contexts. Audit administrative mutations separately from high-volume evaluation telemetry, and sample the latter by policy.
