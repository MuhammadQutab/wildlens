# WildLens

This branch runs the WildLens website and MobileNetV3 scanner on Render. GitHub Pages uses main. Keep model-store private. Render needs read access to the pinned submodule. Only the model weights from that checkout enter the conversion stage. The final container serves static assets from public and runs ONNX on CPU.

GET /health checks readiness. POST /predict takes a multipart file field. The optional n8n connection sends data and question to your chosen production webhook for Gemini fallback. Keep credentials in n8n.
