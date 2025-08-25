import os
import pandas as pd

# Paths
ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_DIRS = [
    os.path.join(ROOT, "data", "raw", "SKIN_DATA", "HAM10000_images_part_1"),
    os.path.join(ROOT, "data", "raw", "SKIN_DATA", "HAM10000_images_part_2"),
]
META_FILE = os.path.join(ROOT, "data", "raw", "SKIN_DATA", "HAM10000_metadata.csv")

# Load metadata
df = pd.read_csv(META_FILE)
df['image_id'] = df['image_id'].str.strip()  # safety

# Function to check if image exists
def find_image(image_id):
    for folder in DATA_DIRS:
        for ext in [".jpg", ".jpeg", ".JPG", ".JPEG"]:
            path = os.path.join(folder, image_id + ext)
            if os.path.exists(path):
                return True
    return False

# Check all
missing = []
for img_id in df['image_id']:
    if not find_image(img_id):
        missing.append(img_id)

print("✅ Total metadata rows:", len(df))
print("📂 Total missing images:", len(missing))
if missing:
    print("❌ First 20 missing IDs:", missing[:20])
else:
    print("🎉 All metadata images are present in dataset folders!")
