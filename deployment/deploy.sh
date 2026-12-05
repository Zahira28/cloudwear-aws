
#!/usr/bin/env bash

set -euo pipefail

export PATH="$HOME/.local/node24/bin:$PATH"

cd "$HOME/cloudwear-aws"

echo "Updating CloudWear..."

git pull --ff-only origin main

echo "Installing production dependencies..."

npm ci --omit=dev

echo "Checking database and storage..."

npm run test:db
npm run test:storage

echo "Restarting CloudWear..."

sudo systemctl restart cloudwear

echo "Checking application..."

curl --fail --retry 5 --retry-connrefused \
    --retry-delay 2 \
    http://127.0.0.1:3000/health

curl --fail http://127.0.0.1:3000/ready

echo "CloudWear deployment completed."