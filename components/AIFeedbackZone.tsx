import React, { useState } from 'react';
import { Lightbulb, Loader2, Send } from 'lucide-react';
import { getPrincipleFeedback } from '../services/geminiService';

const AIFeedbackZone: React.FC<{ principle: string }> = ({ principle }) => {
    const [explanation, setExplanation] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!explanation.trim()) return;
        setIsLoading(true);
        setFeedback('');
        setError('');
        try {
            const result = await getPrincipleFeedback(principle, explanation);
            setFeedback(result);
        } catch (e) {
            console.error(e);
            setError("Could not get feedback at this time.");
        }
        setIsLoading(false);
    };

    return (
        <div className="mt-6 bg-[var(--color-bg-hover)] p-4 rounded-lg border border-[var(--color-border-primary)]">
            <h4 className="font-bold flex items-center gap-2"><Lightbulb size={16} className="text-[var(--color-accent-primary)]" /> Test Your Understanding</h4>
            <p className="text-xs text-[var(--color-text-secondary)] mb-2">In your own words, how would you apply the principle of "{principle}"?</p>
            <textarea
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                rows={3}
                className="w-full p-2 border border-[var(--color-border-primary)] rounded-md text-sm bg-transparent"
                placeholder="Write your explanation here..."
                disabled={isLoading}
            />
            <div className="flex justify-end mt-2">
                <button
                    onClick={handleSubmit}
                    disabled={isLoading || !explanation.trim()}
                    className="flex items-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] text-sm font-semibold py-1.5 px-3 rounded-md hover:opacity-90 transition disabled:opacity-50"
                >
                    {isLoading ? <><Loader2 className="animate-spin" size={16} /> Getting Feedback...</> : <><Send size={14}/> Get AI Feedback</>}
                </button>
            </div>
            {error && <p className="text-sm text-orange-400 mt-2">{error}</p>}
            {feedback && (
                <div className="mt-3 p-3 bg-green-500/10 border-l-4 border-[var(--color-accent-success)] rounded-r-lg">
                    <p className="font-semibold text-[var(--color-accent-success)]">AI Coach Feedback:</p>
                    <p className="text-sm">{feedback}</p>
                </div>
            )}
        </div>
    );
};

export default AIFeedbackZone;
