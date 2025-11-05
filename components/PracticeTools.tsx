import React, { useState, useRef, useCallback } from 'react';
import { Volume2, BrainCircuit, Image as ImageIcon, Mic, StopCircle, Loader2, AlertTriangle, Send } from 'lucide-react';
import { generateSpeech, generateImage, getComplexResponse } from '../services/geminiService';
import type { CommonQuestion, AspectRatio } from '../types';
// Fix: AspectRatio is no longer exported from @google/genai

type Tool = 'transcriber' | 'tts' | 'image' | 'analyzer';

const ToolButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }> = ({ active, onClick, icon, children }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-semibold rounded-t-lg transition-all duration-200 ease-in-out border-b-4 focus:outline-none ${
      active
        ? 'border-[var(--color-primary-dark)] text-[var(--color-primary-dark)]'
        : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-100'
    }`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

const AnswerTranscriber: React.FC = () => {
    // Note: The full live transcription is in MockInterview.tsx.
    // This is a simplified placeholder to avoid code duplication of the complex Live API setup.
    // A real implementation might use a simpler speech-to-text API or a non-streaming Gemini call with audio data.
    return (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
            <Mic size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Answer Transcription</h3>
            <p className="text-gray-600">Practice your answers and get a transcript for review.</p>
            <p className="mt-4 text-sm bg-indigo-100 text-indigo-800 p-3 rounded-md">
                This feature is integrated into the <strong>Live Mock Interview</strong> tab. Use it to get real-time feedback and transcripts of your spoken answers!
            </p>
        </div>
    );
}

const TtsReader: React.FC<{ questions: CommonQuestion[] }> = ({ questions }) => {
    const [selectedQuestion, setSelectedQuestion] = useState(questions[0].question);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const playSpeech = async () => {
        setIsLoading(true);
        setError('');
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        const base64Audio = await generateSpeech(selectedQuestion);
        if (base64Audio) {
            const audioSrc = `data:audio/webm;base64,${base64Audio}`;
            audioRef.current = new Audio(audioSrc);
            audioRef.current.play();
        } else {
            setError('Could not generate audio. Please try again.');
        }
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">TTS Question Reader</h3>
            <p className="text-gray-600 mb-4">Listen to common interview questions to practice your auditory recall.</p>
            <div className="flex flex-col sm:flex-row gap-4">
                <select 
                    value={selectedQuestion} 
                    onChange={e => setSelectedQuestion(e.target.value)}
                    className="flex-grow p-2 border border-gray-300 rounded-md focus:ring-[var(--color-primary-dark)] focus:border-[var(--color-primary-dark)]"
                >
                    {questions.map(q => <option key={q.question} value={q.question}>{q.question}</option>)}
                </select>
                <button 
                    onClick={playSpeech}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-[var(--color-primary-dark)] text-white font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50"
                >
                    {isLoading ? <Loader2 className="animate-spin"/> : <Volume2 />}
                    {isLoading ? 'Generating...' : 'Read Aloud'}
                </button>
            </div>
            {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
        </div>
    );
};

const ConfidenceBooster: React.FC = () => {
    const [prompt, setPrompt] = useState('A successful software engineer acing a job interview, cinematic, professional');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setImageUrl(null);
        const result = await generateImage(prompt, aspectRatio);
        if (result) {
            setImageUrl(result);
        } else {
            setError('Failed to generate image. The model might be unavailable or the prompt was rejected.');
        }
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Confidence Booster Image Generator</h3>
            <p className="text-gray-600 mb-4">Visualize your success! Create an AI-generated image to boost your confidence before the interview.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-gray-700">Prompt</label>
                    <input type="text" id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full mt-1 p-2 border border-gray-300 rounded-md" required />
                </div>
                <div>
                     <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-700">Aspect Ratio</label>
                    <select id="aspectRatio" value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)} className="w-full mt-1 p-2 border border-gray-300 rounded-md">
                        <option value="1:1">1:1 (Square)</option>
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="9:16">9:16 (Portrait)</option>
                        <option value="4:3">4:3 (Standard)</option>
                        <option value="3:4">3:4 (Tall)</option>
                    </select>
                </div>
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-primary-dark)] text-white font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Generating Image...</> : 'Generate'}
                </button>
            </form>
            {error && <p className="text-red-500 mt-2 text-sm flex items-center gap-2"><AlertTriangle size={16}/> {error}</p>}
            <div className="mt-6 w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center border">
                {isLoading && <Loader2 className="animate-spin h-10 w-10 text-[var(--color-primary-dark)]"/>}
                {imageUrl && <img src={imageUrl} alt="Generated confidence booster" className="rounded-lg object-contain max-h-full max-w-full" />}
                {!isLoading && !imageUrl && <p className="text-gray-500">Your image will appear here</p>}
            </div>
        </div>
    );
};

const DeepDiveAnalyzer: React.FC = () => {
    const [prompt, setPrompt] = useState('Analyze my resume for a "Frontend Developer" role and suggest 3 key talking points for the interview. Resume: ... Job Description: ...');
    const [response, setResponse] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResponse('');
        const result = await getComplexResponse(prompt);
        setResponse(result);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Deep Dive Analyzer (Thinking Mode)</h3>
            <p className="text-gray-600 mb-4">For your most complex questions. Ask for resume analysis, 90-day plan creation, or in-depth company research summaries. Powered by Gemini 2.5 Pro.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <textarea 
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    rows={8}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Enter your complex query here..."
                />
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-primary-dark)] text-white font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Analyzing...</> : <><Send size={16}/> Analyze</>}
                </button>
            </form>
            <div className="mt-6">
                {isLoading && <div className="text-center p-4"><Loader2 className="animate-spin h-8 w-8 text-[var(--color-primary-dark)] mx-auto"/><p className="mt-2 text-sm text-gray-600">Gemini is thinking...</p></div>}
                {response && (
                    <div className="p-4 bg-gray-50 rounded-lg border">
                        <h4 className="font-semibold mb-2">Analysis Result:</h4>
                        <pre className="text-sm whitespace-pre-wrap font-sans">{response}</pre>
                    </div>
                )}
            </div>
        </div>
    );
};

const PracticeTools: React.FC<{ questions: CommonQuestion[] }> = ({ questions }) => {
    const [activeTool, setActiveTool] = useState<Tool>('analyzer');

    const renderTool = () => {
        switch (activeTool) {
            case 'transcriber': return <AnswerTranscriber />;
            case 'tts': return <TtsReader questions={questions} />;
            case 'image': return <ConfidenceBooster />;
            case 'analyzer': return <DeepDiveAnalyzer />;
            default: return null;
        }
    };
    
    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
           <div className="flex border-b border-gray-200">
               <ToolButton active={activeTool === 'transcriber'} onClick={() => setActiveTool('transcriber')} icon={<Mic size={18}/>}>Answer Practice</ToolButton>
               <ToolButton active={activeTool === 'tts'} onClick={() => setActiveTool('tts')} icon={<Volume2 size={18}/>}>TTS Reader</ToolButton>
               <ToolButton active={activeTool === 'image'} onClick={() => setActiveTool('image')} icon={<ImageIcon size={18}/>}>Confidence Booster</ToolButton>
               <ToolButton active={activeTool === 'analyzer'} onClick={() => setActiveTool('analyzer')} icon={<BrainCircuit size={18}/>}>Deep Dive</ToolButton>
           </div>
           <div className="p-6">
               {renderTool()}
           </div>
        </div>
    );
};

export default PracticeTools;