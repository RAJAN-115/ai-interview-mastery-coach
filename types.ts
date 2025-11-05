import { Modality } from '@google/genai';

export interface CorePrinciple {
  title: string;
  what: string;
  why: string;
}

export interface InterviewTimelineItem {
  time: string;
  title: string;
  script?: {
    them?: string;
    you: string;
  };
  psychology: string;
  action?: string;
  details?: string[];
}

export interface InterviewPhase {
  phase: string;
  action: string;
  whatToDo: string;
  darkPsychologyAngle: string;
  simplePhrases: string;
}

export interface CommonQuestion {
  question: string;
  script: string;
  tactic: string;
  practice: string;
}

export interface EmergencyPhrase {
  situation: string;
  whatToSay: string;
  whyItWorks: string;
}

export interface Mistake {
  dont: string;
  do: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
}

export interface BodyLanguageAnalysis {
    overallScore: number;
    postureFeedback: string;
    eyeContactFeedback: string;
    gesturesFeedback: string;
}

export interface PerformanceReview {
  overallFeedback: string;
  clarityScore: number;
  confidenceScore: number;
  relevanceScore: number;
  strengths: string[];
  areasForImprovement: string[];
  starMethodExamples: {
    originalAnswer: string;
    improvedAnswer: string;
  }[];
  bodyLanguageAnalysis?: BodyLanguageAnalysis;
}

export interface InterviewSession {
  id: string;
  date: string;
  transcript: { speaker: 'user' | 'model', text: string }[];
  review?: PerformanceReview;
}

// Fix: Added AspectRatio type as it is no longer exported from @google/genai.
export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

// Fix: Added LiveConfig type as it is no longer exported from @google/genai.
export interface LiveConfig {
  responseModalities: Modality[];
  outputAudioTranscription?: {};
  inputAudioTranscription?: {};
  systemInstruction?: string;
  speechConfig?: {
      voiceConfig: {
          prebuiltVoiceConfig: { voiceName: string }
      }
  };
}