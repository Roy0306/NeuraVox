
FROM python:3.12-slim

WORKDIR /app

COPY backend/ ./backend/
COPY frontend/ ./frontend/

ENV PORT=8000
ENV DOCKER=1
ENV PYTHONUNBUFFERED=1

EXPOSE 8000

CMD ["python", "backend/server.py"]
