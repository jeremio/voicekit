#!/usr/bin/env bash
set -e

VERSION=$1

if [ -z "$VERSION" ]; then
  echo "Usage: npm run release <version>"
  echo "Example: npm run release 0.1.1"
  exit 1
fi

TAG="v$VERSION"

echo "Releasing $TAG..."

# Update version in package.json
npm version "$VERSION" --no-git-tag-version

# Build
npm run build

# Zip
rm -f voicekit.zip
cd dist && zip -r ../voicekit.zip . && cd ..

# Commit + tag
git add package.json package-lock.json
git commit -m "chore: release $TAG"
git tag "$TAG"
git push
git push origin "$TAG"

# GitHub release
gh release create "$TAG" voicekit.zip --title "$TAG" --notes "See commit history for changes."

echo "Done: https://github.com/jeremio/voicekit/releases/tag/$TAG"
