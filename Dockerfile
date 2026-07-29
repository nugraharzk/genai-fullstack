FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy app code
COPY . .

# Build frontend
RUN npm run build

# Expose backend port
EXPOSE 3002

# Start server (backend serves frontend from dist)
CMD ["npm", "start"]
