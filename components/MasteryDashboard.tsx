import React, { useState, useEffect } from 'react';
import { Lightbulb, Loader2, RefreshCw, Flame, Wand2 } from 'lucide-react';
import ResumeEditor from './ResumeEditor';
import { generatePrepPlan } from '../services/geminiService';
import UpcomingFeatures from './UpcomingFeatures';

interface PrepTask {
  id: number;
  text: string;
  completed: boolean;
}

const WelcomeState: React.FC<{ onGenerate: () => void; disabled: boolean }> = ({ onGenerate, disabled }) => (
    <div className="text-center border-2 border-dashed border-[var(--color-border-primary)] p-8 rounded-lg">
      <div className="w-16 h-16 bg-[var(--color-accent-primary)]/10 rounded-full mx-auto flex items-center justify-center mb-4">
          <Wand2 size={32} className="text-[var(--color-accent-primary)]" />
      </div>
      <h3 className="font-bold text-lg">Welcome to Your Dashboard!</h3>
      <p className="mb-4 text-sm text-[var(--color-text-secondary)]">Let Gemini analyze your resume and generate a custom-tailored checklist to guide your preparation.</p>
      <button
        onClick={onGenerate}
        disabled={disabled}
        className="w-full flex items-center justify-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-2 px-4 rounded-md hover:opacity-90 transition disabled:opacity-50"
      >
        <Lightbulb size={18} /> Generate My Prep Plan
      </button>
       {disabled && <p className="text-xs text-[var(--color-text-secondary)] mt-2">Update your resume on the right to enable plan generation.</p>}
    </div>
);

const CircularProgress: React.FC<{ percentage: number; size?: number; strokeWidth?: number; }> = ({ percentage, size = 100, strokeWidth = 10 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle
                className="text-[var(--color-bg-hover)]"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                fill="transparent"
                r={radius}
                cx={size / 2}
                cy={size / 2}
            />
            <circle
                className="text-[var(--color-accent-success)]"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                fill="transparent"
                r={radius}
                cx={size / 2}
                cy={size / 2}
                style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
            />
             <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dy=".3em"
                className="fill-current text-[var(--color-text-primary)] text-xl font-bold rotate-90 origin-center"
            >
                {`${Math.round(percentage)}%`}
            </text>
        </svg>
    );
};

