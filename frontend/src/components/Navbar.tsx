import React from 'react';
import { Camera, Image, Database, Info } from 'lucide-react';

interface NavbarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
    const navItems = [
        { id: 'camera', label: 'Camera', icon: Camera },
        { id: 'upload', label: 'Upload', icon: Image },
        { id: 'train', label: 'Train', icon: Database },
        { id: 'about', label: 'About', icon: Info },
    ];

    return (
        <nav className="bg-secondary/95 backdrop-blur-sm border-b border-accent/20 shadow-lg z-50">
            <div className="container mx-auto px-4 h-16 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <img src="/logo.png" alt="ASL Logo" className="w-10 h-10 rounded-lg shadow-md" />
                    <div className="text-xl font-bold text-white tracking-wider hidden sm:block">
                        ASL<span className="text-accent">RECOGNITION</span>
                    </div>
                </div>

                <div className="flex space-x-1 sm:space-x-2">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex items-center px-3 py-2 rounded-lg transition-all duration-200 text-sm sm:text-base ${activeTab === item.id
                                    ? 'bg-accent text-white shadow-md transform scale-105'
                                    : 'text-light hover:bg-accent/20 hover:text-white'
                                }`}
                        >
                            <item.icon className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5" />
                            <span className="hidden sm:inline">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
