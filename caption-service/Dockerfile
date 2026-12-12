FROM python:3.12-slim
RUN pip install --no-cache-dir -U "yt-dlp[default,curl-cffi]"
WORKDIR /app
COPY app.py .
CMD ["sh", "-c", "pip install -q -U 'yt-dlp[default,curl-cffi]' >/dev/null 2>&1; python app.py"]
