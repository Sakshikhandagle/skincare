import os
import json
import tensorflow as tf
from tensorflow.keras import layers, models
import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from sklearn.utils.class_weight import compute_class_weight
from sklearn.model_selection import train_test_split

# -------------------------
# PATH SETTINGS
# -----------------------ROOT = os.path.dirname(os.path.abspath(__file__))

# दोन फोल्डर: part_1 + part_2
DATA_DIRS = [
    os.path.join(ROOT, "..", "data", "SKIN_DATA", "HAM10000_images_part_1"),
    os.path.join(ROOT, "..", "data", "SKIN_DATA", "HAM10000_images_part_2")
]

# metadata.csv path
META_FILE = os.path.join(ROOT, "..", "data", "SKIN_DATA", "HAM10000_metadata.csv")

# output save paths
OUT_MODEL = os.path.join(ROOT, "model_files", "skin_disease_model.h5")
OUT_LABELMAP = os.path.join(ROOT, "model_files", "label_map.json")

# -------------------------
BATCH_SIZE = 32
IMG_SIZE = (224, 224)
EPOCHS = 150  # तुमच्या मागणीनुसार 150
FINE_TUNE_EPOCHS = 30 # हवं तर कमी/जास्त करा

# -------------------------
# MODEL
# -------------------------
def build_model(num_classes, img_size=IMG_SIZE):
    base = tf.keras.applications.MobileNetV2(
        input_shape=img_size + (3,), include_top=False, weights="imagenet"
    )
    base.trainable = False

    x = layers.GlobalAveragePooling2D()(base.output)
    x = layers.Dropout(0.3)(x)
    out = layers.Dense(num_classes, activation="softmax")(x)

    model = models.Model(base.input, out)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )
    return model, base

# -------------------------
# DATASET LOADER
# -------------------------
def load_ham10000_dataset():
    if not os.path.exists(META_FILE):
        raise SystemExit(f"❌ Metadata file not found: {META_FILE}")

    df = pd.read_csv(META_FILE)
    df['image_id'] = df['image_id'].astype(str).str.strip()

    # फाईल शोधण्यासाठी फंक्शन
    def find_image_file(image_id, folders):
        for folder in folders:
            for ext in [".jpg", ".jpeg", ".JPG", ".JPEG"]:
                p = os.path.join(folder, image_id + ext)
                if os.path.exists(p):
                    return p
        return None

    # image path resolve
    df['image_path'] = df['image_id'].apply(lambda x: find_image_file(x, DATA_DIRS))

    # missing files report व drop
    missing = df[df['image_path'].isnull()]
    print("📂 Missing images:", len(missing))
    if len(missing) > 0:
        print("   ↳ First few missing:", missing['image_id'].tolist()[:10])

    df = df.dropna(subset=['image_path']).reset_index(drop=True)
    print(f"✅ Valid images found: {len(df)}")

    # labels तयार करणे
    class_names = sorted(df['dx'].unique())
    label_map = {name: idx for idx, name in enumerate(class_names)}
    df['label'] = df['dx'].map(label_map)

    # stratified train/val split (imbalance handle)
    train_df, val_df = train_test_split(
        df, test_size=0.2, random_state=123, stratify=df['label']
    )

    # class weights (full dataवरून चालेल)
    labels_all = df['label'].values
    class_weights = compute_class_weight(
        class_weight="balanced", classes=np.unique(labels_all), y=labels_all
    )
    class_weights = dict(enumerate(class_weights))

    # augmentation
    data_aug = tf.keras.Sequential([
        layers.RandomFlip("horizontal"),
        layers.RandomRotation(0.1),
        layers.RandomZoom(0.1),
    ])

    def df_to_dataset(dataframe, training=True):
        paths = dataframe['image_path'].values
        labels = dataframe['label'].values
        ds = tf.data.Dataset.from_tensor_slices((paths, labels))

        def process_path(path, label):
            img = tf.io.read_file(path)
            img = tf.image.decode_jpeg(img, channels=3)
            img = tf.image.resize(img, IMG_SIZE)
            img = img / 255.0
            return img, label

        ds = ds.map(process_path, num_parallel_calls=tf.data.AUTOTUNE)
        if training:
            ds = ds.map(lambda x, y: (data_aug(x, training=True), y),
                        num_parallel_calls=tf.data.AUTOTUNE)
        ds = ds.shuffle(1000).batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
        return ds

    train_ds = df_to_dataset(train_df, training=True)
    val_ds = df_to_dataset(val_df, training=False)

    # quick summary
    print(f"🧾 Classes: {class_names}")
    print(f"📊 Train samples: {len(train_df)} | Val samples: {len(val_df)}")

    return train_ds, val_ds, class_names, class_weights

# -------------------------
# TRAINING
# -------------------------
def plot_history(history, title_suffix=""):
    acc = history.history.get('accuracy', [])
    val_acc = history.history.get('val_accuracy', [])
    loss = history.history.get('loss', [])
    val_loss = history.history.get('val_loss', [])
    epochs_range = range(len(acc))

    if len(acc) == 0:
        return

    plt.figure(figsize=(12, 5))
    # Accuracy
    plt.subplot(1, 2, 1)
    plt.plot(epochs_range, acc, label="Train Acc")
    plt.plot(epochs_range, val_acc, label="Val Acc")
    plt.legend()
    plt.title(f"Accuracy {title_suffix}".strip())

    # Loss
    plt.subplot(1, 2, 2)
    plt.plot(epochs_range, loss, label="Train Loss")
    plt.plot(epochs_range, val_loss, label="Val Loss")
    plt.legend()
    plt.title(f"Loss {title_suffix}".strip())
    plt.show()

def main():
    train_ds, val_ds, class_names, class_weights = load_ham10000_dataset()

    model, base = build_model(len(class_names))
    model.summary()

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_accuracy", patience=10, restore_best_weights=True
        ),
        tf.keras.callbacks.ModelCheckpoint(
            OUT_MODEL, monitor="val_accuracy", save_best_only=True
        )
    ]

    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        callbacks=callbacks,
        class_weight=class_weights,
        verbose=1
    )

    # Phase 2: Fine-tune base (unfreeze)
    base.trainable = True
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-5),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    print("🔧 Fine-tuning MobileNetV2...")
    history_ft = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=FINE_TUNE_EPOCHS,
        callbacks=callbacks,
        class_weight=class_weights,
        verbose=1
    )

    # Save final model + label map
    os.makedirs(os.path.join(ROOT, "model"), exist_ok=True)
    model.save(OUT_MODEL, save_format="h5")

    with open(OUT_LABELMAP, "w", encoding="utf-8") as f:
        json.dump(class_names, f, ensure_ascii=False, indent=2)

    print("✅ Model saved to:", OUT_MODEL)
    print("✅ Label map saved to:", OUT_LABELMAP)

    # Plots
    plot_history(history, "(Head)")
    plot_history(history_ft, "(Fine-tune)")

if __name__ == "__main__":
    main()
