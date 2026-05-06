import React from 'react';
import { BackgroundBeams } from '@/components/ui/background-beams';

const AboutPage: React.FC = () => {
    return (
        <div className="relative h-full w-full flex flex-col items-center justify-center overflow-hidden rounded-md">
            <div className="max-w-2xl mx-auto p-4 relative z-10 text-center">
                <h1 className="text-4xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-600 text-center font-sans">
                    ASL Recognition
                </h1>
                <p className="text-neutral-500 max-w-lg mx-auto my-2 text-sm text-center relative z-10">
                    A state-of-the-art American Sign Language recognition system powered by MediaPipe and Support Vector Machines.
                    Experience real-time hand tracking and geometric feature extraction for accurate gesture classification.
                </p>
            </div>
            <BackgroundBeams />
        </div>
    );
};

export default AboutPage;
