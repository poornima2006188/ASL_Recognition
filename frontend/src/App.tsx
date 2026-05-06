import React, { useState, useEffect } from 'react';
import CameraView from './components/CameraView';
import ImageUpload from './components/ImageUpload';
import TrainingPanel from './components/TrainingPanel';
import About from './components/About';
import ErrorBoundary from './components/ErrorBoundary';
import { checkModelStatus } from './services/api';
import { HeroGeometric } from './components/ui/shape-landing-hero';
import { AnimatedDock } from './components/ui/animated-dock';
import { Camera, Upload, Database, Info } from 'lucide-react';

function App() {
    const [activeTab, setActiveTab] = useState('camera');
    const [modelLoaded, setModelLoaded] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const status = await checkModelStatus();
                setModelLoaded(status.model_loaded);
            } catch (error) {
                console.error("Backend not reachable:", error);
            }
        };
        checkStatus();
    }, []);

    const dockItems = [
        { id: 'camera', Icon: <Camera size={20} />, label: 'Camera' },
        { id: 'upload', Icon: <Upload size={20} />, label: 'Upload' },
        { id: 'train', Icon: <Database size={20} />, label: 'Train' },
        { id: 'about', Icon: <Info size={20} />, label: 'About' },
    ];

    return (
        <ErrorBoundary>
            <div className="relative h-screen w-full overflow-hidden bg-[#030303] text-white font-sans">

                {/* Hero Background & Layout */}
                <HeroGeometric badge="AI Powered" title1="ASL" title2="DETECTION">
                    {/* Main Content Injected into Hero */}
                    <div className="w-full flex flex-col items-center justify-center min-h-[50vh]">

                        {/* Content Container */}
                        <div className="w-full max-w-4xl bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 p-6 shadow-2xl">
                            {/* Status Bar */}
                            {!modelLoaded && activeTab !== 'train' && activeTab !== 'about' && (
                                <div className="mb-4 flex items-center justify-center space-x-2 text-yellow-400 animate-pulse">
                                    <span className="w-2 h-2 rounded-full bg-yellow-400" />
                                    <span className="text-xs font-mono uppercase">Model Missing - Please Train</span>
                                </div>
                            )}

                            {activeTab === 'camera' && <CameraView />}
                            {activeTab === 'upload' && <ImageUpload />}
                            {activeTab === 'train' && <TrainingPanel />}
                            {activeTab === 'about' && <About />}
                        </div>
                    </div>
                </HeroGeometric>

                {/* Animated Dock Navigation */}
                <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
                    <AnimatedDock
                        items={dockItems.map(item => ({ ...item, link: '#' }))}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />
                </div>

            </div>
        </ErrorBoundary>
    );
}

export default App;
