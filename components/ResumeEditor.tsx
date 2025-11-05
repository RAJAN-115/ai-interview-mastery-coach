import React, { useState, useRef, useEffect } from 'react';
import { Phone, Mail, Linkedin, Github, Globe, Trash2, PlusCircle, Link as LinkIcon, Eye, EyeOff, Printer } from 'lucide-react';

// --- Helper Functions & Types ---

const initialResumeData = {
  name: 'Rajan Prajapati',
  title: 'C/C++ Programmer | MERN Stack Developer',
  contact: {
    phone: '+91-9545993850',
    email: 'rajanrp115@gmail.com',
    portfolio: 'rajansportfolio.vercel.app',
    linkedin: 'linkedin.com/in/rajanrp115',
    github: 'github.com/RAJAN-115',
  },
  education: [
    { id: 1, degree: 'Bachelor of Engineering in Computer Engineering', institution: 'Parvatibai Genba Moze College of Engineering, Pune University', years: '2020 - 2024', score: 'CGPA: 7.8/10' },
    { id: 2, degree: 'Higher Secondary Certificate (HSC)', institution: 'Utkarsha Madhyamik Vidyalaya And Junior College, Virar(W)', years: '2019 - 2020', score: 'Percentage: 73.2%' },
    { id: 3, degree: 'Secondary School Certificate (SSC)', institution: 'Annasaheb Vartak Smarak Vidyamandir School, Virar(E)', years: '2017 - 2018', score: 'Percentage: 85.4%' },
  ],
  skills: [
      { id: 1, category: 'Programming Languages', list: 'C, C++, Python' },
      { id: 2, category: 'Web Development', list: 'HTML, CSS, JavaScript, React.js, Node.js, Express.js, Next.js' },
      { id: 3, category: 'Database Technologies', list: 'MySQL, MongoDB' },
      { id: 4, category: 'Tools & Platforms', list: 'VS Code, GitHub, Cursor AI, Vercel, Render' },
      { id: 5, category: 'Soft Skills', list: 'Productivity, Logical Reasoning, Teamwork' },
  ],
  projects: [
    {
      id: 1,
      name: 'REST Countries API Web Application',
      tech: 'React, CSS, JavaScript',
      points: [
        'Built a React application that displays data for 250+ countries from the REST Countries API, with search and filtering capabilities that process queries in under 150ms.',
        'Created a theme system with light/dark mode that persists user preferences using localStorage, with 100% of returning users maintaining their selected theme.',
        'Achieved 90%+ scores in all Lighthouse categories (Performance, Accessibility, Best Practices, SEO) on both mobile and desktop audits.',
        'Deployed to Netlify with continuous integration, achieving 99.9% uptime and automated deployments that complete in under 2 minutes.',
      ],
      links: { github: 'https://github.com/RAJAN-115/RestCountryAPP', demo: 'https://restcountryapiapp.netlify.app' }
    },
    {
      id: 2,
      name: 'Job Application Tracker',
      tech: 'MERN Stack (MongoDB, Express, React, Node.js)',
      points: [
        'Built a MERN stack app to manage 100+ job applications, featuring real-time updates, search, and 99.9% data persistence via MongoDB Atlas.',
        'Built RESTful API with Node.js/Express, featuring 4 CRUD endpoints, 100% data validation, optimized for performance, and supporting up to 50 concurrent requests efficiently.',
        'Achieved 90+ Lighthouse scores on mobile/desktop for Performance, Accessibility, Best Practices, SEO, ensuring fast UX with Speed Index of 0.5s.',
        'Deployed with CI/CD using GitHub, Vercel (frontend), Render (backend), achieving 99.9% uptime, automated deployments completing in under 3 minutes.',
      ],
      links: { github: 'https://github.com/RAJAN-115/job-tracker', demo: 'https://job-tracker-frontend-rho.vercel.app' }
    },
    {
      id: 3,
      name: 'AI-Powered Personal Portfolio',
      tech: 'Next.js, Tailwind CSS',
      points: [
        'Engineered a modern AI-powered portfolio with Next.js and TypeScript, boosting performance with server components and image optimization to achieve 100 Google PageSpeed score.',
        'Built voice navigation and an AI chatbot using Web Speech API and OpenAI, increasing engagement by 65% and session time from 2 to 5 minutes.',
        'Designed responsive layouts with Tailwind CSS, following WCAG standards for a 95% accessibility score and full cross-device compatibility.',
        'Optimized SEO using Next.js metadata and structured data, improving organic search visibility by 40% and contact form inquiries by 35%.',
      ],
      links: { github: 'https://github.com/RAJAN-115/ai-portfolio-tidio-integration', demo: 'https://rajansportfolio.vercel.app' }
    }
  ],
  achievements: [
    { id: 1, text: 'Consistently maintained CGPA of 7.6+ throughout engineering studies.' },
    { id: 2, text: 'Solved 150+ algorithmic problems on GeeksforGeeks and LeetCode.' },
    { id: 3, text: 'Completed all SoloLearn tutorials and ranked in Jupiter League Leaderboard.' },
  ],
  certifications: [
    { id: 1, name: 'Advanced C++ - SimpliLearn | SkillUp', link: 'https://www.simplilearn.com/skillup-free-online-courses' },
    { id: 2, name: 'Web Development - Udemy', link: 'https://www.udemy.com/course/the-complete-web-development-bootcamp/' },
    { id: 3, name: 'Data Structures and Algorithms - YHills', link: '' },
    { id: 4, name: 'Python Beginners - Yonity', link: '' },
  ],
  coursework: [
    {id: 1, text: 'Data Structures and Algorithms'},
    {id: 2, text: 'Web Development'},
    {id: 3, text: 'Database Management Systems'},
    {id: 4, text: 'Object-Oriented Programming'},
    {id: 5, text: 'Artificial Intelligence'},
    {id: 6, text: 'Software Engineering'}
  ],
  extracurricular: [
    {id: 1, text: 'Demonstrated technical proficiency by customizing mobile devices with custom ROMs and modules, enhancing functionality and performance.'},
    {id: 2, text: 'Led a team in a competitive gaming event, showcasing leadership, strategic planning, and effective communication skills.'}
  ]
};

