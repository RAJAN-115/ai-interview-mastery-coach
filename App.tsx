import React, { useState, useCallback, Suspense, lazy, useEffect } from 'react';
import { interviewPhases, commonQuestions, interviewTimeline, corePrinciples, emergencyPhrases, mistakes } from './constants';
import { Moon, Target, LayoutDashboard, BookOpen, Mic, Wand2, UserCircle } from 'lucide-react';
import ChatBot from './components/ChatBot';
import FocusMode from './components/FocusMode';
import OnboardingTour from './components/OnboardingTour';
import ThemeSwitcher from './components/ThemeSwitcher';
import Sidebar from './components/Sidebar';
import LoadingIndicator from './components/LoadingIndicator';
import BottomNavBar from './components/BottomNavBar';


// Lazy load components for better initial load performance
const InterviewGuide = lazy(() => import('./components/InterviewGuide'));
const MockInterview = lazy(() => import('./components/MockInterview'));
const AITools = lazy(() => import('./components/AITools'));
const MasteryDashboard = lazy(() => import('./components/MasteryDashboard'));
const Profile = lazy(() => import('./components/Profile'));


export type Tab = 'dashboard' | 'guide' | 'mock-interview' | 'ai-tools' | 'profile';

const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={22} /> },
    { id: 'guide', label: 'Guide', icon: <BookOpen size={22} /> },
    { id: 'mock-interview', label: 'Mock Interview', icon: <Mic size={22} /> },
    { id: 'ai-tools', label: 'AI Tools', icon: <Wand2 size={22} /> },
    { id: 'profile', label: 'Profile', icon: <UserCircle size={22} /> },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(window.innerWidth < 1024);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isNightMode, setIsNightMode] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
        return localStorage.getItem('appTheme') || 'dark-neural';
    } catch {
        return 'dark-neural';
    }
  });

  useEffect(() => {
    document.body.dataset.theme = theme;
    // Add animated background for specific themes
    if (theme === 'dark-neural') {
        document.body.classList.add('animated-bg');
    } else {
        document.body.classList.remove('animated-bg');
    }
    try {
        localStorage.setItem('appTheme', theme);
    } catch (e) {
        console.error("Failed to save theme to localStorage", e);
    }
  }, [theme]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem('interviewCoachTourCompleted');
    if (!tourCompleted) {
        // Use a timeout to ensure the UI is rendered before starting the tour
        setTimeout(() => setShowTour(true), 500);
    }
    
    const handleResize = () => {
        const mobile = window.innerWidth < 768;
        setIsMobile(mobile);
        if (!mobile) { // Prevent sidebar state from changing on mobile resize
            setIsSidebarCollapsed(window.innerWidth < 1024);
        }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleFinishTour = () => {
    localStorage.setItem('interviewCoachTourCompleted', 'true');
    setShowTour(false);
  };


  const renderContent = useCallback(() => {
    switch (activeTab) {
      case 'dashboard':
        return <MasteryDashboard />;
      case 'guide':
        return <InterviewGuide
                  principles={corePrinciples}
                  timeline={interviewTimeline}
                  phases={interviewPhases}
                  questions={commonQuestions}
                  emergencyPhrases={emergencyPhrases}
                  mistakes={mistakes}
                />;
      case 'mock-interview':
        return <MockInterview />;
      case 'ai-tools':
        return <AITools questions={commonQuestions} />;
      case 'profile':
        return <Profile onResetTour={() => {
            localStorage.removeItem('interviewCoachTourCompleted');
            setShowTour(true);
        }} />;
      default:
        return <MasteryDashboard />;
    }
  }, [activeTab]);
  
  const handleToggleFocusMode = () => {
    setIsFocusMode(prev => !prev);
  };
  
  const handleToggleNightMode = () => {
    setIsNightMode(prev => !prev);
  };

  if (isFocusMode) {
    return (
      <FocusMode onExit={handleToggleFocusMode}>
        <Suspense fallback={<LoadingIndicator />}>
          {renderContent()}
        </Suspense>
      </FocusMode>
    );
  }
  
  const pageTitles: Record<Tab, string> = {
    dashboard: 'Mastery Dashboard',
    guide: 'Interview Guide',
    'mock-interview': 'Live Mock Interview',
    'ai-tools': 'AI Toolkit',
    profile: 'Profile & Settings'
  };

  return (
    <div className="bg-[var(--color-bg-primary)] min-h-screen font-sans text-[var(--color-text-primary)]">
       {isNightMode && <div id="night-mode-overlay"></div>}
       {showTour && <OnboardingTour onFinish={handleFinishTour} />}
      
      <div className="flex">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isCollapsed={isSidebarCollapsed} 
          setIsCollapsed={setIsSidebarCollapsed}
          navItems={navItems}
        />
        <div className={`flex-1 transition-all duration-300 ${!isMobile ? (isSidebarCollapsed ? 'ml-[72px]' : 'ml-[250px]') : 'ml-0'}`}>
          <header className="sticky top-0 z-20 bg-[var(--color-bg-header)]/50 backdrop-blur-lg border-b border-[var(--color-border-primary)]">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                {pageTitles[activeTab]}
              </h1>
              <div className="flex items-center gap-2">
                <ThemeSwitcher theme={theme} setTheme={setTheme} />
                <button
                    onClick={handleToggleNightMode}
                    className="p-2 rounded-full transition-colors duration-200 hover:bg-black/20"
                    title={isNightMode ? "Disable Night Mode" : "Enable Night Mode"}
                    aria-label={isNightMode ? "Disable Night Mode" : "Enable Night Mode"}
                >
                    <Moon size={20} />
                </button>
                <button
                    onClick={handleToggleFocusMode}
                    className="p-2 rounded-full transition-colors duration-200 hover:bg-black/20"
                    title="Enter Focus Mode"
                    aria-label="Enter Focus Mode"
                >
                    <Target size={20} />
                </button>
              </div>
            </div>
          </header>
          
          <main className="max-w-screen-xl mx-auto p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
            <Suspense fallback={<LoadingIndicator />}>
              {renderContent()}
            </Suspense>
          </main>

           <footer className="text-center p-4 mt-8 text-sm text-[var(--color-text-secondary)]">
            <p>&copy; {new Date().getFullYear()} AI Interview Mastery Coach. Built with React, Tailwind CSS, and the Google Gemini API.</p>
          </footer>
        </div>
      </div>
      
      {isMobile && <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} navItems={navItems} />}

      <ChatBot isMobile={isMobile} />
    </div>
  );
};

export default App;