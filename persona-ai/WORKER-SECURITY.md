# PersonaAI Worker security — required before premium re-enable

Version 1.0.0.30 (versionCode 34) makes free on-device Instant reactions the
main product and pauses new premium FAL creation plus new credit purchases.
Existing credits, PRO/PRO+ entitlements, purchase restore, library access and
already-created pending jobs are preserved.

## Why premium is paused

The Cloudflare Worker source is not in this repository. In the client,
`create_job` sends a userId, but the expensive actions
`analyze_idea`, `generate_background_only`, `generate_animated_reaction`
and `check_video` do not consistently carry and prove a paid job. A direct
caller may therefore be able to spend the owner's FAL balance without the
app. A client-side gate cannot fix direct Worker calls or old app versions.

## Worker changes required

1. Require `userId` + `jobId` on every expensive action and verify in KV/D1
   that the job belongs to that user, is unpaid/reserved exactly once, and
   has not already consumed each stage.
2. Make stage transitions idempotent: one background and one video per job;
   replay returns the existing result instead of calling FAL again.
3. Deduct/reserve credit atomically before the first paid FAL call; refund
   exactly once on terminal failure.
4. Rate-limit by user and IP; enforce a global daily FAL spend cap and a
   per-user daily cap. Reject oversized images/prompts.
5. Never accept arbitrary `statusUrl`/`responseUrl`; derive them from the
   stored FAL request ID and allow only expected FAL hosts.
6. Authenticate users with a server-issued token (or Play Integrity-backed
   session), not a self-chosen localStorage UUID alone.
7. Keep the FAL key only as a Worker secret; rotate it if it was ever exposed.
8. Add abuse alerts/logs for rejected expensive actions and daily spend.

Only after these are deployed and tested should `premium-guard.js` be removed
or switched on in a later version. Do not re-enable purchases before premium
creation works end-to-end.
