import React, { useState, useEffect, useRef } from 'react';
import type { CorePrinciple, InterviewTimelineItem, InterviewPhase, EmergencyPhrase, Mistake } from '../types';
import { Zap, Target, Activity, ClipboardEdit, Brain, ShieldAlert, ShieldCheck, Clock, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import AIFeedbackZone from './AIFeedbackZone';
import StarMethodGuide from './StarMethodGuide';

// A self-contained, reusable component for in-place text editing.
const EditableCell: React.FC<{
  children: React.ReactNode;
  onSave: (value: string) => void;
  initialValue: string;
  className?: string;
  ariaLabel: string;
}> = ({ children, onSave, initialValue, className = '', ariaLabel }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing) {
      textareaRef.current?.focus();
      textareaRef.current?.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    onSave(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setValue(initialValue);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={`bg-[var(--color-bg-hover)] p-2 rounded-md w-full resize-y text-[var(--color-text-card)] focus:outline-none focus:ring-2 ring-[var(--color-accent-primary)] ${className}`}
        aria-label={ariaLabel}
        rows={4}
      />
    );
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      onKeyDown={(e) => { if (e.key === 'Enter') setIsEditing(true); }}
      className={`hover:bg-[var(--color-bg-hover)] p-2 -m-2 rounded-md cursor-pointer transition-colors w-full h-full min-h-[2rem] ${className}`}
      role="button"
      tabIndex={0}
      aria-label={`Edit ${ariaLabel}`}
    >
      {initialValue ? children : <span className="text-gray-400 italic">Click to edit...</span>}
    </div>
  );
};


interface StrategyGuideProps {
  principles: CorePrinciple[];
  timeline: InterviewTimelineItem[];
  phases: InterviewPhase[];
  emergencyPhrases: EmergencyPhrase[];
  mistakes: Mistake[];
}

const PrincipleCard: React.FC<{ principle: CorePrinciple }> = ({ principle }) => {
    const [showFeedback, setShowFeedback] = useState(false);

    return (
        <div className="bg-[var(--color-bg-card-secondary)] p-4 rounded-lg border border-[var(--color-border-primary)] flex flex-col transition-all duration-300 hover:shadow-md hover:-translate-y-1">
            <div className="flex-grow">
                <h3 className="font-bold text-[var(--color-accent-primary)]">{principle.title}</h3>
                <p className="text-sm mt-2"><strong>What:</strong> {principle.what}</p>
                <p className="text-sm mt-1 text-[var(--color-text-secondary)]"><strong>Why:</strong> {principle.why}</p>
            </div>
            <div className="mt-auto pt-4">
                <button onClick={() => setShowFeedback(!showFeedback)} className="flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-primary)] hover:underline">
                    {showFeedback ? 'Hide Feedback Tool' : 'Test Your Understanding'}
                    {showFeedback ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showFeedback && (
                    <div className="mt-2 -mx-4 -mb-4">
                         <AIFeedbackZone principle={principle.title} />
                    </div>
                )}
            </div>
        </div>
    );
};


