#!/usr/bin/env bash
# Makes sure the site router function runs on viewer-request AND viewer-response of the DEFAULT behavior.
# Idempotent: does nothing when both are already set. Leaves every other behavior (/api/*) untouched.
set -euo pipefail

cd "$(dirname "$0")/.."
[ -f .env.deploy ] && set -a && . ./.env.deploy && set +a
: "${CLOUDFRONT_DISTRIBUTION_ID:?set CLOUDFRONT_DISTRIBUTION_ID}" "${CLOUDFRONT_FUNCTION_NAME:?set CLOUDFRONT_FUNCTION_NAME}"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
aws cloudfront get-distribution-config --id "$CLOUDFRONT_DISTRIBUTION_ID" > "$work/current.json"
function_arn=$(aws cloudfront describe-function --name "$CLOUDFRONT_FUNCTION_NAME" --query 'FunctionSummary.FunctionMetadata.FunctionARN' --output text)

changed=$(python3 - "$work/current.json" "$work/config.json" "$function_arn" <<'PY'
import json, sys
src, dst, arn = sys.argv[1:4]
config = json.load(open(src))["DistributionConfig"]
assoc = config["DefaultCacheBehavior"].setdefault("FunctionAssociations", {"Quantity": 0, "Items": []})
items = [i for i in assoc.get("Items", []) if i["EventType"] not in ("viewer-request", "viewer-response")]
wanted = [{"FunctionARN": arn, "EventType": e} for e in ("viewer-request", "viewer-response")]
before = sorted((i["EventType"], i["FunctionARN"]) for i in assoc.get("Items", []))
after_items = items + wanted
after = sorted((i["EventType"], i["FunctionARN"]) for i in after_items)
assoc["Items"], assoc["Quantity"] = after_items, len(after_items)
json.dump(config, open(dst, "w"))
print("yes" if before != after else "no")
PY
)

if [ "$changed" = "no" ]; then
  echo "Site router already on viewer-request and viewer-response."
  exit 0
fi
etag=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["ETag"])' "$work/current.json")
aws cloudfront update-distribution --id "$CLOUDFRONT_DISTRIBUTION_ID" --if-match "$etag" --distribution-config "file://$work/config.json" --query 'Distribution.Status' --output text
echo "Associated the site router with viewer-request and viewer-response."
