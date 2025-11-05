import React, { useState } from 'react';
import type { CorePrinciple, InterviewTimelineItem, InterviewPhase, CommonQuestion, EmergencyPhrase, Mistake } from '../types';
import { Brain, BookCopy, Zap, MessageSquareQuote } from 'lucide-react';

// Import the new/refactored components
import PsychologyGuide from './PsychologyGuide';
import StrategyGuide from './StrategyGuide';
import PracticeGuide from './PracticeGuide';
import MindsetCoach from './MindsetCoach';

type GuideTab = 'psychology' | 'strategy' | 'practice' | 'mindset';

const GuideTabButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 px-3 py-3 text-sm font-semibold rounded-lg transition-all duration-300 ease-in-out transform focus:outline-none relative ${
        isActive
          ? 'bg-[var(--color-bg-card-secondary)] text-[var(--color-accent-primary)] shadow-inner'
          : 'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] hover:text-[var(--color-text-primary)] hover:-translate-y-0.5'
      }`}
    >
      {icon}
      <span className="mt-1 sm:mt-0">{label}</span>
      {isActive && <div className="absolute -bottom-2 h-0.5 w-1/2 bg-[var(--color-accent-primary)] rounded-full" />}
    </button>
  );
};

interface InterviewGuideProps {
  principles: CorePrinciple[];
  timeline: InterviewTimelineItem[];
  phases: InterviewPhase[];
  questions: CommonQuestion[];
  emergencyPhrases: EmergencyPhrase[];
  mistakes: Mistake[];
}

const InterviewGuide: React.FC<InterviewGuideProps> = (props) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('psychology');

  const renderContent = () => {
    switch (activeTab) {
      case 'psychology':
        return <PsychologyGuide />;
      case 'strategy':
        return <StrategyGuide {...props} />;
      case 'practice':
        return <PracticeGuide questions={props.questions} />;
      case 'mindset':
        return <MindsetCoach />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="content-card p-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <GuideTabButton
            label="Psychology"
            icon={<Brain size={20} />}
            isActive={activeTab === 'psychology'}
            onClick={() => setActiveTab('psychology')}
          />
          <GuideTabButton
            label="Strategy & Tactics"
            icon={<Zap size={20} />}
            isActive={activeTab === 'strategy'}
            onClick={() => setActiveTab('strategy')}
          />
          <GuideTabButton
            label="Practice Questions"
            icon={<MessageSquareQuote size={20} />}
            isActive={activeTab === 'practice'}
            onClick={() => setActiveTab('practice')}
          />
          <GuideTabButton
            label="AI Mindset Coach"
            icon={<BookCopy size={20} />}
            isActive={activeTab === 'mindset'}
            onClick={() => setActiveTab('mindset')}
          />
        </div>
      </div>
      
      <div className="mt-6">
        {renderContent()}
      </div>
    </div>
  );
};

export default InterviewGuide;