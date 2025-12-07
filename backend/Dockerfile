# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files first (to cache dependencies)
COPY package*.json ./

# Install ALL dependencies (including devDependencies for TypeScript)
RUN npm install

# Copy source code
COPY . .

# Build TypeScript to JavaScript (creates /dist folder)
RUN npm run build

# Stage 2: Production Run
FROM node:18-alpine

WORKDIR /app

# Copy package files again
COPY package*.json ./

# Install ONLY production dependencies (saves space)
RUN npm install --only=production

# Copy the compiled JS from the builder stage
COPY --from=builder /app/dist ./dist

# Cloud Run injects the PORT environment variable automatically
ENV PORT=8080
ENV PROJECT_ID=${PROJECT_ID}
ENV DATABASE_ID=${DATABASE_ID}

EXPOSE 8080

# Start the application
CMD ["npm", "start"]