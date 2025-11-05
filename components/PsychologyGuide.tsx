import React from 'react';
import AIFeedbackZone from './AIFeedbackZone';

const StoryCallout: React.FC<{ name: string, children: React.ReactNode }> = ({ name, children }) => (
    <div className="my-6 p-4 border-l-4 border-[var(--color-accent-primary)] bg-[var(--color-bg-card-secondary)] rounded-r-lg font-sans">
        <p className="font-bold text-[var(--color-text-primary)]">Consider the story of {name}:</p>
        <p className="text-sm italic text-[var(--color-text-secondary)] mt-1">{children}</p>
    </div>
);

const GuideSection: React.FC<{ title: string; children: React.ReactNode; sectionId: string }> = ({ title, children, sectionId }) => {
    return (
        <div className="content-card mb-8">
            <div className="p-6 border-b border-[var(--color-border-primary)]">
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">{title}</h2>
            </div>
            <div id={`section-${sectionId}`} className="p-6 md:p-8 prose prose-base max-w-none prose-h3:font-serif prose-h3:text-xl prose-h3:font-bold prose-h3:text-[var(--color-text-primary)] prose-blockquote:border-[var(--color-accent-primary)] prose-blockquote:font-semibold prose-blockquote:text-[var(--color-text-primary)] text-[var(--color-text-secondary)] prose-strong:text-[var(--color-text-primary)] prose-li:marker:text-[var(--color-accent-primary)] prose-a:text-[var(--color-accent-primary)] hover:prose-a:text-opacity-80">
                {children}
            </div>
             <div className="px-6 pb-6">
                <AIFeedbackZone principle={title} />
            </div>
        </div>
    );
};

