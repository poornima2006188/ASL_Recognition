import React from 'react';

interface CardProps {
    children: React.ReactNode;
    title?: string;
    className?: string;
}

const Card: React.FC<CardProps> = ({ children, title, className = '' }) => {
    return (
        <div className={`bg-secondary rounded-xl shadow-xl p-6 ${className}`}>
            {title && (
                <h2 className="text-2xl font-bold text-white mb-6 border-b border-accent pb-2">
                    {title}
                </h2>
            )}
            {children}
        </div>
    );
};

export default Card;
