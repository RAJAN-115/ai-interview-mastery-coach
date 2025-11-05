import type { CorePrinciple, InterviewTimelineItem, InterviewPhase, CommonQuestion, EmergencyPhrase, Mistake } from './types';

export const corePrinciples: CorePrinciple[] = [
  { title: "1. Anchor First", what: "Lead with your strongest point (metric, skill, achievement) in first 30 seconds", why: "Brain remembers first impression → Halo Effect colors entire conversation" },
  { title: "2. Mirror & Lead", what: "Copy their words/pace for 20 seconds → then guide conversation your way", why: "Similarity = trust → When they feel understood, they follow your lead" },
  { title: "3. Strategic Silence", what: "Pause 2-3 seconds after making key points", why: "Silence = discomfort → They fill it by accepting your point → You gain power" },
  { title: "4. Presupposition Framing", what: "Ask 'Does that answer your question?' instead of waiting", why: "Assumes you DID answer well → Plants idea in their mind → Confirmation bias" },
  { title: "5. Scarcity Signal", what: "'I'm selective about companies' + specific reason", why: "Scarcity = value → You're desirable, not desperate → Power flip" }
];

export const interviewTimeline: InterviewTimelineItem[] = [
  { time: "0:00 - 0:02", title: "Greeting & Introduction", script: { them: "'Hello, is this [Name]?'", you: "'Yes, good morning/afternoon! This is [Name] speaking. Thank you for calling, [Their Name].'" }, psychology: "Name repetition = Familiarity bias. Smile → voice warmth → likability." },
  { time: "0:02 - 0:05", title: "Small Talk & Ice Breaking", script: { them: "'How are you today?'", you: "'I am doing well, thank you for asking! Yes, I am in a quiet place, ready for our conversation.'" }, psychology: "Brief + positive = professional boundaries. 'Ready' signals preparation." },
  { time: "0:05 - 0:08", title: "Tell Me About Yourself", script: { them: "'Tell me about yourself.'", you: "[Use your practiced 45-second script] 'I am [Name], currently [role]. In my recent project I [achievement with number]...'" }, psychology: "Metric anchor first → Competence halo. Pause creates anticipation." },
  { time: "0:08 - 0:20", title: "Main Interview Questions", psychology: "2-second pause → thoughtfulness. 'Does that answer' → embedded command.", details: ["Pause 2 seconds", "Use STAR if needed", "Keep answer 30-60 seconds", "End with 'Does that answer your question?'", "Mirror keywords they use"] },
  { time: "0:20 - 0:26", title: "Your Questions to Interviewer", script: { them: "'Do you have questions?'", you: "'Yes, two questions. First, what does success look like in this role in first 90 days?'... 'Second, what is the biggest challenge your team faces?'" }, psychology: "TWO questions → strategic. Questions flip power: you evaluate THEM." },
  { time: "0:26 - 0:28", title: "Salary Discussion", script: { them: "'What are your salary expectations?'", you: "'Based on my research..., I am looking at [X-Y range]. ... May I ask what budget range you have for this position?'" }, psychology: "State your range FIRST → anchoring bias. Flip question back → intel gathering." },
  { time: "0:28 - 0:30", title: "Closing & Next Steps", script: { you: "'Thank you so much for your time, [Name]. This conversation confirmed my interest... What are the next steps?'" }, psychology: "Personalization + active listening proof. Create urgency." }
];

export const interviewPhases: InterviewPhase[] = [
    { phase: "PHASE 1: PRE-CALL PREPARATION", action: "Power Pose (2 mins)", whatToDo: "Stand in 'Superman pose' (chest out, hands on hips)", darkPsychologyAngle: "Body → Mind hack: Physical confidence posture FORCES brain to release cortisol-reducing chemicals", simplePhrases: "Practice: 'Good morning sir/ma'am. This is [Name]. Thank you for this opportunity.'" },
    { phase: "PHASE 2: OPENING", action: "Professional Greeting", whatToDo: "Answer: 'Good morning/afternoon, this is [Your Name]. Thank you for calling.'", darkPsychologyAngle: "Professional + grateful tone = Respect + eagerness", simplePhrases: "'Hello, this is [Name]. Thank you for this opportunity, [Their Name].'" },
    { phase: "PHASE 3: ANSWERING QUESTIONS", action: "STAR Method Responses", whatToDo: "Situation→Task→Action→Result. 'In my last role... Result was 25% improvement.'", darkPsychologyAngle: "Structured answer = Competent thinking.", simplePhrases: "'In my previous role, I was responsible for X. I achieved Y result.'" },
    { phase: "PHASE 4: PSYCHOLOGICAL TACTICS", action: "Voice Control", whatToDo: "Deep, calm, slower tone = authority. Smile = warmth in voice. Stand = energy in speech", darkPsychologyAngle: "Voice tone triggers primal brain: Deep/slow = leader, High/fast = follower", simplePhrases: "Stand up, take deep breath, speak from chest, smile while talking" },
    { phase: "PHASE 5: CLOSING", action: "Pre-Close Question", whatToDo: "Ask: 'Is there anything about my background that concerns you? I'd like to address it now.'", darkPsychologyAngle: "Addresses hidden objections HEAD-ON = Confidence + removes their doubts", simplePhrases: "'Do you have any concerns about my background? I am happy to discuss.'" },
    { phase: "PHASE 6: POST-CALL", action: "Thank You Email", whatToDo: "Send within 2 hours. Subject: 'Thank you - [Your Name] - [Position]'. Mention 1 specific topic.", darkPsychologyAngle: "Speed = Enthusiasm. Specific detail = 'They paid attention'", simplePhrases: "Email: 'Dear [Name], Thank you for the interview today...'" }
];

