import React, { useState } from 'react';
import { RefreshCcw, Trash2, AlertTriangle } from 'lucide-react';

const Profile: React.FC<{ onResetTour: () => void }> = ({ onResetTour }) => {
    const [showConfirm, setShowConfirm] = useState(false);

    const handleResetTour = () => {
        onResetTour();
        alert('Onboarding tour has been reset. It will show on this page.');
    };

    const handleClearData = () => {
        localStorage.removeItem('interviewCoachTourCompleted');
        localStorage.removeItem('resumeData');
        localStorage.removeItem('prepPlan');
        localStorage.removeItem('prepPlanHash');
        localStorage.removeItem('prepStreakInfo');
        localStorage.removeItem('interviewTranscripts');
        // Clear reflections from psychology guide
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('psychology-guide-reflection-')) {
                localStorage.removeItem(key);
            }
        });
        setShowConfirm(false);
        alert('All your local data has been cleared.');
        window.location.reload();
    };


    return (
        <div className="content-card p-6">
            <h2 className="text-2xl font-bold mb-6 border-b border-[var(--color-border-primary)] pb-4">Profile & Settings</h2>
            
            <div className="space-y-6 max-w-2xl">
                {/* Onboarding Section */}
                <div className="bg-[var(--color-bg-card-secondary)] p-4 rounded-lg border border-[var(--color-border-primary)]">
                    <h3 className="font-bold text-lg">Onboarding Tour</h3>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-1 mb-3">See the initial product tour again to get a refresher on the key features.</p>
                    <button 
                        onClick={handleResetTour}
                        className="flex items-center gap-2 text-sm font-semibold bg-[var(--color-bg-hover)] px-4 py-2 rounded-lg hover:text-[var(--color-accent-primary)] transition-colors"
                    >
                        <RefreshCcw size={16} /> Reset Tour
                    </button>
                </div>

                {/* Data Management Section */}
                <div className="bg-orange-900/20 p-4 rounded-lg border border-orange-500/30">
                     <h3 className="font-bold text-lg text-orange-300 flex items-center gap-2"><AlertTriangle size={20}/> Danger Zone</h3>
                     <p className="text-sm text-orange-400/80 mt-1 mb-3">Clearing your data is a permanent action and cannot be undone. This will reset your resume, prep plans, and all saved mock interview transcripts.</p>
                     
                     {!showConfirm ? (
                        <button 
                            onClick={() => setShowConfirm(true)}
                            className="flex items-center gap-2 text-sm font-semibold bg-orange-500/20 text-orange-300 px-4 py-2 rounded-lg hover:bg-orange-500/30 transition-colors"
                        >
                            <Trash2 size={16} /> Clear All My Data
                        </button>
                     ) : (
                        <div className="flex items-center gap-4 bg-orange-900/30 p-3 rounded-lg">
                            <p className="text-sm font-semibold text-white">Are you sure?</p>
                            <button onClick={handleClearData} className="text-sm bg-red-600 text-white font-bold px-4 py-1.5 rounded-md hover:bg-red-700 transition">Yes, Delete Everything</button>
                            <button onClick={() => setShowConfirm(false)} className="text-sm bg-gray-600 px-4 py-1.5 rounded-md hover:bg-gray-700 transition">Cancel</button>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default Profile;