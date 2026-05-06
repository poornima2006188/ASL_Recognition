import pickle
import os
import numpy as np
from sklearn.svm import SVC
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from .feature_extractor import HandFeatureExtractor
import cv2
import zipfile
import shutil
from concurrent.futures import ProcessPoolExecutor
import multiprocessing

# Global variable for the worker process
_extractor = None

def init_worker():
    """
    Initialize the feature extractor in each worker process.
    This avoids pickling the MediaPipe object which is not allowed.
    """
    global _extractor
    _extractor = HandFeatureExtractor()

def process_image_task(args):
    """
    Worker function to process a single image.
    """
    img_path, label = args
    global _extractor
    
    try:
        image = cv2.imread(img_path)
        if image is None:
            return None
        
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        features = _extractor.process_image(image_rgb)
        
        if features is not None:
            return (features, label)
    except Exception as e:
        print(f"Error processing {img_path}: {e}")
        return None
    
    return None

class ASLModelTrainer:
    def __init__(self):
        self.model = Pipeline([
            ('scaler', StandardScaler()),
            ('pca', PCA(n_components=50)),
            ('svc', SVC(kernel="rbf", C=2.0, gamma="scale", probability=True))
        ])
        # We don't need self.feature_extractor here for training anymore
        # as it's handled by workers, but we keep it if needed for other things
        self.model_path = "asl_svm_model.pkl"

    def train_from_zip(self, zip_path, dataset_dir="datasets"):
        """
        Extracts ZIP, processes images in PARALLEL, trains model, and saves it.
        """
        # 1. Extract ZIP
        extract_path = os.path.join(dataset_dir, "latest")
        if os.path.exists(extract_path):
            shutil.rmtree(extract_path)
        os.makedirs(extract_path)
        
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_path)
            
        # 2. Prepare Tasks
        tasks = []
        
        # Walk through directories
        class_dirs = []
        for root, dirs, files in os.walk(extract_path):
            if any(f.lower().endswith(('.png', '.jpg', '.jpeg')) for f in files):
                label = os.path.basename(root)
                if root != extract_path:
                    class_dirs.append(root)
        
        if not class_dirs:
            return {"error": "No class directories found in ZIP."}

        class_names = sorted([os.path.basename(d) for d in class_dirs])
        
        print(f"Found classes: {class_names}")
        print("Preparing tasks...")
        
        for class_dir in class_dirs:
            label = os.path.basename(class_dir)
            for img_name in os.listdir(class_dir):
                if not img_name.lower().endswith(('.png', '.jpg', '.jpeg')):
                    continue
                img_path = os.path.join(class_dir, img_name)
                tasks.append((img_path, label))

        if not tasks:
            return {"error": "No images found."}
            
        print(f"Processing {len(tasks)} images using parallel processing...")
        
        # 3. Parallel Processing
        X = []
        y = []
        
        # Use slightly fewer workers than CPU count to keep system responsive
        max_workers = max(1, multiprocessing.cpu_count() - 1)
        
        with ProcessPoolExecutor(max_workers=max_workers, initializer=init_worker) as executor:
            results = list(executor.map(process_image_task, tasks))
            
        # Filter None results
        for res in results:
            if res is not None:
                feat, label = res
                X.append(feat)
                y.append(label)

        if not X:
            return {"error": "No hands detected in the dataset."}
            
        X = np.array(X)
        y = np.array(y)
        
        print(f"Successfully processed {len(X)} samples.")
        
        # 4. Train Model
        print("Training SVM model...")
        self.model.fit(X, y)
        
        # 5. Save Model
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
            
        # 6. Evaluate
        y_pred = self.model.predict(X)
        accuracy = accuracy_score(y, y_pred)
        report = classification_report(y, y_pred, output_dict=True)
        cm = confusion_matrix(y, y_pred).tolist()
        
        return {
            "accuracy": accuracy,
            "classification_report": report,
            "confusion_matrix": cm,
            "classes": class_names,
            "sample_count": len(X)
        }

