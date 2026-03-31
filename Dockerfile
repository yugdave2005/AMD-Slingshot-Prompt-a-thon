# Step 1: Build the React Application
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Step 2: Serve with Nginx for Cloud Run
FROM nginx:alpine
# Copy the custom nginx config for port 8080 handling and SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copy the built React app to Nginx's web root
COPY --from=build /app/dist /usr/share/nginx/html

# Expose the default Cloud Run port
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
