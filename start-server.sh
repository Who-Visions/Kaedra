#!/usr/bin/env bash
# Start the Kaedra FastAPI server (local checkout, Muse Native).
# Usage: bash ~/workspace/Kaedra/start-server.sh
# Serves http://127.0.0.1:8080 — see MUSE_NATIVE_MIGRATION.md for status.
# The native model engine is Ollama on 127.0.0.1:11434; start it first
# if it is not already running (home-persistent: ~/workspace/ollama).
set -e
cd "$(dirname "$0")"
if ! curl -sf -m 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
  echo "[*] Ollama not running — starting it..."
  nohup ~/workspace/ollama/bin/ollama serve >/tmp/ollama-serve.log 2>&1 &
  for _ in $(seq 1 20); do
    curl -sf -m 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1 && break
    sleep 1
  done
fi
exec .venv/bin/python -m uvicorn kaedra.api.main:app --host 127.0.0.1 --port 8080
