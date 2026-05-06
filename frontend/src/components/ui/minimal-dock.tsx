'use client'
import React, { useState } from 'react';
import { Camera, Upload, Database, Info } from 'lucide-react';

interface DockItem {
    id: string;
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
}

interface DockItemProps {
    item: DockItem;
    isHovered: boolean;
    onHover: (id: string | null) => void;
    isActive: boolean;
}

const DockItemComponent: React.FC<DockItemProps> = ({ item, isHovered, onHover, isActive }) => {
    return (
        <div
            className="relative group"
            onMouseEnter={() => onHover(item.id)}
            onMouseLeave={() => onHover(null)}
        >
            <div
                className={`
          relative flex items-center justify-center
          w-12 h-12 rounded-2xl
          backdrop-blur-md
          border
          transition-all duration-300 ease-out
          cursor-pointer
          shadow-lg
          ${isActive ? 'bg-white/20 border-white/40' : 'bg-white/10 border-white/10'}
          ${isHovered
                        ? 'scale-125 -translate-y-4 bg-white/20 border-white/30 shadow-xl shadow-white/10'
                        : 'hover:scale-110 hover:bg-white/15 hover:-translate-y-2'
                    }
        `}
                onClick={item.onClick}
            >
                <div className={`
          text-white transition-all duration-300
          ${isHovered ? 'scale-110' : ''}
          ${isActive ? 'text-accent' : ''}
        `}>
                    {item.icon}
                </div>
            </div>

            {/* Tooltip */}
            <div className={`
        absolute -top-12 left-1/2 transform -translate-x-1/2
        px-3 py-1.5 rounded-lg
        bg-black/80 backdrop-blur-md
        text-white text-xs font-medium
        border border-white/10
        transition-all duration-200
        pointer-events-none
        whitespace-nowrap
        ${isHovered
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2'
                }
        shadow-xl
        z-50
      `}>
                {item.label}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                    <div className="w-2 h-2 bg-black/80 rotate-45 border-r border-b border-white/10"></div>
                </div>
            </div>
        </div>
    );
};

interface MinimalistDockProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const MinimalistDock: React.FC<MinimalistDockProps> = ({ activeTab, setActiveTab }) => {
    const [hoveredItem, setHoveredItem] = useState<string | null>(null);

    const dockItems: DockItem[] = [
        { id: 'camera', icon: <Camera size={24} />, label: 'Camera', onClick: () => setActiveTab('camera') },
        { id: 'upload', icon: <Upload size={24} />, label: 'Upload', onClick: () => setActiveTab('upload') },
        { id: 'train', icon: <Database size={24} />, label: 'Train', onClick: () => setActiveTab('train') },
        { id: 'about', icon: <Info size={24} />, label: 'About', onClick: () => setActiveTab('about') },
    ];

    return (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
            <div className="relative">
                {/* Dock Container */}
                <div className={`
          flex items-end gap-4 px-6 py-4
          rounded-3xl
          bg-black/30 backdrop-blur-2xl
          border border-white/10
          shadow-2xl
          transition-all duration-500 ease-out
        `}>
                    {dockItems.map((item) => (
                        <DockItemComponent
                            key={item.id}
                            item={item}
                            isHovered={hoveredItem === item.id}
                            onHover={setHoveredItem}
                            isActive={activeTab === item.id}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MinimalistDock;
