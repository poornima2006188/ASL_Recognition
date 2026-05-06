import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { predictFrame } from '../services/api';
import { Camera, StopCircle, PlayCircle, Eye, EyeOff, Trash2 } from 'lucide-react';

const CameraView: React.FC = () => {
    const webcamRef = useRef<Webcam>(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [prediction, setPrediction] = useState<string>('');
    const [confidence, setConfidence] = useState<number>(0);
    const [text, setText] = useState<string>('');
    const [showConfidence, setShowConfidence] = useState(true);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const capture = useCallback(async () => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            if (imageSrc) {
                try {
                    const result = await predictFrame(imageSrc);
                    if (result.letter) {
                        setPrediction(result.letter);
                        setConfidence(result.confidence);
                        setText((prev) => prev + result.letter);
                    } else {
                        setPrediction('');
                        setConfidence(0);
                    }
                } catch (error) {
                    console.error("Prediction error:", error);
                }
            }
        }
    }, []);

    useEffect(() => {
        if (isCapturing) {
            intervalRef.current = setInterval(capture, 200); // 5 FPS target
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isCapturing, capture]);

    return (
        <div className="flex flex-col items-center w-full space-y-6">

            {/* 1. Buttons (Top) */}
            <div className="flex items-center space-x-4 w-full justify-center">
                <button
                    onClick={() => setIsCapturing(!isCapturing)}
                    className={`
            flex items-center px-6 py-2 rounded-full font-medium transition-all duration-300
            ${isCapturing
                            ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                        }
          `}
                >
                    {isCapturing ? <StopCircle className="mr-2 h-5 w-5" /> : <PlayCircle className="mr-2 h-5 w-5" />}
                    {isCapturing ? 'Stop Camera' : 'Start Camera'}
                </button>

                <button
                    onClick={() => setShowConfidence(!showConfidence)}
                    className="flex items-center px-6 py-2 rounded-full bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-all duration-300"
                >
                    {showConfidence ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                    {showConfidence ? 'Hide Confidence' : 'Show Confidence'}
                </button>
            </div>

            {/* 2. Camera (Center) */}
            <div className="relative w-full aspect-video max-w-2xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-contain"
                    videoConstraints={{ facingMode: "user" }}
                />

                {/* Live Indicator */}
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-black/50 backdrop-blur px-3 py-1 rounded-full border border-white/5">
                    <div className={`w-2 h-2 rounded-full ${isCapturing ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
                    <span className="text-xs font-medium text-white/80">{isCapturing ? 'LIVE' : 'OFFLINE'}</span>
                </div>

                {/* Prediction Overlay */}
                {prediction && (
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                        <div className="bg-black/60 backdrop-blur-md px-6 py-2 rounded-xl border border-white/10">
                            <span className="text-5xl font-bold text-white tracking-widest">{prediction}</span>
                        </div>
                        {showConfidence && (
                            <span className="mt-2 text-xs text-white/60 bg-black/40 px-2 py-0.5 rounded-full">
                                {(confidence * 100).toFixed(0)}% Confidence
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* 3. Output Box (Bottom) */}
            <div className="w-full max-w-2xl relative">
                <div className="absolute top-2 right-2 z-10">
                    <button
                        onClick={() => setText('')}
                        className="p-1.5 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                        title="Clear text"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
                <textarea
                    readOnly
                    value={text}
                    className="w-full h-24 bg-black/20 border border-white/10 rounded-xl p-4 text-xl font-mono text-white resize-none focus:outline-none focus:border-white/20 transition-colors"
                    placeholder="Recognized text will appear here..."
                />
            </div>

        </div>
    );
};

export default CameraView;
