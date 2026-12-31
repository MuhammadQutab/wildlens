# WildLens

[Open the scanner](https://muhammadqutab.github.io/wildlens/scan.html)

WildLens uses MobileNetV3 for pets, birds and ocean animals. Predictions under 70% return Other. The score can be wrong, especially for unrelated images.

GitHub Pages sends photos to https://wildlens-model-qutab.vercel.app/predict. Vercel forwards /predict and /health to the same service. The model runs privately on the server without Colab and does not save photos. Files over 4 MB are resized in the browser.

Connect n8n optionally sends the image (data) and question to your trusted production webhook instead. Set the workflow Predict node to POST multipart file to https://wildlens-model-qutab.vercel.app/predict. Only the workflow can invoke Gemini. Keep all keys and bearer tokens in n8n.

Font licences are included.
