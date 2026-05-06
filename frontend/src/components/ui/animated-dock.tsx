"use client"

import * as React from "react"
import { useRef } from "react";
import {
    MotionValue,
    motion,
    useMotionValue,
    useSpring,
    useTransform,
} from "framer-motion"; // Changed from "motion/react" to "framer-motion" for compatibility

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...args: any[]) => twMerge(clsx(args));

export interface AnimatedDockProps {
    className?: string;
    items: DockItemData[];
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export interface DockItemData {
    id: string;
    Icon: React.ReactNode;
    label: string;
}

export const AnimatedDock = ({ className, items, activeTab, setActiveTab }: AnimatedDockProps) => {
    const mouseX = useMotionValue(Infinity);

    return (
        <motion.div
            onMouseMove={(e) => mouseX.set(e.pageX)}
            onMouseLeave={() => mouseX.set(Infinity)}
            className={cn(
                "mx-auto flex h-16 items-end gap-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl px-4 pb-3",
                className,
            )}
        >
            {items.map((item) => (
                <DockItem key={item.id} mouseX={mouseX}>
                    <button
                        onClick={() => setActiveTab(item.id)}
                        className={cn(
                            "flex items-center justify-center w-full h-full text-white transition-colors",
                            activeTab === item.id ? "text-blue-400" : "text-white/80 hover:text-white"
                        )}
                        title={item.label}
                    >
                        {item.Icon}
                    </button>
                </DockItem>
            ))}
        </motion.div>
    );
};

interface DockItemProps {
    mouseX: MotionValue<number>;
    children: React.ReactNode;
}

export const DockItem = ({ mouseX, children }: DockItemProps) => {
    const ref = useRef<HTMLDivElement>(null);

    const distance = useTransform(mouseX, (val) => {
        const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
        return val - bounds.x - bounds.width / 2;
    });

    const widthSync = useTransform(distance, [-150, 0, 150], [40, 80, 40]);
    const width = useSpring(widthSync, {
        mass: 0.1,
        stiffness: 150,
        damping: 12,
    });

    const iconScale = useTransform(width, [40, 80], [1, 1.5]);
    const iconSpring = useSpring(iconScale, {
        mass: 0.1,
        stiffness: 150,
        damping: 12,
    });

    return (
        <motion.div
            ref={ref}
            style={{ width }}
            className="aspect-square w-10 rounded-full bg-white/10 border border-white/5 flex items-center justify-center relative z-50"
        >
            <motion.div
                style={{ scale: iconSpring }}
                className="flex items-center justify-center w-full h-full grow"
            >
                {children}
            </motion.div>
        </motion.div>
    );
};
