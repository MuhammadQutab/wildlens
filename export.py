import json
from pathlib import Path
import numpy as np
import torch
from torchvision import models
import onnxruntime as ort

labels=json.loads(Path("labels.json").read_text())
assert isinstance(labels,list) and sorted(labels)==["Birds","Ocean_Animals","Other","Pets"]
model=models.mobilenet_v3_small(weights=None)
model.classifier[3]=torch.nn.Linear(model.classifier[3].in_features,len(labels))
model.load_state_dict(torch.load("animal_sorter.pth",map_location="cpu",weights_only=True),strict=True)
model.eval()
torch.set_num_threads(1)
torch.manual_seed(42)
test=torch.randn(1,3,224,224)
torch.onnx.export(model,test,"animal.onnx",opset_version=17,dynamo=False,
                  input_names=["photo"],output_names=["scores"])
session=ort.InferenceSession("animal.onnx",providers=["CPUExecutionProvider"])
with torch.inference_mode():
    for x in (test, torch.zeros_like(test),torch.randn_like(test)):
        y=session.run(None,{"photo":x.numpy()})[0]
        np.testing.assert_allclose(y,model(x).numpy(),rtol=1e-4,atol=1e-4)
print("Converted model matched PyTorch.")
