#!/usr/bin/env bash
# Deploys the built site (dist/ and dist-edge/) to S3 + CloudFront. Frontend only: never touches the API.
#
# Needs, in the environment or in frontend/.env.deploy (gitignored; the repo is public):
#   SITE_BUCKET                 S3 bucket name
#   CLOUDFRONT_DISTRIBUTION_ID  distribution id
#   CLOUDFRONT_FUNCTION_NAME    the site router function (associated with viewer-request AND viewer-response)
#
# Run from frontend/ after `VITE_API_URL="" npm run build`:  bash scripts/deploy-site.sh
# Order matters: files go up first, then the function that routes to them, then the cache is cleared.
# Never uses `s3 sync --delete`, and never uploads videos (only their poster JPGs).
set -euo pipefail

cd "$(dirname "$0")/.."
[ -f .env.deploy ] && set -a && . ./.env.deploy && set +a
: "${SITE_BUCKET:?set SITE_BUCKET}" "${CLOUDFRONT_DISTRIBUTION_ID:?set CLOUDFRONT_DISTRIBUTION_ID}" "${CLOUDFRONT_FUNCTION_NAME:?set CLOUDFRONT_FUNCTION_NAME}"
[ -f dist/index.html ] && [ -f dist/404.html ] && [ -f dist-edge/site-router.js ] || { echo "Run the build first." >&2; exit 1; }
grep -q 'localhost:8787' dist/assets/*.js && { echo "Bundle points at localhost: build with VITE_API_URL=\"\"." >&2; exit 1; }

S3="s3://${SITE_BUCKET}"
HTML=(--cache-control no-cache --content-type "text/html; charset=utf-8")

upload_assets() {
  aws s3 sync dist/assets "$S3/assets" --cache-control "public,max-age=31536000,immutable"
}

upload_pages() {
  # Every prerendered page (dist/**/index.html) and the app shell. 404.html is separate: it carries status=404.
  aws s3 sync dist "$S3" --exclude "*" --include "*.html" --exclude "404.html" "${HTML[@]}"
  aws s3 cp dist/404.html "$S3/404.html" "${HTML[@]}" --metadata status=404
}

upload_crawl_files() {
  for f in robots.txt llms.txt llms-full.txt; do
    aws s3 cp "dist/$f" "$S3/$f" --cache-control "public,max-age=3600" --content-type "text/plain; charset=utf-8"
  done
  aws s3 cp dist/sitemap.xml "$S3/sitemap.xml" --cache-control "public,max-age=3600" --content-type "application/xml"
  for f in favicon.ico apple-touch-icon.png og-image.png; do
    aws s3 cp "dist/$f" "$S3/$f" --cache-control "public,max-age=86400"
  done
  aws s3 sync dist/videos "$S3/videos" --exclude "*" --include "*.jpg" --cache-control "public,max-age=604800"
}

publish_function() {
  local etag
  etag=$(aws cloudfront describe-function --name "$CLOUDFRONT_FUNCTION_NAME" --query ETag --output text)
  etag=$(aws cloudfront update-function --name "$CLOUDFRONT_FUNCTION_NAME" --if-match "$etag" \
    --function-config "Comment=Site router: slash URLs and app shell and real 404,Runtime=cloudfront-js-2.0" \
    --function-code fileb://dist-edge/site-router.js --query ETag --output text)
  aws cloudfront publish-function --name "$CLOUDFRONT_FUNCTION_NAME" --if-match "$etag" --query 'FunctionSummary.Status' --output text
}

upload_assets
upload_pages
upload_crawl_files
publish_function
bash scripts/associate-site-router.sh
aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths "/*" --query 'Invalidation.Id' --output text
