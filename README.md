# WildLens

[Open WildLens](https://muhammadqutab.github.io/wildlens/) · [Photo scanner](https://muhammadqutab.github.io/wildlens/scan.html)

Interactive field guide and photo scanner built with HTML, CSS and JavaScript. Choose a photo or sample, then use Connect n8n to configure your own compatible HTTPS webhook. The site includes no model weights, server credentials or default endpoint.

The scanner posts multipart fields data (image) and question (text). It expects JSON with source (MobileNetV3 or Gemini), title and message. The configured service receives the photo. Use only a trusted endpoint.

Font licences are included in this repository.