type ResumeData = typeof initialResumeData;
type ArrayKey = keyof { [K in keyof ResumeData as ResumeData[K] extends any[] ? K : never]: any };

const isValidUrl = (url: string) => {
    if (!url) return true; // Empty is not invalid
    // Simple regex for URL validation. It allows for domain-only links.
    try {
        const fullUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
        new URL(fullUrl);
        return true;
    } catch (e) {
        return false;
    }
};

// --- Editable Component ---
const Editable: React.FC<{
  children: React.ReactNode;
  onSave: (value: string) => void;
  initialValue: string;
  isLink?: boolean;
  multiline?: boolean;
  className?: string;
  previewMode: boolean;
}> = ({ children, onSave, initialValue, isLink = false, multiline = false, className = '', previewMode }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isUrlValid, setIsUrlValid] = useState(true);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
      if (isLink) {
          setIsUrlValid(isValidUrl(value));
      }
  }, [value, isLink]);

  const handleStartEditing = () => {
    if (previewMode) return;
    setIsEditing(true);
    setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, 0);
  };
  
  const handleSave = () => {
    if (isLink && !isUrlValid) return; // Don't save if URL is invalid
    onSave(value);
    setIsEditing(false);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setValue(initialValue);
      setIsEditing(false);
    }
  };
  
  const editingClass = isLink && !isUrlValid ? 'ring-2 ring-offset-1 ring-[var(--color-accent-secondary)]' : 'ring-2 ring-offset-1 ring-[var(--color-accent-primary)]';

  if (isEditing) {
    return (
      <div className="relative w-full">
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className={`bg-[var(--color-bg-hover)] p-1 rounded-md w-full resize-y ${editingClass} ${className}`}
            rows={Math.max(3, value.split('\n').length)}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className={`bg-[var(--color-bg-hover)] p-1 rounded-md w-full ${editingClass} ${className}`}
          />
        )}
        {isLink && !isUrlValid && <span className="absolute -bottom-5 left-0 text-xs text-[var(--color-accent-secondary)]">Invalid URL</span>}
      </div>
    );
  }

  const urlClass = isLink && !isUrlValid ? 'underline decoration-dashed decoration-[var(--color-accent-secondary)]' : '';

  return (
    <span onClick={handleStartEditing} className={`${!previewMode ? 'hover:bg-[var(--color-bg-hover)] p-1 -m-1 rounded-md cursor-pointer transition-colors' : ''} ${urlClass} ${className}`}>
      {initialValue ? children : <span className="text-gray-400 italic">Click to add...</span>}
    </span>
  );
};

