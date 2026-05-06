# ASL Recognition Web App

A production-grade ASL recognition application using MediaPipe, Geometric Features, and SVM.

## Features
- **Real-time Recognition**: Translate ASL signs to text instantly via webcam.
- **Image Upload**: Support for single and multiple image recognition.
- **Custom Training**: Upload a ZIP dataset to train the SVM model directly from the UI.
- **Strict Pipeline**: Uses a mandatory geometric feature extraction pipeline (Distances, Angles, Curls).

## Tech Stack
- **Frontend**: React, TypeScript, TailwindCSS, Vite
- **Backend**: FastAPI, Python, Scikit-learn, MediaPipe
- **Model**: SVM (RBF Kernel)

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Python (3.8+)

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m app.main
```
The backend will start at `http://localhost:8000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will start at `http://localhost:5173`.

## Usage
1. **Train Model**: Go to the "Train Model" tab and upload a ZIP file containing folders of images (e.g., `A/`, `B/`).
2. **Camera**: Switch to the "Camera" tab to see real-time predictions.
3. **Image Recognition**: Upload images to get predictions.

## Project Structure
- `backend/app/feature_extractor.py`: MediaPipe + Geometric Feature logic.
- `backend/app/model_trainer.py`: SVM training pipeline.
- `backend/app/inference.py`: Prediction logic.
- `frontend/src/components`: React UI components.
