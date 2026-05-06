import React from 'react';
import { Camera, Upload, Database, Info, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
    const location = useLocation();
    const navItems = [
        { id: 'camera', label: 'Camera', icon: Camera, path: '/camera' },
        { id: 'upload', label: 'Upload', icon: Upload, path: '/upload' },
        { id: 'train', label: 'Train', icon: Database, path: '/train' },
        { id: 'about', label: 'About', icon: Info, path: '/about' },
        { id: 'login', label: 'Login', icon: LogIn, path: '/login' },
    ];

    return (
        <div className="h-screen w-64 bg-secondary/50 backdrop-blur-xl border-r border-white/10 flex flex-col p-4 fixed left-0 top-0 z-50">
            <div className="flex items-center space-x-3 mb-8 px-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">A</span>
                </div>
                <span className="text-xl font-bold text-white tracking-wider">ASL<span className="text-primary">REC</span></span>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path || (item.path === '/camera' && location.pathname === '/');
                    return (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={cn(
                                "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                                isActive
                                    ? "bg-primary/20 text-primary border border-primary/20"
                                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-white")} />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto px-4 py-4 border-t border-white/5">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-purple-500" />
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">Guest User</span>
                        <span className="text-xs text-muted-foreground">Free Plan</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
