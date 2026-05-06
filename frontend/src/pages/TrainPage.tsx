import React, { useState } from 'react';
import { trainModel } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const TrainPage: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [isTraining, setIsTraining] = useState(false);
    const [metrics, setMetrics] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
        }
    };

    const handleTrain = async () => {
        if (!file) return;

        setIsTraining(true);
        setError(null);
        setMetrics(null);

        try {
            const result = await trainModel(file);
            if (result.error) {
                setError(result.error);
            } else {
                setMetrics(result);
            }
        } catch (err) {
            setError("Training failed. Please check the backend logs.");
        } finally {
            setIsTraining(false);
        }
    };

    return (
        <div className="flex flex-col h-full w-full max-w-3xl mx-auto space-y-6 justify-center">
            <Card className="bg-secondary/30 border-white/5">
                <CardHeader>
                    <CardTitle>Train Custom Model</CardTitle>
                    <CardDescription>Upload a ZIP file containing labeled folders of images (e.g., /A/1.jpg).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="dataset">Dataset (ZIP)</Label>
                        <Input id="dataset" type="file" accept=".zip" onChange={handleFileChange} className="bg-black/20 border-white/10" />
                    </div>

                    <Button
                        onClick={handleTrain}
                        disabled={!file || isTraining}
                        className="w-full"
                    >
                        {isTraining ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Training Model...
                            </>
                        ) : (
                            'Start Training'
                        )}
                    </Button>

                    {error && (
                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center">
                            <AlertCircle className="h-5 w-5 mr-2" />
                            {error}
                        </div>
                    )}
                </CardContent>
            </Card>

            {metrics && (
                <Card className="bg-secondary/30 border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <CardHeader>
                        <CardTitle className="flex items-center text-green-400">
                            <CheckCircle2 className="mr-2 h-5 w-5" />
                            Training Complete
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg bg-black/20 border border-white/5 text-center">
                                <div className="text-sm text-muted-foreground">Accuracy</div>
                                <div className="text-3xl font-bold text-white">{(metrics.accuracy * 100).toFixed(1)}%</div>
                            </div>
                            <div className="p-4 rounded-lg bg-black/20 border border-white/5 text-center">
                                <div className="text-sm text-muted-foreground">Samples</div>
                                <div className="text-3xl font-bold text-white">{metrics.sample_count}</div>
                            </div>
                        </div>

                        <div>
                            <div className="text-sm font-medium mb-2 text-muted-foreground">Classes</div>
                            <div className="flex flex-wrap gap-2">
                                {metrics.classes.map((cls: string) => (
                                    <span key={cls} className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-mono">
                                        {cls}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default TrainPage;
