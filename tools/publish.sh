#!/bin/bash
# Builds the site and puts dist/ on the gh-pages branch.
set -e
cd "$(dirname "$0")/.."; npm run build; touch dist/.nojekyll
T=$(mktemp -d); cp -R dist/. "$T"; cd "$T"; git init -q -b gh-pages; git add -A
git commit -q -m "Publish the 2026 story" -m "Built from main with npm run build." -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git push -q -f https://github.com/Optimal-Research-Team/optimal-2026.git gh-pages; rm -rf "$T"
