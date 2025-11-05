import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Volume2, BrainCircuit, Image as ImageIcon, Mic, StopCircle, Loader2, AlertTriangle, Send, PenSquare, FileImage, Film, SearchCheck, Video, Upload, ExternalLink, Trash2 } from 'lucide-react';
import { generateSpeech, generateImage, getComplexResponse, analyzeImage, editImage, generateVideo, getVideosOperation, analyzeVideo, transcribeAudio, groundedSearch } from '../services/geminiService';
import type { CommonQuestion, AspectRatio } from '../types';
import { GenerateContentResponse } from '@google/genai';
import { fileToBase64, blobToBase64, decode, decodeRawAudioData } from '../utils';

type Tool = 'search' | 'deepDive' | 'imageGen' | 'imageAnalyzer' | 'imageEditor' | 'videoGen' | 'videoAnalyzer' | 'transcriber' | 'tts';

const toolConfig: { id: Tool; label: string; icon: React.ReactNode }[] = [
    { id: 'search', label: 'Grounded Search', icon: <SearchCheck size={18}/> },
    { id: 'deepDive', label: 'Deep Dive Analyzer', icon: <BrainCircuit size={18}/> },
    { id: 'imageGen', label: 'Image Generator', icon: <ImageIcon size={18}/> },
    { id: 'imageAnalyzer', label: 'Image Analyzer', icon: <FileImage size={18}/> },
    { id: 'imageEditor', label: 'Image Editor', icon: <PenSquare size={18}/> },
    { id: 'videoGen', label: 'Video Generator', icon: <Film size={18}/> },
    { id: 'videoAnalyzer', label: 'Video Analyzer', icon: <Video size={18}/> },
    { id: 'transcriber', label: 'Transcription Tool', icon: <Mic size={18}/> },
    { id: 'tts', label: 'TTS Reader', icon: <Volume2 size={18}/> },
];

const ToolButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }> = ({ active, onClick, icon, children }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ease-in-out text-left ${
      active
        ? 'bg-[var(--color-bg-hover)] text-[var(--color-accent-primary)]'
        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] hover:text-[var(--color-text-primary)]'
    }`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

interface Annotation {
    id: number;
    text: string;
    note: string;
}

const AnswerTranscriber: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [showNotePopup, setShowNotePopup] = useState<{ x: number; y: number } | null>(null);
    const [currentNote, setCurrentNote] = useState('');
    const [selectedText, setSelectedText] = useState('');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const transcriptionContainerRef = useRef<HTMLDivElement>(null);

    const handleStartRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
            mediaRecorderRef.current.onstop = async () => {
                setIsLoading(true);
                setError('');
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const base64Audio = await blobToBase64(audioBlob);
                const result = await transcribeAudio(base64Audio, audioBlob.type);
                setTranscription(result);
                audioChunksRef.current = [];
                setIsLoading(false);
                stream.getTracks().forEach(track => track.stop());
            };
            mediaRecorderRef.current.start();
            setIsRecording(true);
            setTranscription('');
            setAnnotations([]);
        } catch (err) {
            setError('Could not access microphone. Please check permissions.');
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleTextSelection = () => {
        const selection = window.getSelection();
        const text = selection?.toString().trim();
        if (text && transcriptionContainerRef.current?.contains(selection.anchorNode)) {
            const rect = selection!.getRangeAt(0).getBoundingClientRect();
            setSelectedText(text);
            setShowNotePopup({ x: rect.left, y: rect.bottom });
        } else {
            setShowNotePopup(null);
        }
    };

    const handleSaveNote = () => {
        if (currentNote.trim() && selectedText) {
            setAnnotations(prev => [...prev, { id: Date.now(), text: selectedText, note: currentNote }]);
            setCurrentNote('');
            setSelectedText('');
            setShowNotePopup(null);
            window.getSelection()?.removeAllRanges();
        }
    };
    
    const deleteAnnotation = (id: number) => {
        setAnnotations(prev => prev.filter(a => a.id !== id));
    };

    const renderTranscriptionWithAnnotations = () => {
        if (!transcription) return <p className="whitespace-pre-wrap mt-2">Your transcribed text will appear here.</p>;
        let remainingText = transcription;
        const parts = [];
        // Sort annotations by their appearance in the text
        const sortedAnnotations = [...annotations].sort((a,b) => transcription.indexOf(a.text) - transcription.indexOf(b.text));

        sortedAnnotations.forEach(anno => {
            const index = remainingText.indexOf(anno.text);
            if (index > -1) {
                parts.push(<span>{remainingText.substring(0, index)}</span>);
                parts.push(
                     <span className="relative group">
                        <mark className="bg-cyan-200 rounded px-1">{anno.text}</mark>
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 bg-gray-800 text-white text-sm rounded-lg p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            <p className="font-semibold border-b pb-1 mb-1">Note:</p>
                            <p>{anno.note}</p>
                            <button onClick={() => deleteAnnotation(anno.id)} className="absolute top-1 right-1 text-white/50 hover:text-white pointer-events-auto"><Trash2 size={14}/></button>
                        </div>
                    </span>
                );
                remainingText = remainingText.substring(index + anno.text.length);
            }
        });
        parts.push(<span>{remainingText}</span>);

        return <p className="whitespace-pre-wrap mt-2 leading-relaxed">{parts.map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>)}</p>;
    };


    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Interactive Transcription Tool</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Record an answer, then select parts of the text to add notes and feedback for self-review.</p>
            <div className="flex justify-center my-6">
                 <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={`flex items-center justify-center gap-2 w-40 py-3 rounded-full text-white font-semibold shadow-md transition ${isRecording ? 'bg-[var(--color-accent-secondary)] hover:opacity-90' : 'bg-[var(--color-accent-success)] hover:opacity-90'}`}
                >
                    {isRecording ? <><StopCircle /> Stop</> : <><Mic /> Record</>}
                </button>
            </div>
            {error && <p className="text-orange-600 text-center text-sm">{error}</p>}
            <div className="mt-4 p-4 bg-[var(--color-bg-card-secondary)] rounded-lg border border-[var(--color-border-primary)] min-h-[150px] relative">
                <h4 className="font-semibold">Transcription:</h4>
                <div onMouseUp={handleTextSelection} ref={transcriptionContainerRef}>
                    {isLoading ? <Loader2 className="animate-spin mt-4 mx-auto" /> : renderTranscriptionWithAnnotations()}
                </div>
                 {showNotePopup && (
                    <div className="absolute bg-[var(--color-bg-card)] shadow-lg rounded-lg p-2 border border-[var(--color-border-primary)] flex flex-col gap-2" style={{ top: `${showNotePopup.y + 10}px`, left: `${showNotePopup.x}px` }}>
                        <textarea value={currentNote} onChange={e => setCurrentNote(e.target.value)} placeholder="Add your note..." rows={3} className="bg-transparent border border-[var(--color-border-primary)] rounded p-1 text-sm w-56"></textarea>
                        <button onClick={handleSaveNote} className="bg-[var(--color-accent-primary)] text-sm text-[var(--color-text-cta)] px-2 py-1 rounded">Save Note</button>
                    </div>
                )}
            </div>
        </div>
    );
}

const TtsReader: React.FC<{ questions: CommonQuestion[] }> = ({ questions }) => {
    const [selectedQuestion, setSelectedQuestion] = useState(questions[0].question);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        // Cleanup audio context on unmount
        return () => {
            audioContextRef.current?.close();
        };
    }, []);

    const playSpeech = async () => {
        setIsLoading(true);
        setError('');
        
        const base64Audio = await generateSpeech(selectedQuestion);

        if (base64Audio) {
            try {
                if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
                    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                }
                const ctx = audioContextRef.current;
                const audioBuffer = await decodeRawAudioData(decode(base64Audio), ctx, 24000, 1);
                
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(ctx.destination);
                source.start();
            } catch (e) {
                console.error("Error playing audio:", e);
                setError('Could not play the generated audio.');
            }
        } else {
            setError('Could not generate audio. Please try again.');
        }
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">TTS Question Reader</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Listen to common interview questions to practice your auditory recall.</p>
            <div className="flex flex-col sm:flex-row gap-4">
                <select 
                    value={selectedQuestion} 
                    onChange={e => setSelectedQuestion(e.target.value)}
                    className="flex-grow p-2 border border-[var(--color-border-primary)] rounded-md focus:ring-[var(--color-accent-primary)] focus:border-[var(--color-accent-primary)] bg-transparent"
                >
                    {questions.map(q => <option key={q.question} value={q.question}>{q.question}</option>)}
                </select>
                <button 
                    onClick={playSpeech}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50"
                >
                    {isLoading ? <Loader2 className="animate-spin"/> : <Volume2 />}
                    {isLoading ? 'Generating...' : 'Read Aloud'}
                </button>
            </div>
            {error && <p className="text-orange-600 mt-2 text-sm">{error}</p>}
        </div>
    );
};

const ImageGeneratorTool: React.FC = () => {
    const [prompt, setPrompt] = useState('A successful software engineer acing a job interview, cinematic, professional');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isKeySelected, setIsKeySelected] = useState(false);

    useEffect(() => {
        (async () => {
            if (await (window as any).aistudio?.hasSelectedApiKey()) {
                setIsKeySelected(true);
            }
        })();
    }, []);

    const handleSelectKey = async () => {
        await (window as any).aistudio?.openSelectKey();
        setIsKeySelected(true); // Assume success to avoid race condition
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setImageUrl(null);
        try {
            const result = await generateImage(prompt, aspectRatio);
            if (result) {
                setImageUrl(result);
            } else {
                setError('Image generation returned no result.');
            }
        } catch (err: any) {
            console.error("Caught error in component:", err);
            if (err.message && err.message.includes("Requested entity was not found")) {
                setError("API Key error. Please re-select your API key.");
                setIsKeySelected(false);
            } else {
                setError('Failed to generate image. The model may be unavailable or the prompt was rejected.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (!isKeySelected) {
        return (
            <div className="text-center p-8 bg-orange-100 rounded-lg border-l-4 border-[var(--color-accent-secondary)]">
                <h3 className="text-xl font-semibold mb-4 text-orange-800">API Key Required for Imagen</h3>
                <p className="text-orange-700 mb-4">Image generation requires a specific API key. Please select your key to proceed.</p>
                <p className="text-xs text-orange-600 mb-4">For more information, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline">billing documentation</a>.</p>
                <button onClick={handleSelectKey} className="bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-6 rounded-md hover:opacity-90">
                    Select API Key
                </button>
            </div>
        );
    }

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Confidence Booster Image Generator</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Visualize your success! Create an AI-generated image to boost your confidence before the interview.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium">Prompt</label>
                    <input type="text" id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full mt-1 p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" required />
                </div>
                <div>
                     <label htmlFor="aspectRatio" className="block text-sm font-medium">Aspect Ratio</label>
                    <select id="aspectRatio" value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)} className="w-full mt-1 p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent">
                        <option value="1:1">1:1 (Square)</option>
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="9:16">9:16 (Portrait)</option>
                        <option value="4:3">4:3 (Standard)</option>
                        <option value="3:4">3:4 (Tall)</option>
                    </select>
                </div>
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Generating Image...</> : 'Generate'}
                </button>
            </form>
            {error && <p className="text-orange-600 mt-2 text-sm flex items-center gap-2"><AlertTriangle size={16}/> {error}</p>}
            <div className="mt-6 w-full aspect-square bg-[var(--color-bg-card-secondary)] rounded-lg flex items-center justify-center border border-[var(--color-border-primary)]">
                {isLoading && <Loader2 className="animate-spin h-10 w-10 text-[var(--color-accent-primary)]"/>}
                {imageUrl && <img src={imageUrl} alt="Generated confidence booster" className="rounded-lg object-contain max-h-full max-w-full" />}
                {!isLoading && !imageUrl && <p className="text-gray-500">Your image will appear here</p>}
            </div>
        </div>
    );
};

const ImageAnalyzerTool: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('What does this image show?');
    const [analysis, setAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setIsLoading(true);
        setAnalysis('');
        const base64Data = await fileToBase64(file);
        const result = await analyzeImage(base64Data, file.type, prompt);
        setAnalysis(result);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Image Analyzer</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Upload an image and ask Gemini a question about it.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-500/10 file:text-[var(--color-accent-primary)] hover:file:bg-violet-500/20" required/>
                {preview && <img src={preview} alt="preview" className="rounded-lg object-contain max-h-60 mx-auto" />}
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} className="w-full p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" placeholder="e.g., Explain the code in this screenshot..." required />
                <button type="submit" disabled={isLoading || !file} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Analyzing...</> : <><Send size={16}/> Analyze Image</>}
                </button>
            </form>
             {isLoading && <div className="text-center p-4"><Loader2 className="animate-spin h-8 w-8 text-[var(--color-accent-primary)] mx-auto"/></div>}
             {analysis && <div className="mt-6 p-4 bg-[var(--color-bg-card-secondary)] rounded-lg border border-[var(--color-border-primary)]"><pre className="text-sm whitespace-pre-wrap font-sans">{analysis}</pre></div>}
        </div>
    );
};

const ImageEditorTool: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('Add a retro filter');
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setIsLoading(true);
        setEditedImage(null);
        const base64Data = await fileToBase64(file);
        const result = await editImage(base64Data, file.type, prompt);
        setEditedImage(result);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">AI Image Editor</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Upload an image and tell Gemini how to edit it.</p>
             <form onSubmit={handleSubmit} className="space-y-4">
                 <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-500/10 file:text-[var(--color-accent-primary)] hover:file:bg-violet-500/20" required/>
                <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" placeholder="e.g., Remove the person in the background" required />
                <button type="submit" disabled={isLoading || !file} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Editing...</> : <><Send size={16}/> Edit Image</>}
                </button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="border border-[var(--color-border-primary)] rounded-lg p-2"><h4 className="text-center text-sm font-semibold mb-2">Original</h4>{preview && <img src={preview} alt="original" className="rounded-lg object-contain w-full" />}</div>
                <div className="border border-[var(--color-border-primary)] rounded-lg p-2"><h4 className="text-center text-sm font-semibold mb-2">Edited</h4>{isLoading ? <Loader2 className="animate-spin h-10 w-10 text-[var(--color-accent-primary)] mx-auto mt-10"/> : editedImage ? <img src={editedImage} alt="edited" className="rounded-lg object-contain w-full" /> : <div className="flex items-center justify-center h-full text-gray-400">Result will appear here</div>}</div>
            </div>
        </div>
    );
};

const VideoGeneratorTool: React.FC = () => {
    const [isKeySelected, setIsKeySelected] = useState(false);
    const [mode, setMode] = useState<'text' | 'image'>('text');
    const [prompt, setPrompt] = useState('A neon hologram of a cat driving at top speed');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        (async () => {
            if (await (window as any).aistudio?.hasSelectedApiKey()) {
                setIsKeySelected(true);
            }
        })();
    }, []);

    const handleSelectKey = async () => {
        await (window as any).aistudio?.openSelectKey();
        setIsKeySelected(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setStatus('Initializing video generation...');
        setError('');
        setVideoUrl(null);
        
        let imagePayload;
        if (mode === 'image' && file) {
            imagePayload = {
                imageData: await fileToBase64(file),
                mimeType: file.type,
            };
        }

        try {
            let operation = await generateVideo(prompt, aspectRatio, imagePayload);
            setStatus('Video generation in progress... This may take several minutes.');
            
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await getVideosOperation(operation);
            }
            
            setStatus('Finalizing video...');
            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                 const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                 const blob = await response.blob();
                 setVideoUrl(URL.createObjectURL(blob));
            } else {
                 throw new Error('Video generation completed but no video URI was returned.');
            }
        } catch (err: any) {
            console.error(err);
            if (err.message.includes("Requested entity was not found")) {
                setError("API Key error. Please re-select your API key.");
                setIsKeySelected(false);
            } else {
                setError('An error occurred during video generation.');
            }
        } finally {
            setIsLoading(false);
            setStatus('');
        }
    };

    if (!isKeySelected) {
        return (
            <div className="text-center p-8 bg-orange-100 rounded-lg border-l-4 border-[var(--color-accent-secondary)]">
                <h3 className="text-xl font-semibold mb-4 text-orange-800">API Key Required for VEO</h3>
                <p className="text-orange-700 mb-4">Video generation requires a specific API key. Please select your key to proceed.</p>
                <p className="text-xs text-orange-600 mb-4">For more information, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline">billing documentation</a>.</p>
                <button onClick={handleSelectKey} className="bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-6 rounded-md hover:opacity-90">
                    Select API Key
                </button>
            </div>
        );
    }

    return (
         <div>
            <h3 className="text-xl font-semibold mb-4">VEO Video Generator</h3>
            <div className="flex gap-2 mb-4 border border-[var(--color-border-primary)] rounded-lg p-1">
                <button onClick={() => setMode('text')} className={`flex-1 py-2 rounded-md text-sm font-semibold ${mode === 'text' ? 'bg-[var(--color-accent-primary)] text-[var(--color-text-cta)]' : ''}`}>Text-to-Video</button>
                <button onClick={() => setMode('image')} className={`flex-1 py-2 rounded-md text-sm font-semibold ${mode === 'image' ? 'bg-[var(--color-accent-primary)] text-[var(--color-text-cta)]' : ''}`}>Image-to-Video</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'image' && (
                    <div>
                        <label className="block text-sm font-medium">Starting Image</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="w-full mt-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-500/10 file:text-[var(--color-accent-primary)] hover:file:bg-violet-500/20" required/>
                        {preview && <img src={preview} alt="preview" className="rounded-lg object-contain max-h-40 mx-auto mt-2" />}
                    </div>
                )}
                 <div>
                    <label className="block text-sm font-medium">Prompt</label>
                    <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full mt-1 p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" required />
                </div>
                 <div>
                     <label className="block text-sm font-medium">Aspect Ratio</label>
                    <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value as '16:9'|'9:16')} className="w-full mt-1 p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent">
                        <option value="16:9">16:9 (Landscape)</option>
                        <option value="9:16">9:16 (Portrait)</option>
                    </select>
                </div>
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Generating Video...</> : <><Film size={16}/> Generate</>}
                </button>
            </form>
             {error && <p className="text-orange-600 mt-2 text-sm text-center">{error}</p>}
            <div className="mt-6 w-full aspect-video bg-[var(--color-bg-card-secondary)] rounded-lg flex items-center justify-center border border-[var(--color-border-primary)]">
                {isLoading && <div className="text-center"><Loader2 className="animate-spin h-10 w-10 text-[var(--color-accent-primary)]"/><p className="text-sm mt-2">{status}</p></div>}
                {videoUrl && <video src={videoUrl} controls autoPlay loop className="rounded-lg max-h-full max-w-full" />}
                {!isLoading && !videoUrl && <p className="text-gray-500">Your video will appear here</p>}
            </div>
        </div>
    );
};


const VideoAnalyzerTool: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('Summarize this video in 3 bullet points.');
    const [analysis, setAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setIsLoading(true);
        setAnalysis('');
        const base64Data = await fileToBase64(file);
        const result = await analyzeVideo(base64Data, file.type, prompt);
        setAnalysis(result);
        setIsLoading(false);
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Video Analyzer</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Upload a short video and ask Gemini Pro to analyze it.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="file" accept="video/*" onChange={handleFileChange} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-500/10 file:text-[var(--color-accent-primary)] hover:file:bg-violet-500/20" required/>
                {preview && <video src={preview} controls className="rounded-lg object-contain max-h-60 mx-auto" />}
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} className="w-full p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" placeholder="e.g., What is the main topic of this video?" required />
                <button type="submit" disabled={isLoading || !file} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Analyzing...</> : <><Send size={16}/> Analyze Video</>}
                </button>
            </form>
             {isLoading && <div className="text-center p-4"><Loader2 className="animate-spin h-8 w-8 text-[var(--color-accent-primary)] mx-auto"/></div>}
             {analysis && <div className="mt-6 p-4 bg-[var(--color-bg-card-secondary)] rounded-lg border border-[var(--color-border-primary)]"><pre className="text-sm whitespace-pre-wrap font-sans">{analysis}</pre></div>}
        </div>
    );
};

const GroundedSearchTool: React.FC = () => {
    const [prompt, setPrompt] = useState('Who won the latest F1 race and where was it held?');
    const [useMaps, setUseMaps] = useState(false);
    const [response, setResponse] = useState<GenerateContentResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setResponse(null);
        
        let location;
        if (useMaps) {
            try {
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject);
                });
                location = { latitude: position.coords.latitude, longitude: position.coords.longitude };
            } catch (err) {
                 setError('Could not get location. Please enable location services.');
                 setIsLoading(false);
                 return;
            }
        }

        try {
            const result = await groundedSearch(prompt, useMaps, location);
            setResponse(result);
        } catch (err) {
            setError('An error occurred during the search.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const sources = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Grounded Search</h3>
            <p className="text-[var(--color-text-secondary)] mb-4">Get up-to-date answers from Gemini, grounded in Google Search and Google Maps.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} className="w-full p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent" placeholder="Ask a question..." required />
                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={useMaps} onChange={e => setUseMaps(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-[var(--color-accent-primary)] focus:ring-[var(--color-accent-primary)]" /> Use Google Maps (requires location)</label>
                </div>
                 <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Searching...</> : <><SearchCheck size={16}/> Search</>}
                </button>
            </form>
            {error && <p className="text-orange-600 mt-2 text-sm">{error}</p>}
             {isLoading && <div className="text-center p-4"><Loader2 className="animate-spin h-8 w-8 text-[var(--color-accent-primary)] mx-auto"/></div>}
             {response && <div className="mt-6 p-4 bg-[var(--color-bg-card-secondary)] rounded-lg border border-[var(--color-border-primary)]">
                <h4 className="font-semibold mb-2">Result:</h4>
                <p className="text-sm whitespace-pre-wrap font-sans">{response.text}</p>
                 {sources && sources.length > 0 && (
                     <div className="mt-4 border-t border-[var(--color-border-primary)] pt-3">
                         <h5 className="font-semibold text-xs text-[var(--color-text-secondary)]">SOURCES:</h5>
                         <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                             {sources.map((s, i) => (
                                <li key={i}>
                                    <a href={s.web?.uri || s.maps?.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                                    {s.web?.title || s.maps?.title} <ExternalLink size={12}/>
                                    </a>
                                </li>
                            ))}
                         </ul>
                     </div>
                 )}
            </div>}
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
            <p className="text-[var(--color-text-secondary)] mb-4">For your most complex questions. Ask for resume analysis, 90-day plan creation, or in-depth company research summaries. Powered by Gemini 2.5 Pro.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <textarea 
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    rows={8}
                    className="w-full p-2 border border-[var(--color-border-primary)] rounded-md bg-transparent"
                    placeholder="Enter your complex query here..."
                />
                <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50">
                    {isLoading ? <><Loader2 className="animate-spin" /> Analyzing...</> : <><Send size={16}/> Analyze</>}
                </button>
            </form>
            <div className="mt-6">
                {isLoading && <div className="text-center p-4"><Loader2 className="animate-spin h-8 w-8 text-[var(--color-accent-primary)] mx-auto"/><p className="mt-2 text-sm">Gemini is thinking...</p></div>}
                {response && (
                    <div className="p-4 bg-[var(--color-bg-card-secondary)] rounded-lg border border-[var(--color-border-primary)]">
                        <h4 className="font-semibold mb-2">Analysis Result:</h4>
                        <pre className="text-sm whitespace-pre-wrap font-sans">{response}</pre>
                    </div>
                )}
            </div>
        </div>
    );
};

const AITools: React.FC<{ questions: CommonQuestion[] }> = ({ questions }) => {
    const [activeTool, setActiveTool] = useState<Tool>('search');

    const renderTool = () => {
        switch (activeTool) {
            case 'transcriber': return <AnswerTranscriber />;
            case 'tts': return <TtsReader questions={questions} />;
            case 'imageGen': return <ImageGeneratorTool />;
            case 'imageAnalyzer': return <ImageAnalyzerTool />;
            case 'imageEditor': return <ImageEditorTool />;
            case 'videoGen': return <VideoGeneratorTool />;
            case 'videoAnalyzer': return <VideoAnalyzerTool />;
            case 'search': return <GroundedSearchTool />;
            case 'deepDive': return <DeepDiveAnalyzer />;
            default: return null;
        }
    };
    
    return (
        <div className="content-card flex flex-col md:flex-row">
           <div className="w-full md:w-1/4 md:min-w-[200px] p-4 border-b md:border-b-0 md:border-r border-[var(--color-border-primary)]">
                <h3 className="font-bold text-lg mb-4 px-2">Toolkit</h3>
                <div className="space-y-1">
                    {toolConfig.map(tool => (
                        <ToolButton 
                            key={tool.id}
                            active={activeTool === tool.id} 
                            onClick={() => setActiveTool(tool.id)} 
                            icon={tool.icon}
                        >
                            {tool.label}
                        </ToolButton>
                    ))}
                </div>
           </div>
           <div className="flex-1 p-4 sm:p-6">
               {renderTool()}
           </div>
        </div>
    );
};

export default AITools;