# ==========================================================
# Production Python / Django Backend & Template Server
# ==========================================================
FROM python:3.12-slim AS production

# Install system dependencies (certificates, sqlite, build tools)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    gcc \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=10000

# Copy Python requirements and install
COPY Backend/requirements.txt ./Backend/
RUN pip install --no-cache-dir -r ./Backend/requirements.txt

# Copy Backend source code, static assets, templates and database
COPY Backend/ ./Backend/

# Ensure entrypoint is executable
RUN chmod +x ./Backend/entrypoint.sh

# Render / Cloud port
EXPOSE 10000

# Set working directory to Backend
WORKDIR /app/Backend

# Run entrypoint script (migrations + collectstatic + gunicorn)
CMD ["./entrypoint.sh"]
