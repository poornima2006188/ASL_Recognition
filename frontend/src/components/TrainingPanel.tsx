import React, { useState, useRef } from 'react';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { trainModel } from '../services/api';
import Card from './Card';

interface TrainingMetrics {
    accuracy: number;
    classification_report: Record<string, any>;
    confusion_matrix: number[][];
    classes: string[];
    sample_count: number;
}

const TrainingPanel: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [metrics, setMetrics] = useState<TrainingMetrics | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            if (!file.name.endsWith('.zip')) {
                setError("Please upload a ZIP file.");
                return;
            }

            setLoading(true);
            setError(null);
            setMetrics(null);

            try {
                const result = await trainModel(file);
                if (result.error) {
                    setError(result.error);
                } else {
                    setMetrics(result);
                }
            } catch (err: any) {
                setError(err.response?.data?.detail || "Training failed. Please try again.");
            } finally {
                setLoading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="grid grid-cols-1 gap-6">
            <Card title="Train Model">
                <div className="mb-6">
                    <p className="text-light mb-4">
                        Upload a ZIP file containing your dataset. The ZIP should contain folders named after the class labels (e.g., A, B, C), each containing images.
                    </p>
                    <div
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${loading
                                ? 'border-gray-500 bg-gray-800 cursor-not-allowed'
                                : 'border-accent hover:bg-secondary/50'
                            }`}
                        onClick={() => !loading && fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            accept=".zip"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            disabled={loading}
                        />
                        {loading ? (
                            <div className="flex flex-col items-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
                                <p className="text-xl text-white">Training in progress...</p>
                                <p className="text-light text-sm mt-2">This may take a few minutes depending on dataset size.</p>
                            </div>
                        ) : (
                            <>
                                <Upload className="w-12 h-12 text-light mx-auto mb-4" />
                                <p className="text-xl text-white mb-2">Upload Dataset (ZIP)</p>
                                <p className="text-light">Max file size: 100MB</p>
                            </>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-lg flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}
            </Card>

            {metrics && (
                <Card title="Training Results">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-primary p-6 rounded-lg text-center">
                            <div className="text-light mb-2">Accuracy</div>
                            <div className="text-4xl font-bold text-green-400">
                                {(metrics.accuracy * 100).toFixed(1)}%
                            </div>
                        </div>
                        <div className="bg-primary p-6 rounded-lg text-center">
                            <div className="text-light mb-2">Total Samples</div>
                            <div className="text-4xl font-bold text-white">
                                {metrics.sample_count}
                            </div>
                        </div>
                        <div className="bg-primary p-6 rounded-lg text-center">
                            <div className="text-light mb-2">Classes</div>
                            <div className="text-4xl font-bold text-white">
                                {metrics.classes.length}
                            </div>
                        </div>
                    </div>

                    <div className="bg-primary p-6 rounded-lg overflow-x-auto">
                        <h3 className="text-lg font-bold text-white mb-4">Classification Report</h3>
                        <pre className="text-xs md:text-sm text-light font-mono">
                            {JSON.stringify(metrics.classification_report, null, 2)}
                        </pre>
                    </div>
                </Card>
            )}
        </div>
    );
};

export default TrainingPanel;
