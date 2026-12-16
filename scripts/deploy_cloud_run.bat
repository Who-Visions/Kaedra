@echo off
REM ====================================================
REM  RETIRED in the Muse Native migration.
REM  Deploying Kaedra to Google Cloud Run is gone: there is
REM  no GCP project and no Cloud Run service any more.
REM  Kaedra runs natively on this box — see server.py
REM  (http://127.0.0.1:8080), backed by the Muse Native
REM  client (kaedra/core/muse_native.py, local Ollama).
REM ====================================================
echo [retired] scripts/deploy_cloud_run.bat — Cloud Run deployment is retired.
echo           Native equivalent: run the local server (server.py, http://127.0.0.1:8080).
exit /b 0