const StrategyGuide: React.FC<StrategyGuideProps> = ({ principles, timeline, phases, emergencyPhrases, mistakes }) => {
  const [interviewPhasesData, setInterviewPhasesData] = useState(phases);

  const handlePhaseUpdate = (index: number, field: keyof InterviewPhase, value: string) => {
    setInterviewPhasesData(prev => {
      const newPhases = [...prev];
      newPhases[index] = { ...newPhases[index], [field]: value };
      return newPhases;
    });
  };
  
  return (
    <div className="space-y-8">
      {/* 5 Core Principles */}
      <div className="content-card p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><Zap /> The 5 Core Principles</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {principles.map(p => (
            <PrincipleCard key={p.title} principle={p} />
          ))}
        </div>
      </div>

      <StarMethodGuide />

      {/* 30-Minute Call Breakdown */}
      <div className="content-card p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3"><Clock /> The 30-Minute Call Breakdown</h2>
        <div className="relative pl-6 border-l-2 border-[var(--color-border-primary)] space-y-8">
          {timeline.map((item, index) => (
            <div key={item.time} className="relative">
              <div className="absolute -left-[34px] top-0.5 bg-[var(--color-accent-primary)] h-4 w-4 rounded-full border-4 border-[var(--color-bg-card)]"></div>
              <p className="text-sm font-semibold text-[var(--color-accent-secondary)]">{item.time}</p>
              <h3 className="text-lg font-bold">{item.title}</h3>
              {item.script && <p className="text-sm italic mt-1 bg-[var(--color-bg-card-secondary)] p-2 rounded"><strong>You say:</strong> "{item.script.you}"</p>}
              <p className="text-sm mt-1 text-[var(--color-text-secondary)]"><strong>Psychology:</strong> {item.psychology}</p>
              {item.details && <ul className="list-disc list-inside text-sm mt-1">
                  {item.details.map((d, i) => <li key={i}>{d}</li>)}
              </ul>}
            </div>
          ))}
          <div className="absolute -left-[34px] top-full bg-[var(--color-accent-success)] h-4 w-4 rounded-full border-4 border-[var(--color-bg-card)] flex items-center justify-center">
            <CheckCircle size={12} className="text-white"/>
          </div>
        </div>
      </div>
      
      {/* Detailed Phases */}
      <div className="content-card p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><ClipboardEdit /> Detailed Interview Phases</h2>
        <div className="overflow-x-auto">
            {/* Mobile View */}
            <div className="block md:hidden space-y-4 p-2">
                {interviewPhasesData.map((p, index) => (
                    <div key={index} className="bg-[var(--color-bg-card-secondary)] rounded-lg shadow-md p-4 border border-[var(--color-border-primary)]">
                        <div className="mb-3">
                            <h4 className="text-sm font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2"><Target size={14}/> Phase</h4>
                            <EditableCell onSave={(val) => handlePhaseUpdate(index, 'phase', val)} initialValue={p.phase} ariaLabel={`Phase title for row ${index + 1}`}>
                                <p className="font-bold text-base">{p.phase}</p>
                            </EditableCell>
                        </div>
                        <div className="mb-3">
                            <h4 className="text-sm font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2"><Activity size={14}/> Action</h4>
                            <EditableCell onSave={(val) => handlePhaseUpdate(index, 'action', val)} initialValue={p.action} ariaLabel={`Action for row ${index + 1}`}>
                                <p>{p.action}</p>
                            </EditableCell>
                        </div>
                        <div className="mb-3">
                            <h4 className="text-sm font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2"><ClipboardEdit size={14}/> What To Do</h4>
                             <EditableCell onSave={(val) => handlePhaseUpdate(index, 'whatToDo', val)} initialValue={p.whatToDo} ariaLabel={`What to do for row ${index + 1}`}>
                                <p>{p.whatToDo}</p>
                            </EditableCell>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2"><Brain size={14}/> Psychology Angle</h4>
                            <EditableCell onSave={(val) => handlePhaseUpdate(index, 'darkPsychologyAngle', val)} initialValue={p.darkPsychologyAngle} ariaLabel={`Psychology angle for row ${index + 1}`}>
                                <p className="italic">{p.darkPsychologyAngle}</p>
                            </EditableCell>
                        </div>
                    </div>
                ))}
            </div>
            {/* Desktop Table */}
            <table className="hidden md:table w-full text-sm text-left">
              <thead className="bg-[var(--color-bg-card-secondary)]">
                <tr>
                  <th scope="col" className="p-4 font-bold rounded-tl-lg">Phase</th>
                  <th scope="col" className="p-4 font-bold">Action</th>
                  <th scope="col" className="p-4 font-bold">What To Do</th>
                  <th scope="col" className="p-4 font-bold rounded-tr-lg">Psychology Angle</th>
                </tr>
              </thead>
              <tbody>
                {interviewPhasesData.map((p, i) => (
                  <tr key={i} className="border-b border-[var(--color-border-primary)] hover:bg-[var(--color-bg-hover)] transition-colors">
                    <td className="p-2 align-top w-1/4 font-semibold"><EditableCell onSave={(val) => handlePhaseUpdate(i, 'phase', val)} initialValue={p.phase} ariaLabel={`Phase for row ${i + 1}`}>{p.phase}</EditableCell></td>
                    <td className="p-2 align-top w-1/4"><EditableCell onSave={(val) => handlePhaseUpdate(i, 'action', val)} initialValue={p.action} ariaLabel={`Action for row ${i + 1}`}>{p.action}</EditableCell></td>
                    <td className="p-2 align-top w-1/4"><EditableCell onSave={(val) => handlePhaseUpdate(i, 'whatToDo', val)} initialValue={p.whatToDo} ariaLabel={`What to do for row ${i + 1}`}>{p.whatToDo}</EditableCell></td>
                    <td className="p-2 align-top w-1/4 italic"><EditableCell onSave={(val) => handlePhaseUpdate(i, 'darkPsychologyAngle', val)} initialValue={p.darkPsychologyAngle} ariaLabel={`Psychology angle for row ${i + 1}`}>{p.darkPsychologyAngle}</EditableCell></td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
      </div>

      {/* Emergency & Mistakes */}
      <div className="grid md:grid-cols-2 gap-6">
          <div className="content-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3"><ShieldAlert /> Emergency Phrases</h2>
            <ul className="space-y-3">
              {emergencyPhrases.map((p, i) => (
                <li key={i} className="p-3 bg-orange-500/10 border-l-4 border-[var(--color-accent-secondary)] rounded-r-md">
                  <p className="font-semibold">{p.situation}</p>
                  <p className="text-sm italic">"{p.whatToSay}"</p>
                  <p className="text-xs mt-1 text-[var(--color-text-secondary)]">{p.whyItWorks}</p>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="content-card p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3"><ShieldCheck /> Critical Mistakes to Avoid</h2>
            <div className="space-y-3">
              {mistakes.map((m, i) => (
                <div key={i} className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-orange-500/10 p-2 rounded-md border border-orange-500/20">
                    <strong className="text-orange-400">Don't:</strong> {m.dont}
                  </div>
                  <div className="bg-green-500/10 p-2 rounded-md border border-green-500/20">
                    <strong className="text-green-400">Do:</strong> {m.do}
                  </div>
                </div>
              ))}
            </div>
          </div>
      </div>
    </div>
  );
};
export default StrategyGuide;