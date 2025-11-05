import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Play, Pause, RotateCcw } from 'lucide-react';

const playBeep = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + 0.01);
    
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4 note
    oscillator.type = 'sine';
    
    oscillator.start(audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 1);
    oscillator.stop(audioContext.currentTime + 1);
};


const FocusMode: React.FC<{ children: React.ReactNode; onExit: () => void; }> = ({ children, onExit }) => {
    const [duration, setDuration] = useState(25); // Default 25 minutes
    const [timeRemaining, setTimeRemaining] = useState(duration * 60);
    const [isActive, setIsActive] = useState(true);
    const intervalRef = useRef<number | null>(null);

    const stopTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (isActive) {
            intervalRef.current = window.setInterval(() => {
                setTimeRemaining(prev => prev - 1);
            }, 1000);
        } else {
            stopTimer();
        }
        return () => stopTimer();
    }, [isActive, stopTimer]);

    useEffect(() => {
        if (timeRemaining <= 0) {
            stopTimer();
            setIsActive(false);
            playBeep();
            setTimeRemaining(0);
        }
    }, [timeRemaining, stopTimer]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const toggleTimer = () => setIsActive(!isActive);
    
    const resetTimer = () => {
        stopTimer();
        setIsActive(false);
        setTimeRemaining(duration * 60);
    };

    const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDuration = parseInt(e.target.value, 10);
        if (!isNaN(newDuration) && newDuration > 0) {
            setDuration(newDuration);
            if (!isActive) {
                setTimeRemaining(newDuration * 60);
            }
        } else if (e.target.value === '') {
             setDuration(0);
             if (!isActive) {
                setTimeRemaining(0);
             }
        }
    };


    return (
        <div className="fixed inset-0 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] z-50 flex flex-col p-2 sm:p-4 md:p-6 font-sans">
            <header className="flex justify-between items-center w-full mb-4 flex-shrink-0">
                <div className="flex items-center gap-2 sm:gap-4 bg-black/20 p-2 rounded-lg">
                    <span className="font-mono text-xl sm:text-2xl w-[7ch]">{formatTime(timeRemaining)}</span>
                    <div className="flex items-center border-l border-white/20 pl-2 sm:pl-4 gap-1">
                        <input
                            type="number"
                            value={duration}
                            onChange={handleDurationChange}
                            disabled={isActive}
                            min="1"
                            className="w-16 bg-black/30 text-white text-center rounded-md p-1 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50"
                            aria-label="Focus duration in minutes"
                        />
                         <span className="text-sm text-gray-400">min</span>
                    </div>
                    <button onClick={toggleTimer} title={isActive ? "Pause Timer" : "Start Timer"} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        {isActive ? <Pause size={20}/> : <Play size={20}/>}
                    </button>
                    <button onClick={resetTimer} title="Reset Timer" className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        <RotateCcw size={20}/>
                    </button>
                </div>
                <button 
                  onClick={onExit} 
                  className="flex items-center gap-2 bg-[var(--color-accent-secondary)] hover:opacity-90 px-3 py-2 rounded-lg transition-colors font-semibold"
                >
                    <X size={20} />
                    <span className="hidden sm:inline">Exit Focus Mode</span>
                </button>
            </header>
            
            <main className="flex-grow overflow-y-auto bg-black/20 rounded-lg p-2 sm:p-4 focus-mode-content">
                <style>{`
                  .focus-mode-content .bg-white, .focus-mode-content .bg-\\[var\\(--color-bg-card\\)\\] { background-color: transparent !important; border: none !important; box-shadow: none !important; }
                  .focus-mode-content, .focus-mode-content * { color: var(--color-text-primary) !important; }
                  .focus-mode-content h1, .focus-mode-content h2, .focus-mode-content h3 { border-color: var(--color-accent-primary) !important; }
                  .focus-mode-content button:not(:disabled) {
                     background-color: var(--color-accent-primary) !important;
                     color: var(--color-text-cta) !important;
                  }
                   .focus-mode-content button:disabled {
                     background-color: #555 !important;
                     opacity: 0.7;
                  }
                   .focus-mode-content .bg-gray-50, .focus-mode-content .bg-blue-50, .focus-mode-content .bg-orange-100, .focus-mode-content .bg-green-100, .focus-mode-content .bg-cyan-50, .focus-mode-content .bg-gray-200 {
                     background-color: rgba(255, 255, 255, 0.05) !important;
                   }
                  .focus-mode-content input, .focus-mode-content select, .focus-mode-content textarea {
                     background-color: rgba(0,0,0,0.2) !important;
                     border-color: rgba(255,255,255,0.3) !important;
                  }
                `}</style>
                {children}
            </main>
        </div>
    );
};

export default FocusMode;