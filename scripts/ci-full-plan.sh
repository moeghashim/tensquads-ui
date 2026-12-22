#!/bin/sh
# Plans the Playwright shard of a full plan and writes manifest.json. Any other plan needs no work here.
# Environment: PLAN_MODE, SHARD_INDEX, GITHUB_STEP_SUMMARY, PREVIEW_PREBUILT=1.
set -eu
[ "${PLAN_MODE:-}" = full ] || exit 0

node --version
node -e 'if (typeof RegExp.escape !== "function") throw new Error("Full planning requires RegExp.escape")'
start=$(date +%s)
node scripts/e2e-shards.mjs --plan-full "$SHARD_INDEX/14" > manifest.json
node -e '
	const m = require("./manifest.json");
	console.log("### Full shard " + m.shardIndex + "/" + m.shardCount);
	console.log("- Kind: " + m.kind + "\n- Reason: " + (m.reason ?? "none"));
	console.log("- Inventory: " + m.inventoryDigest);
' >> "$GITHUB_STEP_SUMMARY"
echo "- Planning time: $(($(date +%s) - start)) s" >> "$GITHUB_STEP_SUMMARY"
