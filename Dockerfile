FROM python:3.11-slim AS runtime
ENV OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
FROM runtime AS convert
RUN pip install --no-cache-dir torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir onnx==1.19.0
COPY labels.json model-store/animal_sorter.pth export.py ./
RUN echo "b73b4fa33653ff605bc6128e3ef720c2e45a0bd39f107f1fb4234cb2a124103c  animal_sorter.pth" | sha256sum -c -
RUN python export.py
FROM runtime
COPY --from=convert /srv/animal.onnx ./animal.onnx
COPY labels.json app.py ./
COPY index.html scan.html app.js style.css wildlens.svg *.webp *.ttf *-license.txt ./public/
RUN python -c "import app,io; from fastapi import UploadFile; print(app.predict(UploadFile(file=io.BytesIO(open('public/animal0.webp','rb').read()),filename='sample.webp')))"
USER 10001
CMD ["sh","-c","exec uvicorn app:app --host 0.0.0.0 --port ${PORT:-10000} --workers 1"]
