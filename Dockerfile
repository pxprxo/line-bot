FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Remove devDependencies to keep the final image small
RUN npm prune --production

# Expose port
EXPOSE 3000

# Start the bot
CMD ["npm", "start"]
