FROM python:3.11-slim AS runtime
ENV OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
FROM runtime AS convert
COPY . .
RUN mkdir -p /converted && if [ -f animal_sorter.pth ] || [ -f labels.json ]; then pip install --no-cache-dir torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir onnx==1.19.0 && python export.py && cp animal.onnx labels.json /converted/; fi
FROM runtime
COPY --from=convert /converted/ ./
COPY app.py ./
COPY *.html *.css *.js *.ttf *.webp *-license.txt ./public/
USER 10001
CMD ["sh","-c","exec uvicorn app:app --host 0.0.0.0 --port ${PORT:-10000} --workers 1"]
