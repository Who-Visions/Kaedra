# Use Python 3.12 Slim for better performance and smaller image size
FROM python:3.12-slim

# Allow statements and log messages to immediately appear in the logs
ENV PYTHONUNBUFFERED True
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONPATH /app

# Copy local code to the container image.
WORKDIR /app
COPY . ./

# Install production dependencies.
# We use --no-cache-dir to keep the image small.
RUN pip install --no-cache-dir -r requirements.txt

# Run the web service on container startup.
# Gunicorn with Uvicorn workers for production-grade reliability and performance.
# NOTE: the Muse Native engine needs Ollama reachable from the container
# (set MUSE_NATIVE_OLLAMA_URL, e.g. http://host.docker.internal:11434).
# PORT defaults to 8080 if unset (was set by Cloud Run).
ENV PORT 8080
CMD exec gunicorn --bind :$PORT --workers 1 --worker-class uvicorn.workers.UvicornWorker --timeout 0 kaedra.api.main:app
