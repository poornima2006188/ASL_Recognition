import React, { useState, useRef } from 'react';
import { predictImage } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';

interface UploadedImage {
    file: File;
    preview: string;
    prediction?: string;
    confidence?: number;
    loading: boolean;
}

const UploadPage: React.FC = () => {
    const [images, setImages] = useState<UploadedImage[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const newFiles = Array.from(event.target.files);
            const newImages: UploadedImage[] = newFiles.map(file => ({
                file,
                preview: URL.createObjectURL(file),
                loading: true
            }));

            setImages(prev => [...prev, ...newImages]);

            // Process each image
            newImages.forEach(async (imgWrapper) => {
                try {
                    const result = await predictImage(imgWrapper.file);
                    setImages(prev => prev.map(img => {
                        if (img.preview === imgWrapper.preview) {
                            return {
                                ...img,
                                prediction: result.letter,
                                confidence: result.confidence,
                                loading: false
                            };
                        }
                        return img;
                    }));
                } catch (error) {
                    console.error("Error predicting image:", error);
                    setImages(prev => prev.map(img => {
                        if (img.preview === imgWrapper.preview) {
                            return { ...img, loading: false };
                        }
                        return img;
                    }));
                }
            });
        }
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="flex flex-col h-full w-full max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">Image Recognition</h1>
                <Button onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Images
                </Button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    multiple
                    accept="image/*"
                />
            </div>

            {images.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl bg-secondary/20">
                    <div className="p-6 rounded-full bg-white/5 mb-4">
                        <ImageIcon className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-white">No images uploaded</h3>
                    <p className="text-muted-foreground mt-1">Upload images to start recognition</p>
                    <Button variant="outline" className="mt-6 border-white/10 hover:bg-white/5" onClick={() => fileInputRef.current?.click()}>
                        Select Files
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pb-4 custom-scrollbar">
                    {images.map((img, index) => (
                        <Card key={index} className="bg-secondary/30 border-white/5 overflow-hidden group relative">
                            <CardContent className="p-0 aspect-square relative">
                                <img src={img.preview} alt="Upload" className="w-full h-full object-cover" />
                                <button
                                    onClick={() => removeImage(index)}
                                    className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>

                                {/* Overlay Result */}
                                <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-sm p-3 flex flex-col items-center justify-center min-h-[60px]">
                                    {img.loading ? (
                                        <Loader2 className="h-5 w-5 text-primary animate-spin" />
                                    ) : img.prediction ? (
                                        <>
                                            <span className="text-2xl font-bold text-white">{img.prediction}</span>
                                            <span className="text-xs text-muted-foreground">{(img.confidence! * 100).toFixed(0)}%</span>
                                        </>
                                    ) : (
                                        <span className="text-xs text-red-400">No detection</span>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UploadPage;
