import React from 'react';
import { GraduationCap, Bot, Layers, BarChart3, Users, ExternalLink, Send, Mail } from 'lucide-react';

const upcomingFeatures = [
  {
    icon: <GraduationCap size={24} className="text-[var(--color-accent-primary)]" />,
    title: 'NotebookLM Smart Study Link',
    description: 'An interactive study guide for data structures and algorithms, grounded in expert sources, ready for you to explore.',
    status: 'Beta',
    statusColor: 'bg-blue-500/10 text-blue-500',
    action: {
      type: 'link',
      text: 'Open in NotebookLM',
      href: 'https://notebooklm.google.com/notebook/e666154e-4339-4a95-8da2-7e9c4586d80e'
    }
  },
  {
    icon: <Bot size={24} className="text-[var(--color-accent-primary)]" />,
    title: 'Live AI Copilot',
    description: 'Get real-time feedback on your speech patterns, filler words, and answer structure during your mock interviews.',
    status: 'Upcoming',
    statusColor: 'bg-gray-500/20 text-gray-500'
  },
  {
    icon: <Layers size={24} className="text-[var(--color-accent-primary)]" />,
    title: 'DSA Flashcard & Quiz Engine',
    description: 'Sharpen your technical knowledge with interactive flashcards and quizzes on key Data Structures & Algorithms topics.',
    status: 'Upcoming',
    statusColor: 'bg-gray-500/20 text-gray-500'
  },
  {
    icon: <BarChart3 size={24} className="text-[var(--color-accent-primary)]" />,
    title: 'Deep Analytics Engine',
    description: 'Receive personalized recommendations and weak-point detection based on your performance across all practice tools.',
    status: 'Early Access',
    statusColor: 'bg-orange-500/10 text-orange-500'
  },
  {
    icon: <Users size={24} className="text-[var(--color-accent-primary)]" />,
    title: 'Book a Mentor',
    description: 'Connect with industry experts for one-on-one coaching sessions and personalized career advice.',
    status: 'Upcoming',
    statusColor: 'bg-gray-500/20 text-gray-500'
  }
];

const UpcomingFeatures: React.FC = () => {
  return (
    <div className="content-card p-6">
      <h2 className="text-2xl font-bold mb-4">Upcoming Features</h2>
      <p className="text-sm text-[var(--color-text-secondary)] -mt-3 mb-6">We're constantly evolving. Here's a peek at what's next.</p>
      
      <div className="space-y-4">
        {upcomingFeatures.map((feature, index) => (
          <div key={index} className="bg-[var(--color-bg-card-secondary)] p-4 rounded-lg border border-[var(--color-border-primary)] flex flex-col sm:flex-row items-start gap-4">
            <div className="bg-[var(--color-bg-primary)] p-3 rounded-full border border-[var(--color-border-primary)]">
              {feature.icon}
            </div>
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h3 className="font-bold">{feature.title}</h3>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${feature.statusColor}`}>
                  {feature.status}
                </span>
              </div>
              <p className="text-sm text-[var(--color-text-secondary)]">{feature.description}</p>
              {feature.action?.type === 'link' && (
                <a 
                  href={feature.action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 bg-[var(--color-accent-primary)] text-[var(--color-text-cta)] font-semibold py-1.5 px-4 rounded-md hover:opacity-90 transition text-sm"
                  aria-label={`Open ${feature.title} in a new tab`}
                >
                  {feature.action.text} <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-[var(--color-border-primary)] flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
        <a 
          href="mailto:feedback-coach@example.com?subject=Join%20Waitlist%20for%20New%20Features"
          className="flex items-center gap-2 text-sm font-semibold bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] px-4 py-2 rounded-lg hover:bg-[var(--color-bg-hover)] transition"
        >
          <Mail size={16} /> Join Waitlist
        </a>
         <a 
          href="mailto:feedback-coach@example.com?subject=Feature%20Suggestion"
          className="flex items-center gap-2 text-sm font-semibold bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] px-4 py-2 rounded-lg hover:bg-[var(--color-bg-hover)] transition"
        >
          <Send size={16} /> Suggest a Feature
        </a>
      </div>
    </div>
  );
};

export default UpcomingFeatures;