FROM node:22-alpine

# Install PostgreSQL client and other useful tools
RUN apk add --no-cache postgresql-client bash curl

WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY ./ ./

# Create non-root user and switch
RUN addgroup -S app && adduser -S app -G app
USER app

# Expose the port the app runs on
EXPOSE 3000

# Start the application
CMD ["node", "src/index.js"]
