import os
import joblib
import re

class CybercrimeClassifier:
    """
    Simplified, ML-driven classifier for Cybercrime complaints.
    Relies on a pre-trained TF-IDF + Logistic Regression pipeline.
    """

    SOLUTIONS_MAP = {
        "Phishing": "Do not share OTPs or personal details. Report to your bank and block the sender.",
        "Hacking": "Change your passwords immediately and enable 2FA. Scan your device for malware.",
        "Fraud": "Contact your bank to block transactions and file an FIR with transaction IDs.",
        "Identity Theft": "Freeze your credit cards and report the identity theft to bureaus and police.",
        "Cyberbullying": "Document all evidence with screenshots, block the harasser, and report to the platform.",
        "Ransomware": "Do not pay the ransom. Disconnect the device from the network and seek professional IT help.",
    }

    DEFAULT_SOLUTION = "Please provide more details if this is a cybercrime."

    def __init__(self, base_dir=None):
        self.base_dir = base_dir or os.path.dirname(os.path.abspath(__file__))
        self.model_path = os.path.join(self.base_dir, "classifier_model.pkl")
        self.encoder_path = os.path.join(self.base_dir, "classifier_encoder.pkl")
        
        self.pipeline = None
        self.label_encoder = None
        self._load_model()

    def _load_model(self):
        """Loads the trained model pipeline and label encoder."""
        if os.path.exists(self.model_path) and os.path.exists(self.encoder_path):
            self.pipeline = joblib.load(self.model_path)
            self.label_encoder = joblib.load(self.encoder_path)
            print(f"[NLP] Model loaded successfully from {self.model_path}")
        else:
            print("[NLP] [WARNING] Model files not found. Please run train_model.py first.")

    def clean_text(self, text):
        if not isinstance(text, str): return ""
        text = text.lower()
        text = re.sub(r"[^a-zA-Z0-9\s]", "", text)
        return text.strip()

    def predict(self, text):
        """
        Pure ML prediction logic using the trained pipeline.
        No hardcoded thresholds; trusts the model's argmax.
        """
        # 1. Validation (Internal constraint: handle very short queries)
        if not text or len(text.strip()) < 8:
            return {
                "crime_type": "None",
                "is_cybercrime": False,
                "confidence": 0.0,
                "solution": self.DEFAULT_SOLUTION,
                "message": "Input is too short to classify."
            }

        if not self.pipeline:
            return {"error": "Model not loaded"}

        # 2. ML Inference
        cleaned = self.clean_text(text)
        probs = self.pipeline.predict_proba([cleaned])[0]
        max_idx = probs.argmax()
        predicted_label = self.label_encoder.inverse_transform([max_idx])[0]
        confidence = float(probs[max_idx])

        # 3. Final Decision Mapping
        if predicted_label == "Not Cybercrime":
            return {
                "crime_type": "None",
                "is_cybercrime": False,
                "confidence": round(confidence, 4),
                "solution": "This does not appear to be a cybercrime."
            }
        else:
            solution = self.SOLUTIONS_MAP.get(predicted_label, self.DEFAULT_SOLUTION)
            return {
                "crime_type": predicted_label,
                "is_cybercrime": True,
                "confidence": round(confidence, 4),
                "solution": solution
            }
