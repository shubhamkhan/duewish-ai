# =======================================================
# Stage 1: Build React + TypeScript Frontend
# =======================================================
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build:client

# =======================================================
# Stage 2: Build Java 21 Spring Boot Application
# =======================================================
FROM maven:3.9.6-eclipse-temurin-21 AS backend-builder
WORKDIR /app/backend

# Copy the backend Maven project and download dependencies
COPY backend/pom.xml ./
RUN mvn dependency:go-offline -B

# Copy Spring Boot Java sources
COPY backend/src ./src

# Copy built React frontend into Spring Boot static resources
COPY --from=frontend-builder /app/backend/src/main/resources/static ./src/main/resources/static

# Package executable JAR
RUN mvn clean package -B

# =======================================================
# Stage 3: Minimal Production JRE Runtime
# =======================================================
FROM eclipse-temurin:21-jre-alpine AS runner
WORKDIR /app

ENV PORT=8080
ENV SPRING_PROFILES_ACTIVE=production

# Copy JAR from backend-builder
COPY --from=backend-builder /app/backend/target/duewise-ai-*.jar app.jar

# Google Cloud Run binds to PORT environment variable (default 8080)
EXPOSE 8080

ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
