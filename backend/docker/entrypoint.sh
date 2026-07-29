#!/bin/bash
set -e
echo "Running migrations..."
alembic upgrade head
echo "Migrations complete, starting Uvicorn..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
