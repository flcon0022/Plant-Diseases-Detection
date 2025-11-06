import os
# Suppress TensorFlow warnings & logs
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

from flask import Flask, render_template, request, jsonify
from tensorflow.keras.models import load_model
from PIL import Image
import numpy as np
import pickle
from recommendations import recommendations

app = Flask(__name__)

# Load model without compile warnings
model = load_model("app/agri_model.h5", compile=False)

# Load class names
with open("app/class_names.pkl", "rb") as f:
    class_names = pickle.load(f)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    img_file = request.files.get("image")
    if not img_file:
        return jsonify({"error": "No image uploaded"}), 400

    # Preprocess image
    img = Image.open(img_file).convert("RGB").resize((224, 224))
    x = np.expand_dims(np.array(img) / 255.0, axis=0)

    # Prediction
    preds = model.predict(x)
    class_idx = np.argmax(preds, axis=1)[0]
    class_label = class_names[class_idx]
    rec = recommendations.get(class_label, "No recommendation available")

    return jsonify({"disease": class_label, "recommendation": rec})

if __name__ == "__main__":
    app.run(debug=True)