const MasteryDashboard: React.FC = () => {
  const [resumeData, setResumeData] = useState(null);
  const [prepPlan, setPrepPlan] = useState<PrepTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [prepStreak, setPrepStreak] = useState(0);
  const [isPlanStale, setIsPlanStale] = useState(false);
  const [planGenerationHash, setPlanGenerationHash] = useState('');

  useEffect(() => {
    // Load prep plan, streak, and hash from localStorage
    try {
      const savedPlan = localStorage.getItem('prepPlan');
      if (savedPlan) setPrepPlan(JSON.parse(savedPlan));
      
      const savedHash = localStorage.getItem('prepPlanHash');
      if (savedHash) setPlanGenerationHash(savedHash);

      const savedStreakInfo = localStorage.getItem('prepStreakInfo');
      if (savedStreakInfo) {
          const { streak, lastCompletion } = JSON.parse(savedStreakInfo);
          const today = new Date().toDateString();
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          if (lastCompletion === today || lastCompletion === yesterday) {
            setPrepStreak(streak);
          } else {
             localStorage.removeItem('prepStreakInfo');
          }
      }
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
    }
  }, []);
  
  useEffect(() => {
    if (resumeData && planGenerationHash) {
        const currentHash = JSON.stringify(resumeData);
        if (currentHash !== planGenerationHash) {
            setIsPlanStale(true);
        } else {
            setIsPlanStale(false);
        }
    }
  }, [resumeData, planGenerationHash]);

  const handleGeneratePlan = async () => {
    if (!resumeData) return;
    setIsLoading(true);
    setPrepPlan([]);
    const planText = await generatePrepPlan(JSON.stringify(resumeData));
    const tasks = planText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('* ') || line.startsWith('- '))
      .map((line, index) => ({
        id: index,
        text: line.substring(2),
        completed: false
      }));
    setPrepPlan(tasks);
    
    const newHash = JSON.stringify(resumeData);
    setPlanGenerationHash(newHash);
    setIsPlanStale(false);
    
    localStorage.setItem('prepPlan', JSON.stringify(tasks));
    localStorage.setItem('prepPlanHash', newHash);
    
    setIsLoading(false);
  };

  const handleToggleTask = (id: number) => {
    setPrepPlan(prevPlan => {
      const newPlan = prevPlan.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      );
      localStorage.setItem('prepPlan', JSON.stringify(newPlan));
      
      // Update streak
      const today = new Date().toDateString();
      const savedStreakInfo = localStorage.getItem('prepStreakInfo');
      let currentStreak = 0;
      let lastCompletion = '';

      if (savedStreakInfo) {
        const info = JSON.parse(savedStreakInfo);
        currentStreak = info.streak;
        lastCompletion = info.lastCompletion;
      }
      
      if(lastCompletion !== today) {
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          if(lastCompletion === yesterday) {
              setPrepStreak(currentStreak + 1);
              localStorage.setItem('prepStreakInfo', JSON.stringify({ streak: currentStreak + 1, lastCompletion: today }));
          } else {
              setPrepStreak(1);
              localStorage.setItem('prepStreakInfo', JSON.stringify({ streak: 1, lastCompletion: today }));
          }
      }

      return newPlan;
    });
  };

  const completionPercentage = prepPlan.length > 0 ? (prepPlan.filter(t => t.completed).length / prepPlan.length) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="content-card p-6">
          <h2 className="text-2xl font-bold mb-4">Your Personalized Prep Plan</h2>
          <p className="text-sm text-[var(--color-text-secondary)] -mt-3 mb-4">Completing small, daily tasks builds unstoppable momentum.</p>
          
          {isLoading ? (
            <div className="text-center py-10">
              <Loader2 className="animate-spin h-8 w-8 text-[var(--color-accent-primary)] mx-auto" />
              <p className="mt-2 text-sm">Analyzing your resume...</p>
            </div>
          ) : prepPlan.length === 0 ? (
            <WelcomeState onGenerate={handleGeneratePlan} disabled={!resumeData} />
          ) : (
            <div>
                 <div className="flex justify-around items-center mb-6 text-center">
                     <div>
                        <h3 className="font-bold text-lg mb-2">Confidence Meter</h3>
                        <CircularProgress percentage={completionPercentage} />
                    </div>
                     <div>
                        <h3 className="font-bold text-lg mb-2">Prep Streak</h3>
                        <div className="w-[100px] h-[100px] flex flex-col items-center justify-center bg-[var(--color-bg-hover)] rounded-full border-2 border-[var(--color-border-primary)]">
                            <Flame size={32} className="text-[var(--color-accent-secondary)]"/>
                            <p className="text-2xl font-bold mt-1">{prepStreak} <span className="text-sm font-normal text-[var(--color-text-secondary)]">days</span></p>
                        </div>
                    </div>
                </div>
                
              {isPlanStale && (
                <div className="bg-orange-500/10 border-l-4 border-orange-500 text-orange-400 p-3 rounded-r-lg mb-4">
                  <p className="text-sm font-semibold">Your resume has changed!</p>
                  <p className="text-xs">Regenerate your plan to keep it up-to-date.</p>
                </div>
              )}

              <button
                onClick={handleGeneratePlan}
                disabled={isLoading}
                className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-md hover:opacity-90 transition mb-4 ${isPlanStale ? 'bg-[var(--color-accent-secondary)] text-white' : 'bg-[var(--color-bg-hover)] text-[var(--color-text-card)]'}`}
              >
                <RefreshCw size={16}/> {isLoading ? "Regenerating..." : "Regenerate Plan"}
              </button>

              <ul className="space-y-3 max-h-80 overflow-y-auto pr-2">
                {prepPlan.map(task => (
                  <li key={task.id}>
                    <label className="flex items-start gap-3 p-3 bg-[var(--color-bg-card-secondary)] rounded-lg cursor-pointer hover:bg-[var(--color-bg-hover)] transition-colors">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleTask(task.id)}
                        className="mt-1 h-4 w-4 rounded border-[var(--color-border-primary)] bg-transparent text-[var(--color-accent-primary)] focus:ring-[var(--color-accent-primary)]"
                      />
                      <span className={`text-sm ${task.completed ? 'text-[var(--color-text-secondary)] line-through' : ''}`}>
                        {task.text}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <UpcomingFeatures />
      </div>
      <div className="lg:col-span-3">
        <ResumeEditor onDataChange={setResumeData} />
      </div>
    </div>
  );
};

export default MasteryDashboard;