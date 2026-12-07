#!/bin/sh
set -e

cat > /usr/share/nginx/html/ge-televerse-config.js <<EOF
window.__GE_TELEVERSE_CONFIG__ = {
  API_BASE_URL: "${API_BASE_URL:-/api}"
};
EOF

echo "Runtime configuration generated."