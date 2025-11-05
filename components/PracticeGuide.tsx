import React, { useState } from 'react';
import type { CommonQuestion } from '../types';
import { getQuickResponse } from '../services/geminiService';
import { Loader2, Sparkles, MessageSquareQuote } from 'lucide-react';

const QuestionCard: React.FC<{ q: CommonQuestion }> = ({ q }) => {
    const [alternativeAnswer, setAlternativeAnswer] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const generateAlternative = async () => {
        setIsLoading(true);
        setAlternativeAnswer('');
        const prompt = `You are an expert interview coach. A user is practicing for the question: "${q.question}". Their current script is: "${q.script}". Generate a concise, alternative version of this answer. Focus on a slightly different angle or tone. Do not add any introductory text like "Here is an alternative...". Just provide the answer.`;
        const response = await getQuickResponse(prompt);
        setAlternativeAnswer(response);
        setIsLoading(false);
    };

    return (
        <div className="bg-[var(--color-bg-card-secondary)] p-4 rounded-lg border border-[var(--color-border-primary)] mb-4 text-[var(--color-text-card)] transition-all duration-300 hover:shadow-md">
            <h4 className="font-bold">{q.question}</h4>
            <p className="mt-2 text-sm italic bg-[var(--color-bg-hover)] p-2 rounded"><strong>Script:</strong> {q.script}</p>
            <p className="mt-2 text-sm"><strong>Tactic:</strong> {q.tactic}</p>
            <p className="mt-2 text-sm"><strong>Practice:</strong> {q.practice}</p>
            <button
                onClick={generateAlternative}
                disabled={isLoading}
                className="mt-3 text-sm bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-1 px-3 rounded-md hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
            >
                {isLoading ? <><Loader2 className="animate-spin" size={16} /> Generating...</> : 'Get an AI-powered alternative'}
            </button>
            {alternativeAnswer && (
                 <div className="mt-3 p-3 bg-green-500/10 border-l-4 border-[var(--color-accent-success)] rounded-r-lg">
                    <p className="font-semibold text-[var(--color-accent-success)]">AI Suggestion:</p>
                    <p className="text-sm">{alternativeAnswer}</p>
                 </div>
            )}
        </div>
    );
};

const CustomQuestionPractice: React.FC = () => {
    const [question, setQuestion] = useState('');
    const [result, setResult] = useState<{ script: string; tactic: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if (!question.trim()) return;
        setIsLoading(true);
        setResult(null);
        const prompt = `You are an expert interview coach. A user wants to practice the question: "${question}".
        
        Generate a response in JSON format with two keys: "script" and "tactic".
        - "script": Provide a concise, powerful example answer to the question.
        - "tactic": Explain the psychological tactic or strategy behind the script in one sentence.
        
        Example JSON output:
        {
          "script": "My real strength is that I stay calm when others panic. That's when I do my best work.",
          "tactic": "Breaks the pattern of cliché responses and reveals a unique, valuable personality trait."
        }`;

        const responseText = await getQuickResponse(prompt);
        try {
            const cleanedText = responseText.replace(/```json|```/g, '').trim();
            const parsed = JSON.parse(cleanedText);
            setResult(parsed);
        } catch (e) {
            console.error("Failed to parse AI response:", e);
            setResult({ script: "Sorry, I couldn't generate a structured response. Here's the raw text: " + responseText, tactic: "There was a parsing error." });
        }
        setIsLoading(false);
    };

    return (
        <>
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Sparkles /> Practice Your Own Question</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">Got a tricky question you're worried about? Get an AI-generated script and tactic instantly.</p>
            <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Enter an interview question here..."
                className="w-full p-2 border border-[var(--color-border-primary)] rounded-md text-sm bg-transparent"
                rows={3}
            />
            <button
                onClick={handleGenerate}
                disabled={isLoading || !question.trim()}
                className="mt-2 w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50"
            >
                {isLoading ? <><Loader2 className="animate-spin" size={18} /> Generating...</> : <><Sparkles size={18} /> Get AI Script</>}
            </button>
            {result && (
                <div className="mt-4 p-3 bg-blue-500/10 border-l-4 border-blue-400 rounded-r-lg">
                    <p className="font-semibold text-blue-300">AI-Powered Script:</p>
                    <p className="text-sm italic">"{result.script}"</p>
                    <p className="font-semibold text-blue-300 mt-2">Tactic:</p>
                    <p className="text-sm">{result.tactic}</p>
                </div>
            )}
        </>
    );
};

const PracticeGuide: React.FC<{ questions: CommonQuestion[] }> = ({ questions }) => {
    return (
        <div className="space-y-6">
            <div className="content-card p-6">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><MessageSquareQuote /> Common Questions & AI Scripts</h2>
                <p className="text-sm text-[var(--color-text-secondary)] -mt-2 mb-6">Review common questions, study the psychology behind the suggested answers, and generate AI-powered alternatives to find your unique voice.</p>
                {questions.map((q) => <QuestionCard key={q.question} q={q} />)}
            </div>
            <div className="content-card p-6">
                <CustomQuestionPractice />
            </div>
        </div>
    );
};

export default PracticeGuide;