import io
import json
from pathlib import Path
from threading import BoundedSemaphore
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles

root = Path(__file__).resolve().parent
model = None
if (root / "animal.onnx").exists():
    labels = json.loads((root / "labels.json").read_text())
    if sorted(labels) != ["Birds", "Ocean_Animals", "Other", "Pets"]:
        raise ValueError("Unexpected label set")
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = opt.inter_op_num_threads = 1
    opt.enable_cpu_mem_arena = False
    model = ort.InferenceSession(str(root / "animal.onnx"), sess_options=opt, providers=["CPUExecutionProvider"])
app = FastAPI(title="WildLens", docs_url=None, redoc_url=None, openapi_url=None)
lock = BoundedSemaphore(1)
limit = 10 * 1024 * 1024

def prepare(data):
    with Image.open(io.BytesIO(data), formats=["JPEG","PNG","WEBP"]) as im:
        if im.width * im.height > 20_000_000 or max(im.size) > 15 * min(im.size):
            raise HTTPException(413, "Please resize this photo to 20 megapixels or less and crop extreme panoramas.")
        im = ImageOps.exif_transpose(im).convert("RGB")
        w,h = im.size
        w,h = int(256*w/min(w,h)), int(256*h/min(w,h))
        im = im.resize((w,h), Image.Resampling.BILINEAR)
        x,y = round((w-224)/2),round((h-224)/2)
        image = np.asarray(im.crop((x,y,x+224,y+224)),dtype=np.float32)/255
        image = (image-np.float32([0.485,0.456,0.406]))/np.float32([0.229,0.224,0.225])
        return np.ascontiguousarray(image.transpose(2,0,1)[None])

@app.get("/health")
def health():
    return {"status":"ok", "model_ready":model is not None}

@app.post("/predict")
def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(503,"Model pending. Use the n8n connection.")
    if not lock.acquire(timeout=5):
        raise HTTPException(503,"The scanner is busy. Please try again.")
    try:
        data = file.file.read(limit+1)
        if len(data)>limit:
            raise HTTPException(413,"Choose an image up to 10 MB.")
        try:
            photo = prepare(data)
        except (ValueError, OSError, Image.DecompressionBombError):
            raise HTTPException(400,"Choose a readable JPG, PNG or WebP.")
        scores = model.run(None,{"photo":photo})[0][0]
        probs = np.exp(scores-scores.max())
        best = int(probs.argmax())
        conf = float(probs[best]/probs.sum())
        return {"category": labels[best] if conf>=.7 else "Other", "confidence": round(conf,4),
                "filename":Path(file.filename or "photo.jpg").name, "saved_path":None}
    finally:
        lock.release()

app.mount("/", StaticFiles(directory=root/"public",html=True),name="site")
