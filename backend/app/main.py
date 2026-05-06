from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import base64
import numpy as np
import cv2
import io
from .model_trainer import ASLModelTrainer
from .inference import ASLPredictor
import os
import shutil

app = FastAPI(title="ASL Recognition API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize modules
trainer = ASLModelTrainer()
predictor = ASLPredictor()

class FrameInput(BaseModel):
    image: str # Base64 encoded image

@app.get("/")
def read_root():
    return {"message": "ASL Recognition API is running"}

@app.get("/model_status")
def get_model_status():
    is_loaded = predictor.model is not None
    return {"model_loaded": is_loaded}

@app.post("/train")
async def train_model(file: UploadFile = File(...)):
    if not file.filename.endswith('.zip'):
        raise HTTPException(status_code=400, detail="File must be a ZIP archive.")
    
    # Save uploaded ZIP
    zip_path = f"temp_{file.filename}"
    with open(zip_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        result = trainer.train_from_zip(zip_path)
        # Reload predictor model
        predictor.load_model()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(zip_path):
            os.remove(zip_path)

@app.post("/predict_frame")
async def predict_frame(data: FrameInput):
    try:
        # Decode base64
        if "," in data.image:
            encoded_data = data.image.split(',')[1]
        else:
            encoded_data = data.image
            
        nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image data")
            
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        result = predictor.predict(img_rgb)
        
        if result is None:
            return {"letter": None, "confidence": 0.0}
            
        return result
    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict_image")
async def predict_image(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
            
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        result = predictor.predict(img_rgb)
        
        if result is None:
            return {"letter": None, "confidence": 0.0}
            
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
