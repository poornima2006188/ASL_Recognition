import React from 'react';
import Card from './Card';

const About: React.FC = () => {
    return (
        <Card title="About ASL Recognition">
            <div className="space-y-6 text-light">
                <p>
                    This application uses computer vision and machine learning to recognize American Sign Language (ASL) hand gestures in real-time.
                </p>

                <div>
                    <h3 className="text-xl font-bold text-white mb-2">How it works</h3>
                    <ul className="list-disc list-inside space-y-2">
                        <li>
                            <span className="text-white font-semibold">MediaPipe Hands:</span> Extracts 21 3D landmarks from the hand.
                        </li>
                        <li>
                            <span className="text-white font-semibold">Geometric Features:</span> Calculates distances, angles, and finger curls to create a robust feature vector (invariant to scale and position).
                        </li>
                        <li>
                            <span className="text-white font-semibold">SVM Classifier:</span> A Support Vector Machine predicts the letter based on the geometric features.
                        </li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-white mb-2">Features</h3>
                    <ul className="list-disc list-inside space-y-2">
                        <li>Real-time webcam recognition</li>
                        <li>Image upload support (Single & Multiple)</li>
                        <li>Custom model training via ZIP upload</li>
                        <li>Production-grade feature extraction pipeline</li>
                    </ul>
                </div>
            </div>
        </Card>
    );
};

export default About;
