import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { predictFrame } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, StopCircle, PlayCircle, Eye, EyeOff, Trash2 } from 'lucide-react';

const CameraPage: React.FC = () => {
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
        <div className="flex flex-col items-center justify-center h-full w-full max-w-5xl mx-auto space-y-6">
            <div className="relative w-full aspect-video max-h-[60vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-contain"
                    videoConstraints={{ facingMode: "user" }}
                />

                {/* Overlay */}
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-black/50 backdrop-blur px-3 py-1 rounded-full border border-white/5">
                    <div className={`w-2 h-2 rounded-full ${isCapturing ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
                    <span className="text-xs font-medium text-white/80">{isCapturing ? 'LIVE' : 'OFFLINE'}</span>
                </div>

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

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Controls */}
                <Card className="md:col-span-1 bg-secondary/30 border-white/5">
                    <CardContent className="p-4 flex flex-col gap-3">
                        <Button
                            variant={isCapturing ? "destructive" : "default"}
                            className="w-full h-12 text-lg"
                            onClick={() => setIsCapturing(!isCapturing)}
                        >
                            {isCapturing ? <StopCircle className="mr-2 h-5 w-5" /> : <PlayCircle className="mr-2 h-5 w-5" />}
                            {isCapturing ? 'Stop Camera' : 'Start Camera'}
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full border-white/10 hover:bg-white/5"
                            onClick={() => setShowConfidence(!showConfidence)}
                        >
                            {showConfidence ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                            {showConfidence ? 'Hide Confidence' : 'Show Confidence'}
                        </Button>
                    </CardContent>
                </Card>

                {/* Output Box */}
                <Card className="md:col-span-2 bg-secondary/30 border-white/5 relative overflow-hidden">
                    <CardHeader className="py-3 px-4 border-b border-white/5 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Recognized Text</CardTitle>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={() => setText('')}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <textarea
                            readOnly
                            value={text}
                            className="w-full h-24 bg-transparent p-4 text-xl font-mono text-white resize-none focus:outline-none"
                            placeholder="Waiting for input..."
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CameraPage;
