import React from 'react';
import { Star } from 'lucide-react';

const ExampleBox: React.FC<{ title: string; children: React.ReactNode; isGood?: boolean }> = ({ title, children, isGood = false }) => (
    <div className={`p-4 rounded-lg my-4 border-l-4 ${isGood ? 'bg-green-500/10 border-green-500' : 'bg-orange-500/10 border-orange-500'}`}>
        <h4 className={`font-bold text-sm uppercase ${isGood ? 'text-green-400' : 'text-orange-400'}`}>{title}</h4>
        <div className="text-sm italic mt-1">{children}</div>
    </div>
);

const StarMethodGuide: React.FC = () => {
    return (
        <div className="bg-[var(--color-bg-card)] p-6 rounded-xl shadow-lg border border-[var(--color-border-primary)]">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><Star className="text-yellow-400" /> The STAR Method: Crafting Compelling Stories</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">
                The STAR method is a structured way to answer behavioral interview questions—those that start with "Tell me about a time when...". It helps you create a clear, concise, and impactful story that showcases your skills and accomplishments.
            </p>

            <div className="space-y-4">
                <div>
                    <h3 className="font-bold text-lg"><span className="text-[var(--color-accent-primary)]">S</span> - Situation</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">Set the scene and give the necessary context for your story. Briefly describe the project or challenge.</p>
                </div>
                 <div>
                    <h3 className="font-bold text-lg"><span className="text-[var(--color-accent-primary)]">T</span> - Task</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">Describe your responsibility in that situation. What was the goal or objective you were tasked with?</p>
                </div>
                 <div>
                    <h3 className="font-bold text-lg"><span className="text-[var(--color-accent-primary)]">A</span> - Action</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">Explain the specific steps *you* took to address the task. Use "I" statements and focus on your individual contribution.</p>
                </div>
                 <div>
                    <h3 className="font-bold text-lg"><span className="text-[var(--color-accent-primary)]">R</span> - Result</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">Share the outcome of your actions. Quantify your success with numbers and data whenever possible to demonstrate your impact.</p>
                </div>
            </div>

            <div className="mt-8 border-t border-[var(--color-border-primary)] pt-6">
                <h3 className="text-xl font-bold mb-2">Example in Action</h3>
                <p className="text-sm font-semibold mb-2">Interviewer's Question: "Tell me about a time you solved a difficult technical problem."</p>

                <ExampleBox title="Weak Answer (Before STAR)">
                    <p>"In one of my projects, the API was really slow, which made the main page load poorly. I had to figure out why. I looked into the backend code, found some inefficient database queries, and rewrote them to be better. After I pushed the fix, the page was much faster."</p>
                </ExampleBox>

                <ExampleBox title="Strong Answer (Using STAR)" isGood>
                    <div className="space-y-2 not-italic text-[var(--color-text-card)]">
                       <p><strong>(S) Situation:</strong> In my 'Job Application Tracker' MERN stack project, the main dashboard, which aggregates user stats and recent applications, was taking over three seconds to load.</p>
                       <p><strong>(T) Task:</strong> My task was to diagnose the performance bottleneck and reduce the dashboard's load time to under one second to ensure a smooth user experience.</p>
                       <p><strong>(A) Action:</strong> I began by using the browser's network inspector and discovered the API was making three separate, sequential database queries. To solve this, I refactored the Node.js controller and implemented a MongoDB aggregation pipeline to combine them into a single, efficient database call.</p>
                       <p><strong>(R) Result:</strong> As a result, the API response time dropped from over 3,000ms to under 400ms—an 85% improvement. The dashboard now loads almost instantly, helping the app achieve a 90+ Lighthouse performance score.</p>
                    </div>
                </ExampleBox>
            </div>
        </div>
    );
};

export default StarMethodGuide;
