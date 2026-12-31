# WildLens on Render

This deployment branch runs the photo scanner as a single free Docker web service. The GitHub Pages site uses the main branch.

The web server serves only the explicitly copied frontend assets. GET /health distinguishes site availability from model readiness. POST /predict takes a multipart image named file. When weights are unavailable the scanner requires an n8n webhook and the direct endpoint returns HTTP 503. The service never supplies simulated results.

Keep model files out of public Git. In a private build context, provide animal_sorter.pth and labels.json from the same training run alongside the Dockerfile. The conversion stage compares ONNX and PyTorch outputs before the runtime image is built. Keep any Gemini and MCP credentials in n8n.
