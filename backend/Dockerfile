# Backend Dockerfile for PequeMente API
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
# Install all dependencies (prod + dev) so we can run TypeScript compiler during build
RUN npm install --no-audit --no-fund

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build && npm prune --production

# Expose API port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Start the server
CMD ["node", "dist/app.js"]
