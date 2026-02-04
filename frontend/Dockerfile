# Use a small Node image
FROM node:20-alpine

# Inside the container
WORKDIR /app

# Install dependencies first (better cache)
COPY package*.json ./
RUN npm install

# Copy the rest of the frontend code
COPY . .

# Expose port 80 (Vite will run on 80)
EXPOSE 80

# Run Vite dev server on port 80, listening on all interfaces
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "80"]
