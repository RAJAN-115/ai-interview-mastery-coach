import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2 } from 'lucide-react';
import { createChat, sendMessageToChatStream } from '../services/geminiService';
import type { Chat } from '@google/genai';
import type { ChatMessage } from '../types';

const ChatBot: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (isOpen && !chatRef.current) {
            chatRef.current = createChat();
             setMessages([{ role: 'model', parts: [{ text: "Hi! I'm your AI interview assistant. How can I help you prepare?" }] }]);
        }
    }, [isOpen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || !chatRef.current) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const stream = await sendMessageToChatStream(chatRef.current, input);
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].parts[0].text = modelResponse;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Sorry, I'm having trouble connecting right now." }] }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                id="chatbot-button"
                onClick={() => setIsOpen(true)}
                className={`fixed ${isMobile ? 'bottom-20' : 'bottom-6'} right-6 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] p-4 rounded-full shadow-lg hover:opacity-90 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-accent-primary)] z-30`}
                aria-label="Open Chat"
            >
                <Bot size={28} />
            </button>

            {isOpen && (
                <div className={`fixed ${isMobile ? 'bottom-36' : 'bottom-24'} right-6 w-[calc(100vw-3rem)] max-w-sm h-[60vh] bg-[var(--color-bg-card)] text-[var(--color-text-card)] rounded-2xl shadow-2xl flex flex-col z-30 border border-[var(--color-border-primary)] transition-all`}>
                    <header className="flex items-center justify-between p-4 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] rounded-t-2xl">
                        <div className="flex items-center gap-3">
                            <Bot size={24} />
                            <h3 className="font-bold text-lg">AI Interview Assistant</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:bg-black/20 p-1 rounded-full"><X size={20} /></button>
                    </header>
                    <div className="flex-1 p-4 overflow-y-auto bg-[var(--color-bg-card-secondary)]">
                        <div className="space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                                        msg.role === 'user' ? 'bg-[var(--color-accent-primary)] text-[var(--color-text-cta)]' : 'bg-[var(--color-bg-hover)] text-[var(--color-text-card)]'
                                    }`}>
                                        <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-[var(--color-bg-hover)] text-[var(--color-text-card)] p-3 rounded-xl">
                                        <Loader2 className="animate-spin" size={20} />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>
                    <div className="p-3 border-t border-[var(--color-border-primary)]">
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                                placeholder="Ask a question..."
                                className="flex-1 px-3 py-2 border border-[var(--color-border-primary)] rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] bg-transparent"
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] p-2.5 rounded-full hover:opacity-90 disabled:opacity-50 transition"
                                aria-label="Send message"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatBot;