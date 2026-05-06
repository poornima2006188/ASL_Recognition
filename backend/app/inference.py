import pickle
import os
import numpy as np
from .feature_extractor import HandFeatureExtractor
import cv2

class ASLPredictor:
    def __init__(self, model_path="asl_svm_model.pkl"):
        self.model_path = model_path
        self.model = None
        self.feature_extractor = HandFeatureExtractor()
        self.load_model()

    def load_model(self):
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                print("Model loaded successfully.")
                return True
            except Exception as e:
                print(f"Error loading model: {e}")
                return False
        else:
            print("Model file not found.")
            return False

    def predict(self, image_rgb):
        """
        Predicts the class of the hand in the image.
        Returns: {label: str, confidence: float} or None
        """
        if self.model is None:
            # Try reloading
            if not self.load_model():
                return {"error": "Model not loaded"}

        features = self.feature_extractor.process_image(image_rgb)
        
        if features is None:
            return None
        
        # Reshape for single sample
        features = features.reshape(1, -1)
        
        try:
            # Get probabilities
            probs = self.model.predict_proba(features)[0]
            prediction_idx = np.argmax(probs)
            confidence = probs[prediction_idx]
            label = self.model.classes_[prediction_idx]
            
            return {
                "letter": label,
                "confidence": float(confidence)
            }
        except Exception as e:
            return {"error": str(e)}
