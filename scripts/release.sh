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

if [ -n "$(git status --porcelain)" ]; then
  echo "Working tree not clean, commit or stash first."
  exit 1
fi

# Checks before touching anything
npm run lint
npm test

# Update version in package.json and manifest.json (Chrome reads the manifest)
npm version "$VERSION" --no-git-tag-version
node -e "const fs=require('fs');const m=JSON.parse(fs.readFileSync('manifest.json','utf8'));m.version='$VERSION';fs.writeFileSync('manifest.json',JSON.stringify(m,null,2)+'\n')"

# Build
npm run build

# Zip
rm -f voicekit.zip
cd dist && zip -r ../voicekit.zip . && cd ..

# Commit + tag
git add package.json package-lock.json manifest.json
git commit -m "chore: release $TAG"
git tag "$TAG"
git push
git push origin "$TAG"

# GitHub release
gh release create "$TAG" voicekit.zip --title "$TAG" --notes "See commit history for changes."

echo "Done: https://github.com/jeremio/voicekit/releases/tag/$TAG"
