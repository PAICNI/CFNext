# CFNext optimization plan

## Scope and safety boundary

- Keep the existing Cloudflare Pages deployment model.
- Work only on the independent branch `codex/cfnext-optimization-2026-12-07`.
- Do not deploy, change Cloudflare settings, or modify the production branch as part of this work.
- Preserve existing subscription formats and configuration compatibility unless a change is explicitly documented.

## Confirmed repository observations

- The primary readable implementation is `CFNext-明文版.js` (source version marker 3.1.8).
- The main implementation mixes request handling, configuration, source parsing, subscription generation, caches, and UI-related output in one large file.
- The README describes some packaged frontend/backend artifacts that were not available at the paths checked in the `main` branch. Verify actual release/package assets before promising a split deployment workflow.
- The generated Clash config contained a fixed listener password and listened on `::`; this needs careful credential and exposure handling.
- Subscription conversion had no explicit request timeout or response size cap.
- Custom source URL processing accepted up to 50 URLs per request.

## Changes in this branch so far

- Replaced the fixed listener password in generated configuration with the existing derived/overridable Clash secret.
- Added a 10-second timeout to subscription conversion requests.
- Added declared and decoded response size checks for subscription conversion.
- Reduced custom source URLs processed per request from 50 to 10 to bound fan-out.
- Added a CI workflow for syntax checks and static regression assertions.

## Planned work

1. **P0 security and request bounds**
   - Review all outbound fetches, validate configuration inputs, and cap response sizes where appropriate.
   - Review generated listener binding and credentials; avoid breaking client compatibility without explicit migration notes.
   - Add safe error handling and avoid logging tokens, passwords, UUIDs, or subscription URLs.
2. **P1 node source management**
   - Normalize source results to a single node schema.
   - Deduplicate by canonical endpoint/protocol identity while retaining labels and source attribution.
   - Track source failures and last-success time; retain last known good data where safe.
   - Use bounded concurrency and per-source timeouts.
3. **P1 region classification**
   - Separate explicit region labels from inferred metadata and unknown values.
   - Preserve original names and expose confidence/provenance in management views.
4. **P1 availability and latency**
   - Separate TCP reachability, HTTP health checks, and latency measurements.
   - Bound concurrency and execution time; cache results with timestamps and make stale data visible.
   - Avoid claiming real-world performance without tests from the target runtime/network.
5. **P1 UI and maintainability**
   - Extract pure parsing/config helpers and UI templates incrementally.
   - Keep the Pages advanced-mode entry compatible and document the supported upload artifact.
6. **P1 CI and release**
   - Run syntax/static checks on every pull request.
   - Add unit tests for parsing, deduplication, region mapping, and subscription serialization as those helpers are extracted.
   - Keep deployment manual until checks and a preview deployment have been reviewed.

## Test plan

- `node --check "CFNext-明文版.js"`
- `node tests/static-audit.mjs`
- Regression fixtures for IPv4/IPv6 parsing, labels, duplicates, malformed sources, and empty source results.
- Subscription output checks for Clash/Mihomo, sing-box, and Karing formats.
- Cloudflare Pages preview smoke test with a non-production KV namespace and test credentials.
- Measure request CPU, subrequests, source fetch latency, and cache hit behavior in preview before considering release.

## Known limitations

The current CI checks syntax and a few static invariants only. They do not exercise Cloudflare Workers APIs, KV, subscription clients, real external sources, runtime CPU limits, or end-to-end latency. No production deployment is performed by this workflow.