const PsychologyGuide: React.FC = () => {
    return (
        <div>
            <GuideSection sectionId="intro" title="Introduction: The Interview is a Game, Not a Test">
                <p>Most people view an interview as a test of knowledge. This is only half the story. An interview is a psychological game where your personality, body language, and the very sound of your voice are being evaluated. The winner isn't just the one with the right answers, but the one who masters the art of confident communication.</p>
                <blockquote>"I am here to explore a mutual fit, not to beg for a job."</blockquote>
                <p>This guide will demystify this game. By understanding its hidden rules—from mastering your inner state to controlling your non-verbal cues—you can learn to command the interaction, project unshakable confidence, and leave a lasting, positive impression.</p>
            </GuideSection>

            <GuideSection sectionId="inner-world" title="1. Mastering Your Inner World: The Foundation of Confidence">
                <p>Success in an interview begins long before you enter the room; it starts with the mindset you cultivate within yourself.</p>
                
                <h3>1.1. The Mirror Theory: What You See is What They Get</h3>
                <p>The Mirror Theory is the simple but profound idea that how you see yourself internally is exactly how the interviewer will perceive you externally. An interview is like a mirror: it doesn't just show your face, it reflects your true mindset. If you enter the room feeling weak, insecure, or undeserving, your body language, tone, and even your eyes will communicate that message. Conversely, if you truly believe in your strength and value, that quiet confidence will radiate from you without a single word. This works because of a concept known as 'emotional contagion'; the interviewer subconsciously mirrors the emotional state you project.</p>
                <StoryCallout name="Nikhil">
                    A bright student who repeatedly fumbled interviews due to nervousness. His knowledge was excellent, but his inner self-doubt was reflected in his rushed speech and lack of eye contact. He changed one simple thing: before his next interview, he stood in front of a mirror and affirmed his own worth, saying, "I am worthy of this position." By clearing his internal mirror, he transformed his external presence. In the next interview, he was calm, took his time, and answered with a confident smile. The interviewer didn't just hear his words; they felt his self-belief.
                </StoryCallout>

                <h3>1.2. The Confidence Loop: How to Build Belief from Scratch</h3>
                <p>You don't need to feel confident to start winning. Confidence works in a cycle called the Confidence Loop: acting confident leads to better performance, and better performance builds genuine, lasting confidence. It's a process you can initiate, even if you're starting from a place of fear.</p>
                <ol>
                    <li><strong>Act First:</strong> You don't need to wait for a feeling of confidence to appear. Instead, decide to act confident. Sit up straight, maintain eye contact, and keep your voice steady, even if you're nervous inside.</li>
                    <li><strong>Performance Follows:</strong> This controlled body language and calm delivery naturally improve your performance. You think more clearly and articulate your thoughts more effectively.</li>
                    <li><strong>Belief Becomes Real:</strong> When you perform well, you receive positive feedback—both from the interviewer and from yourself. This success reinforces your self-belief, turning the "act" of confidence into a genuine feeling.</li>
                </ol>
                <StoryCallout name="Sia">
                    Who was terrified before a major interview. She told herself, "I just have to act confident for 10 minutes." She entered with a smile, kept her voice stable, and paused before answering. This initial act carried her through the entire meeting. A few days later, she got the job offer. By choosing to show confidence, she eventually became confident.
                </StoryCallout>

                <h3>1.3. Controlled Chaos: Embracing Your Nerves</h3>
                <p>The goal is not to eliminate nervousness—which is a normal human response—but to control its outward expression. This is the art of Controlled Chaos: maintaining a calm, composed exterior while your mind is racing. The interviewer isn't looking for a robot; they're looking for someone who can handle pressure with stability. This is a direct application of the Mirror Theory; trying to suppress nervousness makes the internal struggle visible, whereas accepting it allows you to project a calm, controlled exterior.</p>
            </GuideSection>

            <GuideSection sectionId="body-language" title="2. Non-Verbal Communication: Your Body Speaks Louder Than Words">
                <p>The battle for a positive impression is often won or lost before you even answer the first question. Your body language communicates your confidence, honesty, and composure—or a lack thereof.</p>

                <h3>2.1. Power Posture and Presence</h3>
                <p>Your posture directly influences both how you feel and how you are perceived. Adopting a "power posture" has been shown to decrease cortisol (the stress hormone) and increase feelings of confidence.</p>
                 <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Open vs. Closed:</strong> Keep your posture open. Uncross your arms and legs. Crossing them signals defensiveness or discomfort. An open posture communicates that you are receptive and confident.</li>
                    <li><strong>Take Up Space:</strong> Sit comfortably in your chair. Don't shrink into the corner. Placing your hands on the armrests or calmly on the table shows you are comfortable and in control.</li>
                    <li><strong>Spine Straight, Shoulders Back:</strong> Sit with your spine straight but not rigid. Imagine a string pulling you up from the crown of your head. This projects energy and alertness.</li>
                </ul>

                <h3>2.2. Hand Gestures: The Conductor's Baton</h3>
                <p>Effective hand gestures can make you appear more dynamic and persuasive. The key is to be purposeful, not frantic.</p>
                <ul>
                    <li><strong>The Steeple:</strong> Lightly touching your fingertips together forms a "steeple." This is a universal sign of high confidence and clear thinking. Use it when listening or considering a point.</li>
                    <li><strong>Open Palms:</strong> When explaining something, using open, upturned palms subconsciously signals honesty and transparency.</li>
                    <li><strong>Avoid Fidgeting:</strong> Clicking a pen, tapping your fingers, or touching your face are classic signs of anxiety. Train yourself to keep your hands calm, either steepling or resting them gently.</li>
                </ul>
                <StoryCallout name="Priya">
                    A talented developer who knew her subject matter but appeared anxious due to constant fidgeting. Her coach gave her one instruction: "When you are not speaking, you must steeple your hands." This simple physical anchor calmed her entire demeanor. It stopped the fidgeting and made her look incredibly thoughtful and composed, allowing her expertise to shine through.
                </StoryCallout>
                
                <h3>2.3. Mastering Eye Contact: The Window to Confidence</h3>
                <p>Poor eye contact can be interpreted as dishonesty or lack of confidence. Overly intense eye contact can seem aggressive. The balance is key.</p>
                <ul>
                    <li><strong>The Triangle Technique:</strong> To avoid staring, gently shift your gaze every few seconds between the interviewer's eyes and their mouth, forming a triangle. This makes your gaze appear engaged but not intimidating.</li>
                    <li><strong>Breaking Contact:</strong> It's natural to break eye contact. When you do, look to the side as if you are thinking. Looking down can be a submissive gesture, so avoid it when possible.</li>
                </ul>
            </GuideSection>
            
            <GuideSection sectionId="vocal-mastery" title="3. Vocal Mastery: The Sound of Authority">
                <p>How you say something is often more important than what you say. Your voice is a powerful tool for conveying confidence and credibility.</p>
                <h3>3.1. The Downward Inflection</h3>
                <p>The pitch of your voice at the end of a sentence is critical. An upward inflection (sounding like a question) signals uncertainty. A downward inflection signals a confident, declarative statement.</p>
                <blockquote><strong>Uncertain:</strong> "I have experience with React?" ↗</blockquote>
                <blockquote><strong>Confident:</strong> "I have experience with React." ↘</blockquote>
                <p>Practice ending your key statements with a clear, downward tone. This small change makes a massive difference in how your expertise is perceived.</p>
                
                <h3>3.2. Pacing and The Power of the Pause</h3>
                <p>Nervousness causes people to speak quickly. Deliberately slowing your pace of speech is one of the most effective ways to sound more authoritative and in control. It gives the impression that you are choosing your words carefully.</p>
                <ul>
                    <li><strong>Speak 20% Slower:</strong> In your next practice session, consciously try to speak slower than feels natural. It will likely sound perfectly paced to the listener.</li>
                    <li><strong>Embrace Silence:</strong> As mentioned before, a 2-3 second pause before answering a question is a power move. It shows you are thinking, not just reacting.</li>
                </ul>
                
                <h3>3.3. Vocal Resonance: Speaking from the Chest</h3>
                <p>A higher, thinner voice from the throat can sound strained and anxious. A deeper, more resonant voice from the chest (using your diaphragm) sounds warmer and more confident.</p>
                <p><strong>Quick Exercise:</strong> Place a hand on your chest and hum. Try to feel the vibration there. Now, try to speak from that same place. This lowers your vocal pitch naturally and adds a quality of calm authority to your voice.</p>
            </GuideSection>

            <GuideSection sectionId="strategy" title="4. Advanced Strategy: Controlling the Conversation">
                 <p>A successful interview isn't just about answering questions; it's about understanding the psychology of the conversation and subtly guiding its direction.</p>
                <h3>4.1. The Unspoken Rules of the Game</h3>
                <ol>
                    <li><strong>Never Appear Needy:</strong> Desperation is repellent; confidence is attractive. Approach with the mindset that you are offering valuable skills.</li>
                    <li><strong>Listen More Than You Speak:</strong> True listening is a sign of respect and intelligence. Pay close attention to understand the real question.</li>
                    <li><strong>Frame Your Truth Smartly:</strong> Honesty is crucial, but presentation is everything. Frame your experiences in a positive, professional, and forward-looking light.</li>
                </ol>
                <h3>4.2. Frame Control: Don't React, Reframe</h3>
                <p>In any conversation, there is a mental context or "frame." Your goal is to reject a negative frame and establish your own positive one. Don't react; reframe.</p>
                 <blockquote>Interviewer's Frame: "You don't have enough experience for this role."</blockquote>
                <p><strong>Weak Response (Accepting the Frame):</strong> "I know, but I will learn fast."</p>
                <p><strong>Strong Response (Reframing):</strong> "That's true, and that's also why I'm so excited about this opportunity. It challenges me to grow."</p>
            </GuideSection>

            <GuideSection sectionId="memorable" title="5. Leaving Your Mark: How to Be Memorable">
                <p>After a day of interviewing multiple candidates, most will blur together. Your final task is to make sure you are the one they remember positively.</p>
                <h3>5.1. The Story: Turning Facts into Feelings</h3>
                <p>Humans are wired to remember stories, not data points. To be memorable, frame your key experiences as simple, compelling narratives.</p>
                 <ol>
                    <li><strong>The Situation:</strong> Briefly set the scene.</li>
                    <li><strong>The Struggle:</strong> Explain the challenge you faced.</li>
                    <li><strong>The Lesson:</strong> Conclude with what you learned (most critical part).</li>
                </ol>
                <h3>5.2. The Pattern Breaker: Dare to Be Different</h3>
                <p>Most candidates give predictable, generic answers. To stand out, you must break that pattern with authenticity.</p>
                <blockquote>Standard Question: "Tell me about your strengths."</blockquote>
                <p><strong>Pattern Answer:</strong> "I am hard-working, punctual, and dedicated."</p>
                <p><strong>Pattern-Breaking Answer:</strong> "My real strength is that I stay calm when others panic. That's when I do my best work."</p>
            </GuideSection>

            <GuideSection sectionId="conclusion" title="6. Conclusion: The True Victory">
                 <p>Ultimately, "winning" an interview isn't just about getting an offer. The true victory is presenting your most authentic, confident self, regardless of the outcome. That self-knowledge and composure are the most valuable assets you can carry throughout your career, ensuring that even if you don't get this job, you are better prepared for every opportunity that follows.</p>
            </GuideSection>
        </div>
    );
};

export default PsychologyGuide;