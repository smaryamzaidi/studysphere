import React, { useState, useEffect, useRef } from 'react';
import { Upload, BookOpen, Brain, Award, Clock, Flame, MessageCircle, FileText, Layers, Mic, GitBranch, X, Play } from 'lucide-react';

const AiLearningPlatform = () => {
  // Core UI state
  const [currentView, setCurrentView] = useState<'dashboard'|'modeSelect'|'summary'|'flashcards'|'quiz'|'podcast'|'mindmap'>('dashboard');
  const [topicInput, setTopicInput] = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState('');

  // Session / timer
  const [sessionTimer, setSessionTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sessions, setSessions] = useState<Array<any>>([]);
  const [studyStreak, setStudyStreak] = useState(0);
  const [totalMinutesToday, setTotalMinutesToday] = useState(0);

  // Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{role:string, content:string, isLoading?:boolean}>>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Mode-specific state
  const [summaryContent, setSummaryContent] = useState('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  const [flashcards, setFlashcards] = useState<Array<{question:string, answer:string}>>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [isLoadingFlashcards, setIsLoadingFlashcards] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState<Array<any>>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);

  const [podcastScript, setPodcastScript] = useState('');
  const [isLoadingPodcast, setIsLoadingPodcast] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const [mindmapData, setMindmapData] = useState<any>(null);
  const [isLoadingMindmap, setIsLoadingMindmap] = useState(false);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Timer
  useEffect(() => {
    let interval: any;
    if (isTimerRunning) {
      interval = setInterval(() => setSessionTimer(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Load stored sessions (best-effort)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('learningSessions');
      if (stored) setSessions(JSON.parse(stored));
      const storedStreak = localStorage.getItem('studyStreak');
      if (storedStreak) setStudyStreak(parseInt(storedStreak, 10));
      const storedMinutes = localStorage.getItem('minutesToday');
      if (storedMinutes) setTotalMinutesToday(parseInt(storedMinutes, 10));
    } catch (e) {
      // ignore
    }
  }, []);

  const formatTime = (seconds:number) => {
    const mins = Math.floor(seconds/60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2,'0')}`;
  };

  const readFileContent = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(String(e.target?.result ?? ''));
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setCurrentTopic(file.name.replace(/\.[^/.]+$/, ''));
    try {
      const text = await readFileContent(file);
      setExtractedText(text);
      setCurrentView('modeSelect');
      setSessionTimer(0);
      setIsTimerRunning(true);
    } catch (err) {
      console.error(err);
      alert('Failed to read file. Try a text (.txt) file.');
    }
  };

  const handleTopicSubmit = () => {
    if (!topicInput.trim()) return;
    setCurrentTopic(topicInput.trim());
    setExtractedText(`Topic: ${topicInput.trim()}`);
    setCurrentView('modeSelect');
    setSessionTimer(0);
    setIsTimerRunning(true);
  };

  const saveSession = () => {
    const minutes = Math.floor(sessionTimer/60);
    const newSession = { id: Date.now(), topic: currentTopic, mode: currentView, duration: minutes, date: new Date().toISOString() };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    localStorage.setItem('learningSessions', JSON.stringify(updated));
    setIsTimerRunning(false);
    setTotalMinutesToday(prev => {
      const next = prev + minutes;
      localStorage.setItem('minutesToday', String(next));
      return next;
    });
    if (minutes >= 5) {
      const s = studyStreak + 1;
      setStudyStreak(s);
      localStorage.setItem('studyStreak', String(s));
    }
    setCurrentView('dashboard');
    setCurrentTopic('');
    setExtractedText('');
    setChatMessages([]);
    setSessionTimer(0);
  };

  // Minimal placeholder AI calls to keep file compileable; replace with real API calls if desired
  const generateSummary = async () => {
    setIsLoadingSummary(true);
    setSummaryContent('');
    try {
      // placeholder: summarise first 1000 chars
      const excerpt = extractedText ? extractedText.slice(0, 1000) : currentTopic;
      setSummaryContent(`Summary of ${currentTopic}: ${excerpt.slice(0, 400)}...`);
    } catch (e) {
      setSummaryContent(`Summary for ${currentTopic}`);
    } finally { setIsLoadingSummary(false); }
  };

  const generateFlashcards = async () => {
    setIsLoadingFlashcards(true);
    setFlashcards([]);
    try {
      setFlashcards([
        { question: `What is ${currentTopic}?`, answer: `${currentTopic} is an important topic.` },
        { question: `Why study ${currentTopic}?`, answer: `To build foundational knowledge.` }
      ]);
    } catch (e) {
      setFlashcards([]);
    } finally { setIsLoadingFlashcards(false); }
  };

  const generateQuiz = async () => {
    setIsLoadingQuiz(true);
    setQuizQuestions([]);
    try {
      setQuizQuestions([
        { question: `Why is ${currentTopic} important?`, options: ['A','B','C','D'], correctIndex: 0, explanation: 'Core principles.' }
      ]);
    } catch (e) {
      setQuizQuestions([]);
    } finally { setIsLoadingQuiz(false); }
  };

  const generatePodcast = async () => {
    setIsLoadingPodcast(true);
    setPodcastScript('');
    try {
      setPodcastScript(`Welcome to an episode about ${currentTopic}.\n\n${extractedText ? extractedText.slice(0,400) : 'Short intro.'}`);
    } catch (e) {
      setPodcastScript(`Intro to ${currentTopic}`);
    } finally { setIsLoadingPodcast(false); }
  };

  const speakText = () => {
    if (!('speechSynthesis' in window)) { alert('TTS not supported'); return; }
    if (isPlayingAudio) { window.speechSynthesis.cancel(); setIsPlayingAudio(false); return; }
    const u = new SpeechSynthesisUtterance(podcastScript || summaryContent || '');
    u.rate = 0.95;
    u.onend = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(u);
    setIsPlayingAudio(true);
  };

  const generateMindmap = async () => {
    setIsLoadingMindmap(true);
    setMindmapData(null);
    try {
      setMindmapData({ central: currentTopic || 'Topic', branches: [ { name: 'Core', subbranches: ['Idea 1','Idea 2'] } ] });
    } catch (e) {
      setMindmapData(null);
    } finally { setIsLoadingMindmap(false); }
  };

  // Mode selector
  const selectMode = (mode: typeof currentView) => {
    setCurrentView(mode);
    if (mode === 'summary') generateSummary();
    if (mode === 'flashcards') generateFlashcards();
    if (mode === 'quiz') generateQuiz();
    if (mode === 'podcast') generatePodcast();
    if (mode === 'mindmap') generateMindmap();
  };

  // Simple markdown-like formatter for chat/content
  const formatText = (text?: string) => {
    if (!text) return '';
    const safe = String(text)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
    return safe;
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userMessage = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'assistant', content: 'Thinking...', isLoading: true }]);
    // placeholder reply
    setTimeout(() => {
      setChatMessages(prev => prev.filter(m => !m.isLoading).concat({ role: 'assistant', content: `I can help you learn about ${currentTopic || 'this topic'}.` }));
    }, 700);
  };

  // Small UI components
  const AIChatTutor = () => (
    <>
      {!chatOpen ? (
        <button onClick={() => setChatOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow flex items-center justify-center z-50" style={{ background: 'linear-gradient(135deg,#7F6A93, #9DB5B2)' }}>
          <MessageCircle className="w-6 h-6 text-white" />
        </button>
      ) : (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow z-50 overflow-hidden" style={{ border: '2px solid #7F6A93' }}>
          <div className="p-3 flex items-center justify-between" style={{ background: 'linear-gradient(135deg,#7F6A93, #9DB5B2)' }}>
            <div className="flex items-center gap-2"><Brain className="w-4 h-4 text-white" /><div className="text-white font-semibold">AI Tutor</div></div>
            <button onClick={() => setChatOpen(false)} className="text-white"><X className="w-4 h-4" /></button>
          </div>
          <div className="h-64 overflow-y-auto p-3">
            {chatMessages.length === 0 ? (
              <div className="text-center text-sm text-gray-500">Ask about {currentTopic || 'a topic'}...</div>
            ) : (
              chatMessages.map((m, i) => (
                <div key={i} className={`mb-2 ${m.role === 'user'? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-2 rounded ${m.role === 'user'? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`} dangerouslySetInnerHTML={{ __html: formatText(m.content) }} />
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="p-3 border-t" style={{ borderColor: '#E6E6E6' }}>
            <div className="flex gap-2">
              <input value={chatInput} onChange={(e)=>setChatInput(e.target.value)} className="flex-1 px-3 py-2 rounded border" placeholder="Ask a question..." />
              <button onClick={sendChatMessage} className="px-3 py-2 rounded bg-indigo-600 text-white"><Play className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Top-level render
  if (currentView === 'dashboard') {
    return (
      <div className="min-h-screen" style={{ background: '#9DB5B2' }}>
        <header className="bg-white sticky top-0 p-4 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7F6A93,#A2C5AC)' }}><Brain className="w-6 h-6 text-white" /></div><h1 className="font-bold">LearnAI</h1></div>
            <div className="flex items-center gap-3">
              <div className="px-3 py-2 rounded-full" style={{ background: '#A2C5AC' }}><Flame className="w-4 h-4 text-white" /></div>
              <div className="px-3 py-2 rounded-full" style={{ background: '#7F6A93' }}><Clock className="w-4 h-4 text-white" /></div>
            </div>
          </div>
        </header>
        <main className="max-w-4xl mx-auto p-6">
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".txt" onChange={handleFileUpload} />
              <div className="bg-white p-6 rounded-2xl border-2 border-dashed text-center">
                <Upload className="mx-auto w-10 h-10 text-gray-400" />
                <div className="mt-2 font-semibold">Upload File</div>
                <div className="text-sm text-gray-500">Text files (.txt)</div>
              </div>
            </label>

            <div className="bg-white p-6 rounded-2xl border">
              <BookOpen className="w-8 h-8 text-indigo-700" />
              <h3 className="font-semibold mt-2">Enter Topic</h3>
              <input value={topicInput} onChange={(e)=>setTopicInput(e.target.value)} className="w-full mt-2 px-3 py-2 border rounded" placeholder="e.g., Quantum Mechanics" />
              <button onClick={handleTopicSubmit} className="mt-3 w-full py-2 rounded bg-indigo-600 text-white">Start Learning</button>
            </div>
          </div>

          <section>
            <h2 className="font-semibold mb-4">Recent Sessions</h2>
            {sessions.length === 0 ? (
              <div className="bg-white p-8 rounded">No sessions yet.</div>
            ) : (
              <div className="grid gap-3">
                {sessions.slice(0,6).map(s=> (
                  <div key={s.id} className="bg-white p-4 rounded shadow">{s.topic} - {s.duration}m</div>
                ))}
              </div>
            )}
          </section>
        </main>
        <AIChatTutor />
      </div>
    );
  }

  if (currentView === 'modeSelect') {
    const modes = [
      { id: 'summary', name: 'AI Summary', icon: FileText, desc: 'Get condensed explanations', color: '#7F6A93' },
      { id: 'flashcards', name: 'Flashcards', icon: Layers, desc: 'Practice with cards', color: '#9DB5B2' },
      { id: 'quiz', name: 'Quiz', icon: Award, desc: 'Test your knowledge', color: '#A2C5AC' },
      { id: 'podcast', name: 'Podcast', icon: Mic, desc: 'Listen to audio summary', color: '#878E99' },
      { id: 'mindmap', name: 'Mindmap', icon: GitBranch, desc: 'Visual concept map', color: '#7F6A93' }
    ];

    return (
      <div className="min-h-screen" style={{ background: '#9DB5B2' }}>
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 bg-white px-3 py-2 rounded-full mb-3">{formatTime(sessionTimer)}</div>
            <h1 className="text-2xl font-bold">{currentTopic}</h1>
            <p className="text-sm text-gray-600">Choose your learning mode</p>
          </div>

          <div className="grid gap-4 mb-6">
            {modes.map(mode => {
              const Icon = mode.icon as any;
              return (
                <button key={mode.id} onClick={() => selectMode(mode.id as any)} className="bg-white rounded-2xl p-4 text-left border-2" style={{ borderColor: mode.color }}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: mode.color }}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{mode.name}</h3>
                      <p className="text-sm text-gray-600">{mode.desc}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl p-6 border" style={{ borderColor: '#D3D5D4' }}>
            {currentView === 'summary' && (
              <div>
                <h3 className="font-semibold mb-2">AI Summary</h3>
                {isLoadingSummary ? <p>Generating summary...</p> : (
                  <div dangerouslySetInnerHTML={{ __html: formatText(summaryContent) }} />
                )}
              </div>
            )}

            {currentView === 'flashcards' && (
              <div>
                <h3 className="font-semibold mb-2">Flashcards</h3>
                {isLoadingFlashcards ? <p>Creating flashcards...</p> : (
                  flashcards.length === 0 ? <p>No flashcards yet.</p> : (
                    <div>
                      <div className="mb-2">{flashcards[currentCardIndex]?.question}</div>
                      <button onClick={() => setIsCardFlipped(f => !f)} className="mt-2 px-3 py-1 rounded" style={{ backgroundColor: '#7F6A93', color: 'white' }}>
                        {isCardFlipped ? 'Show Question' : 'Show Answer'}
                      </button>
                      {isCardFlipped && <div className="mt-3 p-3 bg-gray-50 rounded">{flashcards[currentCardIndex]?.answer}</div>}
                    </div>
                  )
                )}
              </div>
            )}

            {currentView === 'quiz' && (
              <div>
                <h3 className="font-semibold mb-2">Quiz</h3>
                {isLoadingQuiz ? <p>Preparing quiz...</p> : (
                  quizQuestions.length === 0 ? <p>No quiz available.</p> : (
                    <div>
                      <div className="mb-2">{quizQuestions[currentQuestionIndex]?.question}</div>
                      <div className="grid gap-2">
                        {quizQuestions[currentQuestionIndex]?.options?.map((opt:any, i:number) => (
                          <button key={i} onClick={() => setSelectedAnswer(i)} className={`text-left px-3 py-2 rounded ${selectedAnswer === i ? 'bg-gray-200' : 'bg-white'}`}>{opt}</button>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {currentView === 'podcast' && (
              <div>
                <h3 className="font-semibold mb-2">Podcast</h3>
                {isLoadingPodcast ? <p>Generating podcast script...</p> : (
                  <div>
                    <p className="mb-3 whitespace-pre-wrap">{podcastScript}</p>
                    <div className="flex gap-2">
                      <button onClick={speakText} className="px-3 py-2 rounded" style={{ backgroundColor: '#7F6A93', color: 'white' }}>{isPlayingAudio ? 'Stop' : 'Play'}</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentView === 'mindmap' && (
              <div>
                <h3 className="font-semibold mb-2">Mindmap</h3>
                {isLoadingMindmap ? <p>Building mindmap...</p> : (
                  mindmapData ? (
                    <div>
                      <h4 className="font-medium">{mindmapData.central}</h4>
                      <ul className="list-disc pl-5">
                        {mindmapData.branches?.map((b:any, idx:number) => (
                          <li key={idx}><strong>{b.name}:</strong> {Array.isArray(b.subbranches) ? b.subbranches.join(', ') : String(b.subbranches)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : <p>No mindmap data.</p>
                )}
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button onClick={saveSession} className="px-4 py-2 rounded" style={{ backgroundColor: '#7F6A93', color: 'white' }}>Save Session</button>
              <button onClick={() => { setCurrentView('dashboard'); setIsTimerRunning(false); }} className="px-4 py-2 rounded border" style={{ borderColor: '#D3D5D4' }}>Back</button>
            </div>
          </div>

          <AIChatTutor />
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow">Unknown view: {currentView}</div>
      <AIChatTutor />
    </div>
  );
};

export default AiLearningPlatform;