export const commonQuestions: CommonQuestion[] = [
    { question: "Tell me about yourself", script: "Hello, I am [Name]. Currently I work as [your role]. In my last project, I achieved [one result with number]. I have [X years] experience in [your field]. I am good at [2-3 skills]. I am excited about this opportunity because it matches my skills.", tactic: "Anchor with METRIC first → Frame as achiever, not just worker.", practice: "Practice saying this OUT LOUD 10 times. Record yourself. Listen. Improve. Time yourself: 30-45 seconds maximum." },
    { question: "Why do you want this job?", script: "I researched your company and I am impressed by [one specific thing]. This role matches my skills in [mention skill]. I believe I can contribute to [company goal]. I am looking for a company where I can grow, and your company provides that opportunity.", tactic: "Research mention → Shows preparation (Halo Effect). Use 'contribute' and 'grow' → Win-win framing (not just taking).", practice: "Research company for 15 mins before call. Find ONE specific thing (product, award, news). Mention it naturally." },
    { question: "What are your strengths?", script: "My biggest strength is [choose one: problem-solving / quick learning / teamwork]. For example, in my previous role, I [specific example with result]. My manager often praised me for [quality]. This strength will help me succeed in this role.", tactic: "One strength only (focus) + concrete example + third-party validation ('manager praised') → Social proof + Authority.", practice: "Write your strength + example on paper. Practice until you can say it WITHOUT reading. Smile while saying it." },
    { question: "What are your weaknesses?", script: "Earlier, I used to struggle with public speaking. I'm working on it by practicing more and getting feedback. I'm much more comfortable now presenting to small teams and I'm actively working on improving my confidence for larger audiences.", tactic: "Turn weakness into strength story. Shows self-awareness + growth mindset. Public speaking is a common and relatable weakness.", practice: "Practice this story. Make sure it sounds genuine. Keep it short (20 seconds max)." },
    { question: "Why should we hire you?", script: "You should hire me because I bring [skill 1] and [skill 2] which are required for this role. In my last position, I [achievement with metric]. I am a fast learner and I work well in teams. I am confident I can deliver results for your company.", tactic: "Triple impact: Skills match + Past proof + Future confidence. 'I am confident' → Assertion creates belief.", practice: "Memorize your top achievement with number. Practice saying the number clearly and confidently." },
    { question: "What are some of the tougher problems you've dealt with?", script: "While building my portfolio, my initial attempts to integrate an AI chatbot failed due to API incompatibility. I researched multiple alternatives, tested them in a dev environment, and successfully integrated a solution that enhanced user engagement. This taught me the importance of thorough research and persistence.", tactic: "Uses the STAR method (Situation, Task, Action, Result) to provide a concrete, technical example of problem-solving and resilience.", practice: "Prepare one or two stories about a technical or personal challenge you overcame. Structure it using the STAR method." },
    { question: "Do you think AI will replace your job?", script: "I see AI as a powerful assistant, not a replacement. Tools like GitHub Copilot are already making us more productive. However, AI still needs human developers for business requirements, architectural decisions, and complex problem-solving. I believe developers who learn to work with AI will become even more valuable.", tactic: "Shows a forward-thinking, adaptable mindset. You understand both the potential and limitations of AI.", practice: "Be ready to mention an AI tool you've used or are learning. Frame it as a productivity enhancer." },
    { question: "Where do you see yourself in 5 years?", script: "In five years, I see myself growing within this company, taking on more responsibilities, and contributing to its success. I aim to develop my skills further, take on challenging projects, and be in a role where I can make a significant impact.", tactic: "Shows long-term commitment and ambition without sounding arrogant. Aligns your growth with the company's growth.", practice: "Tailor this answer by looking at the company's career progression paths if possible." },
    { question: "What are your salary expectations?", script: "Based on my research for MERN stack roles and considering my skills, I'm looking for a base salary in the range of [X to Y]. I'm open to discussing the complete compensation package, including learning and growth opportunities. What is the budget for this position?", tactic: "Research-based range (professional) + Flexibility (collaborative) + Turn question back → Negotiation starts here.", practice: "Research salary ranges on Glassdoor/LinkedIn for your location and experience level BEFORE the interview." },
    { question: "Do you have any questions for us?", script: "Yes, I have two questions. First, what does success look like for this role in the first 90 days? Second, what are the biggest challenges your team is currently facing? [Listen to their answer and respond positively]", tactic: "TWO strategic questions (not zero, not five). Both show strategic thinking.", practice: "Prepare 3-4 questions in advance. Pick the best two based on the conversation flow." },
    {
        question: "Tell me about a time you had a conflict with a coworker and how you resolved it.",
        script: "In a previous project, a colleague and I had different ideas about the best technical approach. I scheduled a one-on-one meeting where I first listened to understand their perspective fully. We then listed the pros and cons of each approach against the project goals and collaboratively decided on a hybrid solution that incorporated the best parts of both our ideas. The result was a stronger final product and a better working relationship.",
        tactic: "Demonstrates conflict resolution, active listening, and a focus on project success over personal ego. Uses the Situation-Action-Result structure.",
        practice: "Think of a real disagreement, even a small one. Practice explaining your thought process for resolving it, focusing on mutual respect and a positive outcome."
    },
    {
        question: "Describe a time you had to learn something new quickly for a project.",
        script: "On the 'Job Application Tracker' project, we needed to implement a new charting library I hadn't used before. I dedicated an evening to reading the official documentation, built a small prototype to understand its core concepts, and had a basic version integrated by the next day. This taught me to rely on documentation and hands-on practice for rapid learning.",
        tactic: "Shows initiative, adaptability, and a concrete learning process (documentation -> prototype -> implementation). Links the learning to a specific project from the resume.",
        practice: "Recall a new tool, language, or framework you learned. Outline the steps you took. Practice telling this story in under 45 seconds."
    },
    {
        question: "How do you handle pressure or tight deadlines?",
        script: "I handle pressure by focusing on prioritization and clear communication. For example, when facing a tight deadline, I break down the task into smaller, manageable steps, identifying the most critical parts first. I also provide regular, brief updates to my manager so there are no surprises. This approach helps me stay calm and focused on making steady progress.",
        tactic: "Provides a specific strategy (prioritization, communication) rather than a vague claim like 'I work well under pressure.' Shows maturity and a proactive approach to managing stress.",
        practice: "Think about a stressful project. What specific actions did you take to manage it? Practice explaining your system for handling pressure."
    },
    {
        question: "Tell me about a time you failed or made a mistake.",
        script: "In an early version of a personal project, I pushed a bug to the main branch that caused a minor feature to break. I immediately identified the issue using version control history, reverted the change, and then wrote a small unit test to prevent a similar bug in the future. I learned the importance of more thorough testing, even on small changes.",
        tactic: "Shows ownership, problem-solving skills, and a commitment to learning from mistakes. The key is to focus on the lesson learned, not the failure itself.",
        practice: "Choose a small, real mistake. Focus your story on the *resolution* and the *lesson*. Practice saying it without making excuses."
    },
    {
        question: "How do you stay updated with the latest technologies in software development?",
        script: "I have a multi-pronged approach. I follow a few key tech blogs like Smashing Magazine and CSS-Tricks, I listen to podcasts like Syntax.fm, and I dedicate a few hours each weekend to a small personal project where I can experiment with new libraries or frameworks I've heard about. This combination of theory and practice helps me stay current.",
        tactic: "Demonstrates genuine passion and a proactive, structured approach to continuous learning. Naming specific resources makes the answer more credible and impressive.",
        practice: "List 2-3 real resources you use (blogs, YouTube channels, podcasts). Practice explaining how you balance learning with practical application."
    }
];

