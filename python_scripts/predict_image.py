# backend/python_scripts/predict_image.py
import sys
import os
import json
import numpy as np
import warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'  # Hide TensorFlow info/warnings
warnings.filterwarnings("ignore")

from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image

# ---------------- Paths ----------------
MODEL_PATH = r"C:\Users\tanaj\Desktop\SkinDiseaseDetection\backend\model\skin_disease_model.h5"
LABELMAP_PATH = r"C:\Users\tanaj\Desktop\SkinDiseaseDetection\backend\model\label_map.json"
IMG_SIZE = (224, 224)

# Detailed info template (you can customize for all diseases)
INFO = {
    "Melanoma": {
        "risk_level": "High",
        "reason": "Abnormal skin cell growth",
        "symptoms": "Dark irregular spots, asymmetry",
        "remedies": "Consult dermatologist immediately"
    },
    "Nevus": {
        "risk_level": "Low",
        "reason": "Benign mole",
        "symptoms": "Small brown/black spots",
        "remedies": "Monitor regularly"
    },
    "Basal Cell Carcinoma": {
        "risk_level": "Medium",
        "reason": "Skin cancer type",
        "symptoms": "Open sore, shiny bump",
        "remedies": "Medical treatment required"
    },
    # Add all other classes from HAM10000 here...
}

try:
    # Get uploaded image path
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No image path provided"}))
        sys.exit(1)

    img_path = sys.argv[1]
    if not os.path.exists(img_path):
        print(json.dumps({"error": "File not found"}))
        sys.exit(1)

    # Load model
    if not os.path.exists(MODEL_PATH):
        print(json.dumps({"error": f"Model file not found at: {MODEL_PATH}"}))
        sys.exit(1)

    model = load_model(MODEL_PATH)

    # Load label map
    if not os.path.exists(LABELMAP_PATH):
        print(json.dumps({"error": f"Label map not found at: {LABELMAP_PATH}"}))
        sys.exit(1)

    with open(LABELMAP_PATH, "r", encoding="utf-8") as f:
        LABELS = json.load(f)

    # Preprocess image
    img = image.load_img(img_path, target_size=IMG_SIZE)
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0) / 255.0

    # Predict
    preds = model.predict(img_array)
    class_id = int(np.argmax(preds[0]))
    confidence = float(np.max(preds[0]))

    disease = LABELS[class_id]
    disease_info = INFO.get(disease, {
        "risk_level": "Unknown",
        "reason": "Information not available",
        "symptoms": "Not specified",
        "remedies": "Consult a dermatologist"
    })

    result = {
        "disease": disease,
        "confidence": confidence,
        **disease_info
    }

    print(json.dumps(result))

except Exception as e:
    print(json.dumps({"error": str(e)}))
