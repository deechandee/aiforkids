FROM python:3.11-slim

WORKDIR /app
COPY . /app

ENV PORT=8092
EXPOSE 8092

CMD ["sh", "-c", "python3 server.py ${PORT:-8092}"]
