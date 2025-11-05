import React from 'react';

const LoadingIndicator: React.FC = () => {
    return (
        <div className="flex items-center justify-center p-10" aria-label="Loading content">
            <div className="flex items-center gap-2">
                <div 
                    className="w-3 h-3 rounded-full bg-[var(--color-accent-primary)] animate-pulse"
                    style={{ animationDelay: '0s' }}
                ></div>
                <div 
                    className="w-3 h-3 rounded-full bg-[var(--color-accent-primary)] animate-pulse"
                    style={{ animationDelay: '0.2s' }}
                ></div>
                <div 
                    className="w-3 h-3 rounded-full bg-[var(--color-accent-primary)] animate-pulse"
                    style={{ animationDelay: '0.4s' }}
                ></div>
            </div>
        </div>
    );
};

export default LoadingIndicator;
