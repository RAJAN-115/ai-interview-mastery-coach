import React, { useState, useRef, useCallback, useEffect } from 'react';
import { connectToLiveSession, analyzeInterviewTranscript, analyzeBodyLanguageFrames } from '../services/geminiService';
// Fix: Removed LiveSession from import as it's no longer exported.
import type { LiveServerMessage, Blob } from '@google/genai';
import { Modality } from '@google/genai';
import { Mic, MicOff, AlertTriangle, Loader2, Video, VideoOff, ArrowLeft, Trash2, Lightbulb, ThumbsUp, ThumbsDown, Timer, User, Bot, Sparkles, TrendingUp, CheckCircle, Star } from 'lucide-react';
import { blobToBase64, encode, decode, decodeRawAudioData } from '../utils';
import type { InterviewSession, PerformanceReview } from '../types';


// --- Helper Components ---

const ScoreGauge: React.FC<{ score: number; label: string }> = ({ score, label }) => {
    const percentage = score * 10;
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    const colorClass = percentage >= 70 ? 'text-[var(--color-accent-success)]' : percentage >= 40 ? 'text-yellow-500' : 'text-red-500';

    return (
        <div className="flex flex-col items-center text-center">
            <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
                <circle className="text-[var(--color-bg-hover)]" stroke="currentColor" strokeWidth="8" fill="transparent" r={radius} cx="40" cy="40" />
                <circle className={colorClass} stroke="currentColor" strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" fill="transparent" r={radius} cx="40" cy="40" style={{ transition: 'stroke-dashoffset 0.8s ease-out' }} />
                <text x="50%" y="50%" textAnchor="middle" dy=".3em" className="fill-current text-[var(--color-text-primary)] text-lg font-bold rotate-90 origin-center">{score}/10</text>
            </svg>
            <span className="text-xs font-semibold mt-2">{label}</span>
        </div>
    );
};


// --- Main Component ---

