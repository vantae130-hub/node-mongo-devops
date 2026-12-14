# Small official Node.js 20 image based on Alpine Linux
FROM node:20-alpine
# Run Node and Express in production mode
ENV NODE_ENV=production
# Folder inside the image where the app lives
WORKDIR /app
# Copy only the package files first, so Docker can cache the install layer
COPY package.json package-lock.json ./
# Install the exact locked versions, without test tools (jest, supertest)
RUN npm ci --omit=dev && npm cache clean --force
# Copy the application code (changes often, so it comes after the install)
COPY src ./src
# Run as the built-in non-root user, for security
USER node
# Document the port the app listens on
EXPOSE 3000
# Docker marks the container healthy only when /health returns 200 (DB connected)
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/health || exit 1
# Start the app directly with node, so it receives stop signals
CMD ["node", "src/server.js"]
