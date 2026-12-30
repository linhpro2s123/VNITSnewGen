FROM python:3.12-slim
WORKDIR /app
RUN groupadd --system catalog && useradd --system --gid catalog --create-home catalog
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY catalog.py ./
USER catalog
ENTRYPOINT ["python", "/app/catalog.py"]
