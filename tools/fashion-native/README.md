# Fashion Native

Local, free-lane garment detection: a YOLOv8n DeepFashion2 ONNX model plus teacher-correction rules learned from API4AI reads, so fashion tagging does not need a paid API call. `BUILD.md` is the verified build report, including model source, license (AGPL-3.0 for the model, do not serve it publicly without a source offer), measured accuracy and honest limits.

Code: `fashion_native.py` (detection plus relabel rules), `teacher.py` (collect teacher reads through a stored connector key, no key in code), `accessories.py`, `combined.py`, and the `eval6`/`eval7`/`eval_yolo26` evaluations.

Not in this repo: model weights (`.onnx`), the virtualenv, candidate photos, teacher read JSON and eval result dumps. Download the model per `BUILD.md`.
