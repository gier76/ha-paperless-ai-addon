# syntax=docker/dockerfile:1
# HA add-on wrapper for the published Paperless-AI image (upstream: github.com/clusterzx/paperless-ai).
# The supervisor build only layers the entry wrapper on top of the published image —
# no npm/source build inside the add-on (keeps builds fast and offline-robust).
# To update: bump the image tag below + the add-on version, then push.
FROM clusterzx/paperless-ai:4.12.0-cpu

# Allow embedding via iframe in the Home Assistant frontend (sidebar dashboard).
# Upstream CSP sends frame-ancestors 'self', which blocks the HA origin (:8123).
# Single literal patch in the server bundle; kept here so it survives upstream updates.
RUN sed -i "s|frame-ancestors 'self';|frame-ancestors 'self' http://192.168.1.21:8123 http://localhost:8123 http://homeassistant.local:8123;|" /app/dist/server/http/app.js

COPY entry.js /opt/paperless-ai-entry.js

# Keep all app state (SQLite config, vector index, OCR caches) in the add-on's
# persistent /data directory (included in HA backups).
ENV PAPERLESS_AI_DATA_DIR=/data

CMD ["node", "/opt/paperless-ai-entry.js"]
