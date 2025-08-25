import numpy as np
import cv2

# Image size model training वेळी वापरलेला
IMG_SIZE = (128, 128)

def load_and_preprocess_image(image_path):
    """
    दिलेला image path वाचतो आणि model-compatible format मध्ये preprocess करतो.
    """
    # Read image (BGR format)
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")

    # Convert BGR -> RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    # Resize
    img = cv2.resize(img, IMG_SIZE)

    # Normalize (0-255 -> 0-1)
    img = img.astype(np.float32) / 255.0

    return img
