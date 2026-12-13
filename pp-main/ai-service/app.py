"""Flask model-serving syllabus demo. Replace predict_placeholder with a loaded, versioned model."""
import os
from datetime import datetime, timezone
from flask import Flask, jsonify, request

app = Flask(__name__)
MODEL_NAME = os.getenv("MODEL_NAME", "paperplane-demo-placeholder")
MODEL_VERSION = os.getenv("MODEL_VERSION", "0.1.0")

@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "paperplane-model-demo", "time": datetime.now(timezone.utc).isoformat()})

@app.get("/model-info")
def model_info():
    return jsonify({"model": MODEL_NAME, "version": MODEL_VERSION, "ready": False, "note": "Demo scaffold only; no trained model is included."})

@app.post("/predict")
def predict():
    body = request.get_json(silent=True) or {}
    if "features" not in body:
        return jsonify({"error": "features is required"}), 400
    # Deliberate placeholder so this starter does not pretend to provide real inference.
    return jsonify({"model": MODEL_NAME, "version": MODEL_VERSION, "prediction": None, "status": "model_not_loaded", "received_feature_count": len(body.get("features", [])) if isinstance(body.get("features"), list) else None, "message": "Load a validated model artifact before enabling predictions."}), 501

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
