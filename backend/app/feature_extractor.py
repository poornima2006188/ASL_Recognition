import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision
import numpy as np
import cv2
import os
import urllib.request


MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/"
    "hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
)
MODEL_PATH = os.path.join(os.path.dirname(__file__), "hand_landmarker.task")


def _ensure_model():
    if not os.path.exists(MODEL_PATH):
        print("Downloading hand_landmarker.task model (~9 MB)…")
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
        print("Model downloaded to:", MODEL_PATH)


class HandFeatureExtractor:
    def __init__(self):
        _ensure_model()
        base_options = mp_python.BaseOptions(model_asset_path=MODEL_PATH)
        options = vision.HandLandmarkerOptions(
            base_options=base_options,
            num_hands=1,
            min_hand_detection_confidence=0.5,
            running_mode=vision.RunningMode.IMAGE,
        )
        self.detector = vision.HandLandmarker.create_from_options(options)

    def extract_landmarks(self, image_rgb):
        """
        Extracts 21 landmarks from an RGB image.
        Returns a numpy array of shape (21, 3) or None if no hand detected.
        """
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=image_rgb)
        result = self.detector.detect(mp_image)

        if not result.hand_landmarks:
            return None

        hand_landmarks = result.hand_landmarks[0]
        landmarks = [(lm.x, lm.y, lm.z) for lm in hand_landmarks]
        return np.array(landmarks)

    def normalize_landmarks(self, landmarks):
        """
        Normalizes landmarks:
        1. Translate so wrist (landmark 0) is at origin.
        2. Scale so max distance from wrist is 1.
        3. Rotate so index-finger MCP (landmark 5) is aligned with Y-axis.
        """
        landmarks = np.array(landmarks)

        # 1. Translate wrist to origin
        wrist = landmarks[0]
        landmarks -= wrist

        # 2. Scale so max distance is 1
        max_dist = np.max(np.linalg.norm(landmarks, axis=1))
        if max_dist > 0:
            landmarks /= max_dist

        # 3. Rotate to canonical orientation
        index_mcp = landmarks[5]
        angle = np.arctan2(index_mcp[0], index_mcp[1])
        rotation_angle = -angle

        c, s = np.cos(rotation_angle), np.sin(rotation_angle)
        R = np.array(((c, -s, 0), (s, c, 0), (0, 0, 1)))
        landmarks = np.dot(landmarks, R.T)

        return landmarks

    def compute_geometric_features(self, landmarks):
        """
        Computes geometric features from normalized landmarks:
        - Pairwise distances (upper triangle)
        - Joint angles
        - Finger curl/spread metrics
        """
        if landmarks is None:
            return None

        features = []

        # 1. Pairwise distances (Upper triangle of 21x21 distance matrix)
        num_landmarks = 21
        for i in range(num_landmarks):
            for j in range(i + 1, num_landmarks):
                dist = np.linalg.norm(landmarks[i] - landmarks[j])
                features.append(dist)

        # 2. Joint angles (15 key angles)
        def get_angle(a, b, c):
            ba = a - b
            bc = c - b
            cosine_angle = np.dot(ba, bc) / (
                np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-6
            )
            angle = np.arccos(np.clip(cosine_angle, -1.0, 1.0))
            return angle

        features.append(get_angle(landmarks[0], landmarks[1], landmarks[2]))
        features.append(get_angle(landmarks[1], landmarks[2], landmarks[3]))
        features.append(get_angle(landmarks[2], landmarks[3], landmarks[4]))

        for i in [5, 9, 13, 17]:
            features.append(get_angle(landmarks[0], landmarks[i], landmarks[i + 1]))
            features.append(get_angle(landmarks[i], landmarks[i + 1], landmarks[i + 2]))
            features.append(get_angle(landmarks[i + 1], landmarks[i + 2], landmarks[i + 3]))

        # 3. Finger curl metrics
        tips = [4, 8, 12, 16, 20]
        for tip in tips:
            features.append(np.linalg.norm(landmarks[tip] - landmarks[0]))

        # 4. Finger spread metrics
        for i in range(len(tips) - 1):
            features.append(np.linalg.norm(landmarks[tips[i]] - landmarks[tips[i + 1]]))

        # 5. Thumb-Index angle
        features.append(get_angle(landmarks[4], landmarks[0], landmarks[8]))

        return np.array(features)

    def process_image(self, image):
        """
        Full pipeline: Extract -> Normalize -> Featurize
        """
        landmarks = self.extract_landmarks(image)
        if landmarks is None:
            return None

        norm_landmarks = self.normalize_landmarks(landmarks)
        features = self.compute_geometric_features(norm_landmarks)
        return features
