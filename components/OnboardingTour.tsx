import React, { useState, useLayoutEffect, useRef } from 'react';

const tourSteps = [
  {
    target: null, // No specific target, centered modal
    title: 'Welcome to AI Interview Mastery Coach!',
    content: 'This quick tour will show you the key features to help you ace your next interview. Let\'s get started!',
    position: 'center',
  },
  {
    target: '#dashboard-tab',
    title: 'Your Mastery Dashboard',
    content: 'This is your new home base. Start here to generate a personalized prep plan based on your interactive resume.',
    position: 'bottom',
  },
  {
    target: '#guide-tab',
    title: 'The Interview Guide',
    content: 'Explore a comprehensive guide with core principles, timelines, and an AI Mindset Coach to build your confidence.',
    position: 'bottom',
  },
  {
    target: '#mock-interview-tab',
    title: 'Live Mock Interview',
    content: 'Practice a real-time interview with our AI. It listens, responds, and provides a full transcript of your conversation.',
    position: 'bottom',
  },
  {
    target: '#ai-tools-tab',
    title: 'Powerful AI Tools',
    content: 'Access a suite of Gemini-powered tools, from a search-grounded assistant to image and video generators, to help you prepare.',
    position: 'bottom',
  },
  {
    target: '#chatbot-button',
    title: 'AI Assistant',
    content: 'Have a quick question? Our AI assistant is always here to help you with concise, actionable advice.',
    position: 'top-right',
  }
];


interface Rect {
    top: number;
    left: number;
    width: number;
    height: number;
}

const OnboardingTour: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [styles, setStyles] = useState<{ highlight: React.CSSProperties, popover: React.CSSProperties }>({ highlight: {}, popover: { opacity: 0 } });
    const popoverRef = useRef<HTMLDivElement>(null);

    const currentStep = tourSteps[stepIndex];

    useLayoutEffect(() => {
        const calculatePosition = () => {
            const popoverEl = popoverRef.current;
            if (!popoverEl) return;

            const popoverRect = popoverEl.getBoundingClientRect();
            
            if (!currentStep.target) {
                setStyles({
                    highlight: {
                        top: '50%',
                        left: '50%',
                        width: '0px',
                        height: '0px',
                        boxShadow: '0 0 0 9999px rgba(10, 31, 68, 0.7)',
                    },
                    popover: {
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        opacity: 1
                    }
                });
                return;
            }

            const element = document.querySelector<HTMLElement>(currentStep.target);
            if (element) {
                const targetRect = element.getBoundingClientRect();

                const highlightStyle: React.CSSProperties = {
                    top: `${targetRect.top - 5}px`,
                    left: `${targetRect.left - 5}px`,
                    width: `${targetRect.width + 10}px`,
                    height: `${targetRect.height + 10}px`,
                    boxShadow: '0 0 0 9999px rgba(10, 31, 68, 0.7)',
                    opacity: 1
                };

                let popoverTop = 0, popoverLeft = 0;
                let transform = '';

                switch (currentStep.position) {
                    case 'top-right':
                        popoverTop = targetRect.top - popoverRect.height - 10;
                        popoverLeft = targetRect.right - popoverRect.width;
                        break;
                    case 'bottom':
                    default:
                        popoverTop = targetRect.bottom + 10;
                        popoverLeft = targetRect.left + targetRect.width / 2;
                        transform = 'translateX(-50%)';
                        break;
                }
                
                // Boundary checks
                if (popoverLeft < 10) popoverLeft = 10;
                if (popoverTop < 10) popoverTop = 10;
                if (popoverLeft + popoverRect.width > window.innerWidth - 10) popoverLeft = window.innerWidth - popoverRect.width - 10;
                if (popoverTop + popoverRect.height > window.innerHeight - 10) popoverTop = window.innerHeight - popoverRect.height - 10;


                setStyles({
                    highlight: highlightStyle,
                    popover: { top: `${popoverTop}px`, left: `${popoverLeft}px`, transform, opacity: 1 }
                });
            }
        };

        // Calculate position after a short delay to allow content to render
        const timer = setTimeout(calculatePosition, 50);
        
        window.addEventListener('resize', calculatePosition);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', calculatePosition)
        };
    }, [stepIndex, currentStep]);

    const handleNext = () => setStepIndex(i => i + 1);
    const handlePrev = () => setStepIndex(i => i - 1);

    return (
        <div className="fixed inset-0 z-[100] font-sans">
            <div
                className="absolute bg-transparent border-2 border-dashed border-white rounded-lg transition-all duration-300 pointer-events-none"
                style={styles.highlight}
            />

            <div
                ref={popoverRef}
                className="fixed bg-[var(--color-primary-dark)] text-white p-5 rounded-lg shadow-2xl w-80 max-w-[calc(100vw-2rem)] transition-all duration-300"
                style={styles.popover}
            >
                <h3 className="text-lg font-bold mb-2 text-white">{currentStep.title}</h3>
                <p className="text-sm text-gray-300 mb-4">{currentStep.content}</p>
                
                <div className="flex justify-between items-center mt-4">
                    <span className="text-xs text-gray-400">{stepIndex + 1} / {tourSteps.length}</span>
                    <div className="flex gap-2">
                        {stepIndex > 0 && <button onClick={handlePrev} className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-md text-white transition-colors">Prev</button>}
                        {stepIndex < tourSteps.length - 1 && <button onClick={handleNext} className="text-sm bg-[var(--color-accent-teal)] text-[var(--color-primary-dark)] font-semibold px-3 py-1.5 rounded-md transition-opacity hover:opacity-90">Next</button>}
                        {stepIndex === tourSteps.length - 1 && <button onClick={onFinish} className="text-sm bg-[var(--color-accent-teal)] text-[var(--color-primary-dark)] font-semibold px-3 py-1.5 rounded-md transition-opacity hover:opacity-90">Finish</button>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingTour;