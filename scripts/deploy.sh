
#!/usr/bin/env bash
set -euo pipefail
SERVER=root@griffinfriedman.com

# Build the angular app
(cd dashboard && npm run build)

# Copy over the angular dist
rsync -avz --delete dashboard/dist/dashboard/browser/ root@griffinfriedman.com:/var/www/temp-log/dashboard/dist/dashboard/browser

# Update and restart the API
ssh "$SERVER" 'export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && cd /var/www/temp-log && git pull && pm2 restart temp-log'