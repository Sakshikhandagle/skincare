import os
import numpy as np
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image

# -------------------
# Paths
# -------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "skin_disease_model.h5")  # तुमचं model path

# -------------------
# Load Model
# -------------------
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"❌ Model file not found at {MODEL_PATH}")

print(f"✅ Loading model from: {MODEL_PATH}")
model = load_model(MODEL_PATH)

# Class labels (HAM10000 मध्ये 7 classes असतात)
CLASS_LABELS = ["Melanoma", "NV", "BKL", "AKIEC", "BCC", "DF", "VASC"]

# -------------------
# Prediction Function
# -------------------
def predict_from_path(img_path):
    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    predictions = model.predict(img_array)
    predicted_class_index = np.argmax(predictions, axis=1)[0]
    confidence = float(np.max(predictions))

    return {
        "disease": CLASS_LABELS[predicted_class_index],
        "confidence": confidence
    }

# -------------------
# Run Directly
# -------------------
if __name__ == "__main__":
    test_image = os.path.join(BASE_DIR, "test.jpg")  # 🔹 इथे test image path द्या
    if not os.path.exists(test_image):
        print("❌ Test image not found. कृपया test.jpg ठेवा backend फोल्डरमध्ये.")
    else:
        result = predict_from_path(test_image)
        print("✅ Prediction Result:")
        print(result)