export const emergencyPhrases: EmergencyPhrase[] = [
    { situation: "Didn't understand question", whatToSay: "'I'm sorry, could you please repeat that? I want to make sure I understand correctly.'", whyItWorks: "Honesty > faking. Shows good communication." },
    { situation: "Need thinking time", whatToSay: "'That's a great question. Let me think for a moment...'", whyItWorks: "Buys time, shows thoughtfulness." },
    { situation: "Made a mistake", whatToSay: "'I apologize, I think I made an error. Let me correct that...'", whyItWorks: "Integrity signal, better than defending wrong answer." },
    { situation: "Awkward silence", whatToSay: "'Does that fully answer your question, or would you like me to elaborate?'", whyItWorks: "Breaks silence, gets feedback, shows engagement." }
];

export const mistakes: Mistake[] = [
    { dont: "Memorize full sentences (sounds robotic)", do: "Prepare bullet points and practice naturally" },
    { dont: "Badmouth previous employer/college", do: "Frame everything positively" },
    { dont: "Lie about skills/experience", do: "Show transferable knowledge and learning ability" },
    { dont: "Say 'I don't know' and stop", do: "Say 'I haven't worked with that, but I can learn quickly because...'" },
    { dont: "Speak too fast (signals nervousness)", do: "Speak 20% slower than normal (signals confidence)" },
    { dont: "Ask zero questions or generic questions", do: "Ask 2 strategic questions about role success and challenges" }
];