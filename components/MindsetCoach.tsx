import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Send, Brain } from 'lucide-react';
import { getMindsetCoaching } from '../services/geminiService';
import type { ChatMessage } from '../types';

const MindsetCoach: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'model', parts: [{ text: "Welcome to your pre-call mindset session. What's on your mind? Tell me about any nerves or worries you have about the interview." }] }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim()) return;
        
        const newMessages: ChatMessage[] = [...messages, { role: 'user', parts: [{ text: input }] }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        const response = await getMindsetCoaching(newMessages);
        setMessages(prev => [...prev, { role: 'model', parts: [{ text: response }] }]);
        setIsLoading(false);
    };

    return (
        <div className="content-card p-4 sm:p-6 flex flex-col h-[60vh] max-h-[700px]">
            <div className="border-b-2 border-[var(--color-border-primary)] pb-4 mb-4">
                <h2 className="text-2xl font-bold text-[var(--color-text-card)] flex items-center gap-3"><Brain size={24}/> AI Mindset Coach</h2>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">Use Cognitive Behavioral Therapy (CBT) principles to reframe anxiety into confidence before your interview.</p>
            </div>
            <div className="space-y-4 overflow-y-auto p-2 border bg-[var(--color-bg-card-secondary)] rounded-md flex-grow mb-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-[var(--color-accent-primary)] text-[var(--color-text-cta)]' : 'bg-[var(--color-bg-hover)]'}`}>
                            {msg.parts[0].text}
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-[var(--color-bg-hover)] p-2 rounded-lg">
                            <Loader2 className="animate-spin" size={16} />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="flex items-center gap-3 border-t border-[var(--color-border-primary)] pt-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                    placeholder="e.g., I'm worried I'll forget my answers..."
                    className="flex-1 w-full text-base p-3 border border-[var(--color-border-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[var(--color-accent-primary)] transition-shadow bg-transparent"
                    disabled={isLoading}
                    aria-label="Your worries or concerns for the AI Mindset Coach"
                />
                <button 
                    onClick={handleSend} 
                    disabled={isLoading || !input.trim()} 
                    className="bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] p-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition transform hover:scale-105"
                    aria-label="Send message to AI Mindset Coach"
                >
                    <Send size={20} />
                </button>
            </div>
        </div>
    );
};

export default MindsetCoach;