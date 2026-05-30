import pandas as pd
import joblib
import os
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

# Configuration
DATASET_PATH = "cybercrime_dataset.csv"
MODEL_PATH = "classifier_model.pkl"
ENCODER_PATH = "classifier_encoder.pkl"

def clean_text(text):
    """Basic text cleaning for consistent training/prediction."""
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r"[^a-zA-Z0-9\s]", "", text) # Remove punctuation
    return text.strip()

def train():
    print("--- Cybercrime Classifier: Senior Engineering Training Pipeline ---")
    
    # 1. Load Data
    if not os.path.exists(DATASET_PATH):
        print(f"[ERROR] Dataset not found at {DATASET_PATH}")
        return
    
    print(f"[1/5] Loading {DATASET_PATH}...")
    df = pd.read_csv(DATASET_PATH)
    
    # Pre-cleaning: drop nulls and duplicates
    df = df.dropna(subset=['Complaint', 'Category'])
    df = df.drop_duplicates(subset=['Complaint'])
    
    # 2. Log Class Distribution
    print(f"[2/5] Distribution of labels (Total: {len(df)} samples):")
    counts = df['Category'].value_counts()
    for cat, count in counts.items():
        print(f"      - {cat}: {count}")
    
    # 3. Preprocessing
    print("[3/5] Preprocessing text...")
    X = df['Complaint'].apply(clean_text)
    y = df['Category']
    
    # Encode labels
    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    
    # 4. Build and Train Pipeline
    # Using Logistic Regression as requested. 
    # C=1.0 is a good default; random_state for reproducibility.
    # class_weight='balanced' helps with the slight imbalance.
    print("[4/5] Training Pipeline (TF-IDF + LogisticRegression)...")
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words='english',
            max_features=5000,
            sublinear_tf=True
        )),
        ('clf', LogisticRegression(
            C=1.0, 
            random_state=42, 
            max_iter=1000,
            class_weight='balanced'
        ))
    ])
    
    pipeline.fit(X, y_encoded)
    
    # 5. Evaluation & Export
    y_pred = pipeline.predict(X)
    acc = accuracy_score(y_encoded, y_pred)
    print(f"[5/5] Training complete. Accuracy: {acc:.4f}")
    
    # Save artifacts
    joblib.dump(pipeline, MODEL_PATH)
    joblib.dump(label_encoder, ENCODER_PATH)
    print(f"      - Saved model: {MODEL_PATH}")
    print(f"      - Saved encoder: {ENCODER_PATH}")
    
    # Sanity Verification
    print("\n--- Diagnostic Sanity Checks ---")
    test_cases = [
        "Hi",
        "Hello how are you doing today",
        "Someone hacked my email and is demanding Bitcoin",
        "I got a phishing link from my bank asking for an OTP",
        "My dog is barking at a bird"
    ]
    
    for text in test_cases:
        cleaned = clean_text(text)
        probs = pipeline.predict_proba([cleaned])[0]
        idx = probs.argmax()
        label = label_encoder.inverse_transform([idx])[0]
        conf = probs[idx]
        print(f"Input: \"{text}\"")
        print(f"      -> Predicted: {label} (Conf: {conf:.4f})")

if __name__ == "__main__":
    train()
