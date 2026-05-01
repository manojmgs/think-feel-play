#!/bin/sh
# Docker dev entrypoint for pequemente API
# Installs devDependencies and symlinks workspace packages before starting ts-node-dev

set -e

echo "[entrypoint] Installing API dependencies..."
NODE_ENV=development npm install --no-audit --no-fund --include=dev

# Symlink workspace @pequemente packages into node_modules
PKGS_DIR=/workspace/packages
if [ -d "$PKGS_DIR" ]; then
  echo "[entrypoint] Linking workspace packages..."
  mkdir -p /app/node_modules/@pequemente

  for pkg_dir in "$PKGS_DIR"/*/; do
    if [ -f "${pkg_dir}package.json" ]; then
      pkg_name=$(node -e "try{const n=require('${pkg_dir}package.json').name;console.log(n.split('/')[1]||n)}catch(e){}")
      if [ -n "$pkg_name" ]; then
        echo "[entrypoint]   @pequemente/$pkg_name -> $pkg_dir"
        ln -sfn "$pkg_dir" "/app/node_modules/@pequemente/$pkg_name"
      fi
    fi
  done
else
  echo "[entrypoint] WARNING: /workspace/packages not mounted — workspace packages unavailable"
fi

echo "[entrypoint] Starting dev server..."
exec npm run dev