// --- Main ResumeEditor Component ---
const ResumeEditor: React.FC<{ onDataChange: (data: ResumeData) => void }> = ({ onDataChange }) => {
    const [data, setData] = useState<ResumeData>(() => {
        try {
            const savedData = localStorage.getItem('resumeData');
            return savedData ? JSON.parse(savedData) : initialResumeData;
        } catch (e) {
            return initialResumeData;
        }
    });
    const [previewMode, setPreviewMode] = useState(false);

    useEffect(() => {
      onDataChange(data);
      localStorage.setItem('resumeData', JSON.stringify(data));
    }, [data, onDataChange]);

    const handleUpdate = <K extends ArrayKey>(section: K, index: number, field: keyof ResumeData[K][number], value: any) => {
        setData(prev => ({...prev, [section]: (prev[section] as any[]).map((item, i) => i === index ? { ...item, [field]: value } : item) }));
    };
    
    const handleProjectLinkUpdate = (projectIndex: number, linkType: 'github' | 'demo', value: string) => {
        setData(prev => ({ ...prev, projects: prev.projects.map((p, i) => i === projectIndex ? { ...p, links: { ...p.links, [linkType]: value } } : p) }));
    };

    const handleSimpleUpdate = (field: keyof ResumeData, value: string) => {
        setData(prev => ({ ...prev, [field]: value }));
    };

    const handleContactUpdate = (field: keyof ResumeData['contact'], value: string) => {
         setData(prev => ({ ...prev, contact: { ...prev.contact, [field]: value } }));
    };

    const handleAddItem = (section: ArrayKey) => {
        const newItem: any = { id: Date.now() };
        if (section === 'education') { newItem.degree = 'New Degree'; newItem.institution = 'Institution'; newItem.years = 'Year'; newItem.score = 'Score'; }
        else if (section === 'skills') { newItem.category = 'New Category'; newItem.list = 'Skill, Skill, Skill'; }
        else if (section === 'projects') { newItem.name = 'New Project'; newItem.tech = 'Tech Stack'; newItem.points = ['Description point 1.']; newItem.links = { github: '', demo: '' }; }
        else if (section === 'certifications') { newItem.name = 'New Certification'; newItem.link = ''; }
        else newItem.text = 'New Item';
        setData(prev => ({ ...prev, [section]: [...(prev[section] as any[]), newItem] }));
    };

    const handleRemoveItem = (section: ArrayKey, id: number) => {
         setData(prev => ({ ...prev, [section]: (prev[section] as any[]).filter(item => item.id !== id) }));
    };
    
    const withHttp = (url: string) => url && !/^(https?:\/\/|mailto:|tel:)/i.test(url) ? `https://${url}` : url;
    
    const handlePrint = () => {
        // Enter preview mode for a clean print, then trigger print
        const wasInEditMode = !previewMode;
        if (wasInEditMode) {
            setPreviewMode(true);
        }
        
        setTimeout(() => {
            window.print();
            if (wasInEditMode) {
                // Revert to edit mode after print dialog closes
                setPreviewMode(false);
            }
        }, 100); // Small delay to allow state to update
    };

    const renderContactLink = (type: 'phone' | 'email' | 'linkedin' | 'github' | 'portfolio', Icon: React.ElementType) => {
        const value = data.contact[type];
        const href = type === 'phone' ? `tel:${value}` : type === 'email' ? `mailto:${value}` : withHttp(value);
        return (
            <a href={previewMode && isValidUrl(value) ? href : undefined} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1.5 ${previewMode ? 'hover:text-[var(--color-accent-primary)]' : ''} transition-colors`}>
                <Icon size={14} />
                <Editable onSave={val => handleContactUpdate(type, val)} initialValue={value} isLink={type !== 'phone'} previewMode={previewMode}>
                    {value}
                </Editable>
            </a>
        );
    };

    return (
        <div className="content-card p-4 sm:p-8 font-serif relative printable-resume">
            <div className="absolute top-4 right-4 flex items-center gap-4 non-printable">
                <button onClick={handlePrint} className="flex items-center gap-2 text-sm font-semibold hover:text-[var(--color-accent-primary)]">
                    <Printer size={16}/> Print to PDF
                </button>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{previewMode ? 'Preview' : 'Edit'}</span>
                    <label className="inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={previewMode} onChange={() => setPreviewMode(!previewMode)} className="sr-only peer" />
                      <div className="relative w-11 h-6 bg-[var(--color-bg-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent-success)]"></div>
                    </label>
                </div>
            </div>
            {/* Header */}
            <header className="text-center mb-8 border-b border-[var(--color-border-primary)] pb-6">
                <h1 className="text-4xl font-bold">
                    <Editable onSave={val => handleSimpleUpdate('name', val)} initialValue={data.name} previewMode={previewMode}>{data.name}</Editable>
                </h1>
                <p className="text-lg mt-1 text-[var(--color-text-secondary)]">
                    <Editable onSave={val => handleSimpleUpdate('title', val)} initialValue={data.title} previewMode={previewMode}>{data.title}</Editable>
                </p>
                <div className="flex justify-center items-center gap-x-4 gap-y-2 mt-4 text-sm flex-wrap text-[var(--color-text-secondary)]">
                    {renderContactLink('phone', Phone)}
                    {renderContactLink('email', Mail)}
                    {renderContactLink('linkedin', Linkedin)}
                    {renderContactLink('github', Github)}
                    {renderContactLink('portfolio', Globe)}
                </div>
            </header>

            <main className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <Section title="Projects" onAdd={() => handleAddItem('projects')} previewMode={previewMode}>
                        {data.projects.map((p, pIndex) => (
                           <div key={p.id} className="mb-6 relative group/section">
                                <h3 className="text-lg font-bold"><Editable onSave={val => handleUpdate('projects', pIndex, 'name', val)} initialValue={p.name} previewMode={previewMode}>{p.name}</Editable></h3>
                               <p className="text-sm italic text-[var(--color-text-secondary)] mb-2"><Editable onSave={val => handleUpdate('projects', pIndex, 'tech', val)} initialValue={p.tech} previewMode={previewMode}>{p.tech}</Editable></p>
                               <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--color-text-secondary)]">
                                    {p.points.map((point, ptIndex) => (
                                        <li key={ptIndex}>
                                            <Editable onSave={val => { const newPoints = [...p.points]; newPoints[ptIndex] = val; handleUpdate('projects', pIndex, 'points', newPoints); }} initialValue={point} multiline previewMode={previewMode}>{point}</Editable>
                                        </li>
                                    ))}
                               </ul>
                                <div className="flex items-center gap-4 mt-2 text-sm text-[var(--color-text-secondary)]">
                                    <a href={previewMode && isValidUrl(p.links.github) ? withHttp(p.links.github) : undefined} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1 ${previewMode ? 'hover:text-[var(--color-accent-primary)]' : ''} transition-colors`}><Github size={14}/> <Editable onSave={val => handleProjectLinkUpdate(pIndex, 'github', val)} initialValue={p.links.github} isLink previewMode={previewMode}>{p.links.github || 'GitHub'}</Editable></a>
                                    <a href={previewMode && isValidUrl(p.links.demo) ? withHttp(p.links.demo) : undefined} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1 ${previewMode ? 'hover:text-[var(--color-accent-primary)]' : ''} transition-colors`}><LinkIcon size={14}/> <Editable onSave={val => handleProjectLinkUpdate(pIndex, 'demo', val)} initialValue={p.links.demo} isLink previewMode={previewMode}>{p.links.demo || 'Live Demo'}</Editable></a>
                                </div>
                                {!previewMode && <button onClick={() => handleRemoveItem('projects', p.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                           </div>
                        ))}
                    </Section>
                </div>
                
                <div className="md:col-span-1 space-y-6">
                    <Section title="Education" onAdd={() => handleAddItem('education')} previewMode={previewMode}>
                        {data.education.map((e, index) => (
                            <div key={e.id} className="mb-4 relative group/section">
                                <h4 className="font-bold"><Editable onSave={val => handleUpdate('education', index, 'degree', val)} initialValue={e.degree} previewMode={previewMode}>{e.degree}</Editable></h4>
                                <p className="text-sm text-[var(--color-text-secondary)]"><Editable onSave={val => handleUpdate('education', index, 'institution', val)} initialValue={e.institution} previewMode={previewMode}>{e.institution}</Editable></p>
                                <p className="text-sm text-[var(--color-text-secondary)]"><Editable onSave={val => handleUpdate('education', index, 'years', val)} initialValue={e.years} previewMode={previewMode}>{e.years}</Editable> | <Editable onSave={val => handleUpdate('education', index, 'score', val)} initialValue={e.score} previewMode={previewMode}>{e.score}</Editable></p>
                                {!previewMode && <button onClick={() => handleRemoveItem('education', e.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                            </div>
                        ))}
                    </Section>

                    <Section title="Skills" onAdd={() => handleAddItem('skills')} previewMode={previewMode}>
                        {data.skills.map((s, index) => (
                           <div key={s.id} className="text-sm mb-2 relative group/section text-[var(--color-text-secondary)]">
                               <strong className="text-[var(--color-text-primary)]"><Editable onSave={val => handleUpdate('skills', index, 'category', val)} initialValue={s.category} previewMode={previewMode}>{s.category}</Editable>:</strong> <Editable onSave={val => handleUpdate('skills', index, 'list', val)} initialValue={s.list} previewMode={previewMode}>{s.list}</Editable>
                               {!previewMode && <button onClick={() => handleRemoveItem('skills', s.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                           </div>
                        ))}
                    </Section>

                    <Section title="Achievements" onAdd={() => handleAddItem('achievements')} previewMode={previewMode}>
                        <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--color-text-secondary)]">
                           {data.achievements.map((a, index) => (
                                <li key={a.id} className="relative group/section">
                                    <Editable onSave={val => handleUpdate('achievements', index, 'text', val)} initialValue={a.text} previewMode={previewMode}>{a.text}</Editable>
                                    {!previewMode && <button onClick={() => handleRemoveItem('achievements', a.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                                </li>
                           ))}
                        </ul>
                    </Section>

                    <Section title="Certifications" onAdd={() => handleAddItem('certifications')} previewMode={previewMode}>
                         <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--color-text-secondary)]">
                           {data.certifications.map((c, index) => (
                                <li key={c.id} className="relative group/section">
                                    {c.link && isValidUrl(c.link) ? (
                                        <a href={previewMode ? withHttp(c.link) : undefined} target="_blank" rel="noopener noreferrer" className={`group/link flex items-center gap-1 ${previewMode ? 'hover:text-[var(--color-accent-primary)]' : ''}`}>
                                            <Editable onSave={val => handleUpdate('certifications', index, 'name', val)} initialValue={c.name} previewMode={previewMode}>{c.name}</Editable>
                                            <Editable onSave={val => handleUpdate('certifications', index, 'link', val)} initialValue={c.link} isLink previewMode={previewMode}><LinkIcon size={12} className="opacity-50 group-hover/link:opacity-100" /></Editable>
                                        </a>
                                    ) : (
                                        <>
                                            <Editable onSave={val => handleUpdate('certifications', index, 'name', val)} initialValue={c.name} previewMode={previewMode}>{c.name}</Editable>
                                            {!previewMode && <Editable onSave={val => handleUpdate('certifications', index, 'link', val)} initialValue={c.link} isLink previewMode={previewMode}><span className="text-xs italic text-[var(--color-text-secondary)] ml-2"> (add link)</span></Editable>}
                                        </>
                                    )}
                                    {!previewMode && <button onClick={() => handleRemoveItem('certifications', c.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                                </li>
                           ))}
                        </ul>
                    </Section>
                     
                    <Section title="Relevant Coursework" onAdd={() => handleAddItem('coursework')} previewMode={previewMode}>
                        <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--color-text-secondary)]">
                           {data.coursework.map((c, index) => (
                                <li key={c.id} className="relative group/section">
                                    <Editable onSave={val => handleUpdate('coursework', index, 'text', val)} initialValue={c.text} previewMode={previewMode}>{c.text}</Editable>
                                    {!previewMode && <button onClick={() => handleRemoveItem('coursework', c.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                                </li>
                           ))}
                        </ul>
                    </Section>
                    
                    <Section title="Extracurricular" onAdd={() => handleAddItem('extracurricular')} previewMode={previewMode}>
                        <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--color-text-secondary)]">
                           {data.extracurricular.map((e, index) => (
                                <li key={e.id} className="relative group/section">
                                    <Editable onSave={val => handleUpdate('extracurricular', index, 'text', val)} initialValue={e.text} multiline previewMode={previewMode}>{e.text}</Editable>
                                    {!previewMode && <button onClick={() => handleRemoveItem('extracurricular', e.id)} className="absolute top-0 right-0 text-[var(--color-text-secondary)] hover:text-red-500 opacity-0 group-hover/section:opacity-100 transition-opacity non-printable"><Trash2 size={16} /></button>}
                                </li>
                           ))}
                        </ul>
                    </Section>
                </div>
            </main>
        </div>
    );
};

const Section: React.FC<{title: string; children: React.ReactNode; onAdd?: () => void; previewMode: boolean}> = ({title, children, onAdd, previewMode}) => (
    <div>
        <div className="flex justify-between items-center mb-3 non-printable">
            <h2 className="text-xl font-bold border-b-2 border-current pb-1">{title}</h2>
            {!previewMode && onAdd && <button onClick={onAdd} className="hover:text-[var(--color-accent-primary)] transition-colors"><PlusCircle size={18} /></button>}
        </div>
        <div className="printable-section-title hidden print:block text-xl font-bold text-black border-b-2 border-black pb-1 mb-3">{title}</div>
        {children}
    </div>
);

export default ResumeEditor;