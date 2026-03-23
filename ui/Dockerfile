# Stage 1: Build the React application
FROM node:18.18.2-alpine AS build

# Set the working directory
WORKDIR /frontend

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the React application
RUN npm run build

# Clean up unnecessary files
RUN rm -rf node_modules

# Use the official Nginx image to serve the build output
FROM nginx:alpine

# Copy the build output to the Nginx web server directory
COPY --from=build /frontend/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
