import React, { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { predictImage } from '../services/api';
import Card from './Card';

interface PredictionResult {
    file: File;
    preview: string;
    letter: string | null;
    confidence: number;
    loading: boolean;
}

const ImageUpload: React.FC = () => {
    const [results, setResults] = useState<PredictionResult[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const files = Array.from(event.target.files);
            const newResults: PredictionResult[] = files.map(file => ({
                file,
                preview: URL.createObjectURL(file),
                letter: null,
                confidence: 0,
                loading: true
            }));

            setResults(prev => [...newResults, ...prev]);

            // Process each file
            for (let i = 0; i < newResults.length; i++) {
                const resultItem = newResults[i];
                try {
                    const response = await predictImage(resultItem.file);
                    setResults(prev => prev.map(item =>
                        item.file === resultItem.file
                            ? { ...item, letter: response.letter, confidence: response.confidence, loading: false }
                            : item
                    ));
                } catch (error) {
                    console.error("Error predicting image:", error);
                    setResults(prev => prev.map(item =>
                        item.file === resultItem.file
                            ? { ...item, loading: false }
                            : item
                    ));
                }
            }
        }
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeImage = (index: number) => {
        setResults(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="grid grid-cols-1 gap-6">
            <Card title="Image Recognition">
                <div
                    className="border-2 border-dashed border-accent rounded-lg p-8 text-center cursor-pointer hover:bg-secondary/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    <Upload className="w-12 h-12 text-light mx-auto mb-4" />
                    <p className="text-xl text-white mb-2">Click to upload images</p>
                    <p className="text-light">Supports JPG, PNG (Single or Multiple)</p>
                </div>
            </Card>

            {results.length > 0 && (
                <Card title="Results">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {results.map((item, index) => (
                            <div key={index} className="bg-primary rounded-lg overflow-hidden shadow-lg relative group">
                                <button
                                    onClick={() => removeImage(index)}
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <div className="aspect-square relative">
                                    <img
                                        src={item.preview}
                                        alt="Upload"
                                        className="w-full h-full object-cover"
                                    />
                                    {item.loading && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                                        </div>
                                    )}
                                </div>
                                <div className="p-4 text-center">
                                    {item.letter ? (
                                        <>
                                            <div className="text-3xl font-bold text-white mb-1">{item.letter}</div>
                                            <div className="text-sm text-light">
                                                Confidence: {(item.confidence * 100).toFixed(1)}%
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-light italic">
                                            {item.loading ? 'Processing...' : 'No hand detected'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
};

export default ImageUpload;