const MockInterview: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [analyzeBodyLanguage, setAnalyzeBodyLanguage] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcript, setTranscript] = useState<{ speaker: 'user' | 'model', text: string }[]>([]);
    const [currentInterim, setCurrentInterim] = useState({ user: '', model: '' });
    const [savedTranscripts, setSavedTranscripts] = useState<InterviewSession[]>([]);
    const [selectedTranscript, setSelectedTranscript] = useState<InterviewSession | null>(null);
    const [feedbackRatings, setFeedbackRatings] = useState<Record<string, 'up' | 'down'>>({});
    const [duration, setDuration] = useState(30); // in minutes
    const [timeRemaining, setTimeRemaining] = useState(duration * 60); // in seconds
    const timerIntervalRef = useRef<number | null>(null);


    // Fix: Changed LiveSession to any as it's no longer an exported type.
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const frameIntervalRef = useRef<number | null>(null);
    const bodyLanguageFramesRef = useRef<string[]>([]);

    useEffect(() => {
        try {
            const storedTranscripts = localStorage.getItem('interviewTranscripts');
            if (storedTranscripts) {
                setSavedTranscripts(JSON.parse(storedTranscripts));
            }
        } catch (e) {
            console.error("Failed to load transcripts from localStorage", e);
        }
    }, []);

    const cleanup = useCallback(() => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = null;
        }
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (outputAudioContextRef.current) {
            sourcesRef.current.forEach(source => source.stop());
            sourcesRef.current.clear();
            outputAudioContextRef.current.close();
            outputAudioContextRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => {
        return () => cleanup();
    }, [cleanup]);

    useEffect(() => {
        if (isRecording && timeRemaining <= 0) {
             console.log("Time is up! Stopping interview.");
             stopInterview();
             setError("Time's up! The interview has automatically ended.");
        }
    }, [timeRemaining, isRecording]);


    const startInterview = async () => {
        if (isRecording) return;

        setIsConnecting(true);
        setError(null);
        setTranscript([]);
        setSelectedTranscript(null);
        setCurrentInterim({ user: '', model: '' });
        setTimeRemaining(duration * 60);

        try {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            nextStartTimeRef.current = 0;

            mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: isCameraOn });
            
            if (isCameraOn && videoRef.current) {
                videoRef.current.srcObject = mediaStreamRef.current;
            }

            sessionPromiseRef.current = connectToLiveSession({
                onopen: () => {
                    const source = audioContextRef.current!.createMediaStreamSource(mediaStreamRef.current!);
                    scriptProcessorRef.current = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
                    scriptProcessorRef.current.onaudioprocess = (event) => {
                        const inputData = event.inputBuffer.getChannelData(0);
                        const l = inputData.length;
                        const int16 = new Int16Array(l);
                        for (let i = 0; i < l; i++) {
                            int16[i] = inputData[i] * 32768;
                        }
                        const pcmBlob: Blob = {
                            data: encode(new Uint8Array(int16.buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        if (sessionPromiseRef.current) {
                           sessionPromiseRef.current.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                        }
                    };
                    source.connect(scriptProcessorRef.current);
                    scriptProcessorRef.current.connect(audioContextRef.current!.destination);
                    
                    if (isCameraOn) {
                        const FRAME_RATE = 2; // frames per second
                        let frameCounter = 0;
                        bodyLanguageFramesRef.current = []; // Reset frames
                        frameIntervalRef.current = window.setInterval(() => {
                            const videoEl = videoRef.current;
                            const canvasEl = canvasRef.current;
                            if (videoEl && canvasEl && sessionPromiseRef.current) {
                                const ctx = canvasEl.getContext('2d');
                                if (!ctx) return;
                                canvasEl.width = videoEl.videoWidth;
                                canvasEl.height = videoEl.videoHeight;
                                ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight);
                                canvasEl.toBlob(async (blob) => {
                                    if (blob) {
                                        const base64Data = await blobToBase64(blob);
                                        // Send to live session for context (model might not use it, but good practice)
                                        sessionPromiseRef.current?.then((session) => {
                                            session.sendRealtimeInput({
                                                media: { data: base64Data, mimeType: 'image/jpeg' }
                                            });
                                        });

                                        // Capture frames for post-interview analysis
                                        frameCounter++;
                                        // Capture 1 frame every 10 frames (i.e., every 5 seconds)
                                        if (analyzeBodyLanguage && frameCounter % 10 === 0 && bodyLanguageFramesRef.current.length < 24) {
                                            bodyLanguageFramesRef.current.push(base64Data);
                                        }
                                    }
                                }, 'image/jpeg', 0.7);
                            }
                        }, 1000 / FRAME_RATE);
                    }

                    setIsConnecting(false);
                    setIsRecording(true);

                    // Start timer
                    timerIntervalRef.current = window.setInterval(() => {
                        setTimeRemaining(prev => prev - 1);
                    }, 1000);
                },
                onmessage: async (message: LiveServerMessage) => {
                    // Refactored onmessage to handle all state updates in a single call
                    // This prevents race conditions and ensures interim text is displayed correctly.
                    const { inputTranscription, outputTranscription, turnComplete, modelTurn } = message.serverContent || {};
                    
                    let newTranscriptTurns: { speaker: 'user' | 'model', text: string }[] = [];
                    
                    setTranscript(prevTranscript => {
                        setCurrentInterim(prevInterim => {
                            let currentUser = prevInterim.user;
                            let currentModel = prevInterim.model;
                            
                            if (inputTranscription) {
                                currentUser += inputTranscription.text;
                            }
                            if (outputTranscription) {
                                currentModel += outputTranscription.text;
                            }

                            if (turnComplete) {
                                const userTurnText = currentUser.trim();
                                const modelTurnText = currentModel.trim();
                                if (userTurnText) newTranscriptTurns.push({ speaker: 'user', text: userTurnText });
                                if (modelTurnText) newTranscriptTurns.push({ speaker: 'model', text: modelTurnText });
                                
                                return { user: '', model: '' };
                            } else {
                                return { user: currentUser, model: currentModel };
                            }
                        });
                        return [...prevTranscript, ...newTranscriptTurns];
                    });
                    
                    const audioData = modelTurn?.parts[0]?.inlineData?.data;
                    if (audioData && outputAudioContextRef.current) {
                        const ctx = outputAudioContextRef.current;
                        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                        const audioBuffer = await decodeRawAudioData(decode(audioData), ctx, 24000, 1);
                        const source = ctx.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(ctx.destination);
                        source.addEventListener('ended', () => sourcesRef.current.delete(source));
                        source.start(nextStartTimeRef.current);
                        nextStartTimeRef.current += audioBuffer.duration;
                        sourcesRef.current.add(source);
                    }
                },
                onerror: (e) => {
                    console.error("Live session error:", e);
                    setError("An error occurred with the connection.");
                    stopInterview();
                },
                onclose: () => {
                    console.log("Live session closed.");
                }
            }, {
                responseModalities: [Modality.AUDIO],
                outputAudioTranscription: {},
                inputAudioTranscription: {},
                systemInstruction: 'You are an AI interviewer and coach. Your primary role is to conduct a professional interview for a software engineering position. After each of the user\'s answers, you MUST provide brief, actionable feedback on their spoken response, analyzing for clarity, confidence, and structure. Enclose this feedback in <feedback> tags, like this: <feedback>This was a clear and confident answer.</feedback>. After providing feedback, seamlessly ask the next interview question. Start by introducing yourself and asking the first question.',
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
                }
            });
        } catch (err) {
            console.error(err);
            setError("Failed to start the interview. Please check microphone/camera permissions.");
            setIsConnecting(false);
        }
    };

    const stopInterview = async () => {
        setIsRecording(false);
        setIsConnecting(false);
        const finalTranscript = [...transcript]; // Capture transcript before state clear
        cleanup();

        if (finalTranscript.length > 0) {
            setIsAnalyzing(true);
            const transcriptText = finalTranscript.map(t => `${t.speaker.toUpperCase()}: ${t.text}`).join('\n');
            
            const analysisPromises: Promise<string>[] = [analyzeInterviewTranscript(transcriptText)];
            const analyzeBody = analyzeBodyLanguage && bodyLanguageFramesRef.current.length > 0;

            if (analyzeBody) {
                analysisPromises.push(analyzeBodyLanguageFrames(bodyLanguageFramesRef.current));
            }

            const [reviewJson, bodyLanguageJson] = await Promise.all(analysisPromises);
            
            let review: PerformanceReview | undefined = undefined;
            try {
                review = JSON.parse(reviewJson);
                if (analyzeBody && bodyLanguageJson) {
                    review.bodyLanguageAnalysis = JSON.parse(bodyLanguageJson);
                }
            } catch (e) {
                console.error("Failed to parse analysis JSON", e);
                setError("Could not generate performance review analysis.");
            }
            
            const newSession: InterviewSession = {
                id: Date.now().toString(),
                date: new Date().toLocaleString(),
                transcript: finalTranscript,
                review,
            };

            const updatedTranscripts = [newSession, ...savedTranscripts];
            setSavedTranscripts(updatedTranscripts);
            localStorage.setItem('interviewTranscripts', JSON.stringify(updatedTranscripts));
            setSelectedTranscript(newSession); // Immediately show the new review
            setIsAnalyzing(false);
        }
        
        setTranscript([]);
    };
    
    const deleteTranscript = (id: string) => {
        const updatedTranscripts = savedTranscripts.filter(t => t.id !== id);
        setSavedTranscripts(updatedTranscripts);
        localStorage.setItem('interviewTranscripts', JSON.stringify(updatedTranscripts));
        if (selectedTranscript?.id === id) {
            setSelectedTranscript(null);
        }
    };
    
    const handleFeedback = (transcriptId: string, entryIndex: number, feedbackText: string, rating: 'up' | 'down') => {
        const feedbackKey = `${transcriptId}-${entryIndex}`;
        setFeedbackRatings(prev => ({ ...prev, [feedbackKey]: rating }));
        // In a real app, this data would be sent to a logging service.
        console.log({ event: 'FeedbackRated', rating, transcriptId, entryIndex, feedbackText });
    };
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const renderTranscriptEntry = (entry: { speaker: 'user' | 'model', text: string }, index: number, transcriptId?: string) => {
        if (entry.speaker === 'user') {
            return (
                <div key={index} className="flex items-end gap-2 justify-end">
                    <div className="max-w-[85%] p-3 rounded-xl rounded-br-none text-sm bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] shadow-sm">
                        <p>{entry.text}</p>
                    </div>
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-bg-hover)] flex items-center justify-center border border-[var(--color-border-primary)]"><User size={16} /></div>
                </div>
            );
        }

        const modelText = entry.text;
        const feedbackRegex = /<feedback>(.*?)<\/feedback>/s;
        const match = modelText.match(feedbackRegex);
        
        const feedbackText = match ? match[1].trim() : null;
        const interviewText = (match ? modelText.replace(feedbackRegex, '').trim() : modelText).replace(/^\n/, '');
        
        const feedbackKey = `${transcriptId}-${index}`;
        const currentRating = feedbackRatings[feedbackKey];

        return (
            <div key={index} className="flex items-end gap-2 justify-start">
                 <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-bg-hover)] flex items-center justify-center border border-[var(--color-border-primary)]"><Bot size={16} /></div>
                <div className="max-w-[85%] w-full flex flex-col gap-2">
                    {feedbackText && (
                        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] p-3 rounded-lg text-sm shadow-sm">
                            <div className="flex items-start gap-2.5">
                                <Lightbulb size={18} className="text-[var(--color-accent-primary)] flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold">AI Coach Feedback</p>
                                    <p className="text-[var(--color-text-secondary)]">{feedbackText}</p>
                                </div>
                            </div>
                            {transcriptId && (
                                <div className="mt-2 pt-2 border-t border-[var(--color-border-primary)] flex items-center justify-end gap-2">
                                    <span className="text-xs text-[var(--color-text-secondary)] mr-auto">Was this helpful?</span>
                                    <button
                                        onClick={() => handleFeedback(transcriptId, index, feedbackText, 'up')}
                                        disabled={!!currentRating}
                                        className={`p-1 rounded-full transition-colors ${
                                            currentRating === 'up' ? 'bg-green-500 text-white' : 'hover:bg-[var(--color-bg-hover)] disabled:text-[var(--color-text-secondary)]'
                                        }`}
                                        aria-label="Helpful"
                                    >
                                        <ThumbsUp size={14} />
                                    </button>
                                    <button
                                        onClick={() => handleFeedback(transcriptId, index, feedbackText, 'down')}
                                        disabled={!!currentRating}
                                        className={`p-1 rounded-full transition-colors ${
                                            currentRating === 'down' ? 'bg-red-500 text-white' : 'hover:bg-[var(--color-bg-hover)] disabled:text-[var(--color-text-secondary)]'
                                        }`}
                                        aria-label="Not helpful"
                                    >
                                        <ThumbsDown size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    {interviewText && (
                        <div className="bg-[var(--color-bg-hover)] p-3 rounded-xl rounded-bl-none text-sm shadow-sm">
                           <p>{interviewText}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderPerformanceReview = (review: PerformanceReview) => (
        <div className="space-y-6">
            <div>
                <button onClick={() => setSelectedTranscript(null)} className="flex items-center gap-2 mb-4 text-sm font-semibold hover:opacity-80">
                    <ArrowLeft size={16} /> Back to list
                </button>
                <h3 className="text-xl font-bold flex items-center gap-2"><Sparkles size={20} className="text-[var(--color-accent-secondary)]"/> AI Performance Review</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">Analysis from your interview on {selectedTranscript?.date}</p>
            </div>
            <div className="content-card grid grid-cols-1 sm:grid-cols-3 gap-4 p-4">
                <ScoreGauge score={review.clarityScore} label="Clarity" />
                <ScoreGauge score={review.confidenceScore} label="Confidence" />
                <ScoreGauge score={review.relevanceScore} label="Relevance" />
            </div>
             {review.bodyLanguageAnalysis && (
                <div className="content-card p-4">
                    <h4 className="font-bold mb-4 flex items-center gap-2"><User size={16} className="text-[var(--color-accent-primary)]"/>Body Language Analysis</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                        <div className="sm:col-span-1 flex justify-center">
                            <ScoreGauge score={review.bodyLanguageAnalysis.overallScore} label="Non-Verbal Score" />
                        </div>
                        <div className="sm:col-span-3 space-y-3 text-sm">
                            <div>
                                <p className="font-semibold">Posture:</p>
                                <p className="text-[var(--color-text-secondary)]">{review.bodyLanguageAnalysis.postureFeedback}</p>
                            </div>
                             <div>
                                <p className="font-semibold">Eye Contact:</p>
                                <p className="text-[var(--color-text-secondary)]">{review.bodyLanguageAnalysis.eyeContactFeedback}</p>
                            </div>
                             <div>
                                <p className="font-semibold">Gestures:</p>
                                <p className="text-[var(--color-text-secondary)]">{review.bodyLanguageAnalysis.gesturesFeedback}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div className="content-card p-4">
                <h4 className="font-bold mb-2">Overall Feedback</h4>
                <p className="text-sm text-[var(--color-text-secondary)]">{review.overallFeedback}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                 <div className="content-card p-4">
                    <h4 className="font-bold mb-2 flex items-center gap-2"><CheckCircle size={16} className="text-[var(--color-accent-success)]"/>Strengths</h4>
                    <ul className="text-sm space-y-2">
                        {review.strengths.map((s, i) => <li key={i} className="flex items-start gap-2"><CheckCircle size={14} className="text-[var(--color-accent-success)] mt-0.5 flex-shrink-0"/>{s}</li>)}
                    </ul>
                 </div>
                 <div className="content-card p-4">
                    <h4 className="font-bold mb-2 flex items-center gap-2"><TrendingUp size={16} className="text-[var(--color-accent-secondary)]"/>Areas for Improvement</h4>
                     <ul className="text-sm space-y-2">
                        {review.areasForImprovement.map((a, i) => <li key={i} className="flex items-start gap-2"><TrendingUp size={14} className="text-[var(--color-accent-secondary)] mt-0.5 flex-shrink-0"/>{a}</li>)}
                    </ul>
                 </div>
            </div>
            <div className="content-card p-4">
                 <h4 className="font-bold mb-2 flex items-center gap-2"><Star size={16} className="text-yellow-400"/>STAR Method Example</h4>
                 {review.starMethodExamples.map((ex, i) => (
                    <div key={i} className="space-y-3">
                        <div className="bg-orange-500/10 p-3 rounded-lg border border-orange-500/20">
                            <p className="font-semibold text-xs uppercase text-orange-400">Your Answer</p>
                            <p className="text-sm italic">"{ex.originalAnswer}"</p>
                        </div>
                        <div className="bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                            <p className="font-semibold text-xs uppercase text-green-400">Improved STAR Answer</p>
                            <p className="text-sm">{ex.improvedAnswer}</p>
                        </div>
                    </div>
                 ))}
            </div>
        </div>
    );

    const renderRightPanel = () => {
        if (isAnalyzing) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <Loader2 size={48} className="animate-spin text-[var(--color-accent-primary)] mb-4"/>
                    <h3 className="text-lg font-bold">Analyzing Your Performance...</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">Gemini is reviewing your transcript to provide detailed feedback.</p>
                </div>
            );
        }
        
        if (isRecording || isConnecting) {
             return (
                <div className="space-y-4">
                    {transcript.map((entry, index) => renderTranscriptEntry(entry, index))}
                     {currentInterim.user && <div className="flex justify-end opacity-60"><div className="max-w-[85%] p-3 rounded-xl bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] italic text-sm"><p>{currentInterim.user}</p></div></div>}
                     {currentInterim.model && <div className="flex justify-start opacity-60"><div className="max-w-[85%] p-3 rounded-xl bg-[var(--color-bg-hover)] italic text-sm"><p>{currentInterim.model}</p></div></div>}
                </div>
            );
        }

        if (selectedTranscript) {
            if (selectedTranscript.review) {
                return renderPerformanceReview(selectedTranscript.review);
            }
            return (
                <div>
                    <button onClick={() => setSelectedTranscript(null)} className="flex items-center gap-2 mb-4 text-sm font-semibold hover:opacity-80">
                        <ArrowLeft size={16} /> Back to list
                    </button>
                    <h3 className="font-bold mb-2">Interview from {selectedTranscript.date}</h3>
                    <div className="space-y-4">
                        {selectedTranscript.transcript.map((entry, index) => renderTranscriptEntry(entry, index, selectedTranscript.id))}
                    </div>
                </div>
            )
        }

        return (
            <div>
                <h3 className="text-lg font-bold mb-4">Past Interviews</h3>
                {savedTranscripts.length > 0 ? (
                    <ul className="space-y-2">
                        {savedTranscripts.map(session => (
                            <li key={session.id} className="flex items-center justify-between p-3 bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)] hover:shadow-md transition-shadow">
                                <button onClick={() => setSelectedTranscript(session)} className="text-left flex-grow">
                                    <p className="font-semibold text-sm">Interview on {session.date} {session.review && <Sparkles size={12} className="inline ml-1 text-yellow-400"/>}</p>
                                    <p className="text-xs text-[var(--color-text-secondary)]">{session.transcript.length} turns {session.review ? '| Review available' : ''}</p>
                                </button>
                                <button onClick={() => deleteTranscript(session.id)} className="text-[var(--color-text-secondary)] hover:text-red-500 p-2 rounded-full transition-colors" title="Delete transcript">
                                    <Trash2 size={16} />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-[var(--color-text-secondary)] pt-10">
                        <Bot size={48} className="mb-4"/>
                        <p>Your past interview transcripts will appear here after you complete a session.</p>
                    </div>
                )}
            </div>
        )
    };

    return (
        <div className="content-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                <h2 className="text-2xl font-bold">Live Mock Interview</h2>
                <div className="flex items-center gap-4">
                     {isRecording && (
                        <div className="flex items-center gap-2 text-[var(--color-accent-secondary)]">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent-secondary)] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-accent-secondary)]"></span>
                            </span>
                            <span className="font-semibold text-sm">Recording...</span>
                        </div>
                    )}
                    {isRecording && (
                        <div className="font-mono text-lg bg-[var(--color-bg-card-secondary)] px-3 py-1 rounded-md">
                            {formatTime(timeRemaining)}
                        </div>
                    )}
                </div>
            </div>
            <p className="text-[var(--color-text-secondary)] mb-6">Practice with an AI interviewer, then get a detailed performance review after your session.</p>
            
            <div className="grid lg:grid-cols-2 gap-6">
                <div>
                    <div className="aspect-video bg-black rounded-lg mb-4 flex items-center justify-center text-white relative overflow-hidden border border-[var(--color-border-primary)]">
                        <video ref={videoRef} autoPlay muted className={`w-full h-full object-cover rounded-lg transform -scale-x-100 transition-opacity duration-500 ${isCameraOn && isRecording ? 'opacity-100' : 'opacity-0'}`}></video>
                        {!isRecording &&
                            <div className="absolute flex flex-col items-center text-[var(--color-text-secondary)]">
                                {isCameraOn ? <Video size={48}/> : <VideoOff size={48}/>}
                                <span className="mt-2 text-sm">{isCameraOn ? "Camera is on standby" : "Camera is off"}</span>
                            </div>
                        }
                        <canvas ref={canvasRef} className="hidden"></canvas>
                    </div>
                    <div className="flex flex-col items-center gap-4">
                         {!isRecording && !isConnecting && !isAnalyzing && (
                            <div className="flex flex-col sm:flex-row items-center gap-4">
                                <label className="inline-flex items-center cursor-pointer">
                                  <span className="mr-3 text-sm font-medium">Enable Camera</span>
                                  <input type="checkbox" checked={isCameraOn} onChange={(e) => {
                                      const isChecked = e.target.checked;
                                      setIsCameraOn(isChecked);
                                      if (!isChecked) {
                                          setAnalyzeBodyLanguage(false); // Also disable analysis if camera is off
                                      }
                                  }} className="sr-only peer" />
                                  <div className="relative w-11 h-6 bg-[var(--color-bg-hover)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent-success)]"></div>
                                </label>
                                <label className={`inline-flex items-center cursor-pointer transition-opacity ${!isCameraOn ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                  <span className="mr-3 text-sm font-medium">Analyze Body Language</span>
                                  <input type="checkbox" checked={analyzeBodyLanguage} onChange={() => setAnalyzeBodyLanguage(!analyzeBodyLanguage)} disabled={!isCameraOn} className="sr-only peer" />
                                  <div className="relative w-11 h-6 bg-[var(--color-bg-hover)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent-primary)]"></div>
                                </label>
                                 <div className="flex items-center gap-2">
                                    <Timer size={18} />
                                    <input
                                        type="number"
                                        value={duration}
                                        onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="w-16 p-1 text-center border border-[var(--color-border-primary)] rounded-md bg-transparent"
                                        aria-label="Interview duration in minutes"
                                    />
                                    <span className="text-sm">minutes</span>
                                </div>
                            </div>
                        )}
                        <button
                            onClick={isRecording ? stopInterview : startInterview}
                            disabled={isConnecting || isAnalyzing}
                            className={`flex items-center justify-center gap-3 w-48 h-16 rounded-full font-bold text-lg shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                                isRecording ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] hover:opacity-90'
                            }`}
                        >
                            {isConnecting ? (
                                <Loader2 className="animate-spin" />
                            ) : isRecording ? (
                                <><MicOff /> Stop</>
                            ) : (
                                <><Mic /> Start</>
                            )}
                        </button>
                    </div>
                </div>
                <div>
                    {error && (
                        <div className="bg-orange-500/10 border-l-4 border-orange-500 text-orange-400 p-4 mb-4 rounded-r-lg" role="alert">
                            <p className="font-bold flex items-center gap-2"><AlertTriangle />Error</p>
                            <p>{error}</p>
                        </div>
                    )}
                    <div className="bg-[var(--color-bg-card-secondary)] p-4 rounded-lg min-h-[300px] h-full max-h-[500px] lg:max-h-[calc((100vh - 350px))] overflow-y-auto border border-[var(--color-border-primary)]">
                        {renderRightPanel()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MockInterview;