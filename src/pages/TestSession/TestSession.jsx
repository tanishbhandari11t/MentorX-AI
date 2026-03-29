import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudy } from '../../context/StudyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, ChevronRight, Clock, Target, 
  CheckCircle2, AlertCircle, Award, Brain,
  Zap, ArrowRight, Home, Info, Lightbulb, X
} from 'lucide-react';
import { toast } from 'react-toastify';
import { GlowCard } from '../../components/ui/spotlight-card';

const TestSession = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { tests, updateTest, increaseMastery, topics } = useStudy();
  
  const test = tests.find(t => t.id === testId);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(test?.timeLimit ? test.timeLimit * 60 : 0);
  const [testComplete, setTestComplete] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!test) {
      toast.error("Protocol Error: Assessment Data Inaccessible.");
      navigate('/dashboard');
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [test]);

  if (!test) return null;

  const currentQuestion = test.questions[currentIdx];
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (answer) => {
    if (showExplanation) return;
    setUserAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));
  };

  const handleFinish = () => {
    clearInterval(timerRef.current);
    let correct = 0;
    test.questions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) correct++;
    });
    const percentage = Math.round((correct / test.questions.length) * 100);
    updateTest(testId, { status: 'completed', score: percentage, completedAt: new Date().toISOString(), userAnswers });
    if (percentage > 50) {
      const bonus = Math.round(percentage / 10);
      topics.forEach(t => { if (test.topics.includes(t.name)) increaseMastery(t.id, bonus); });
      toast.success(`Mastery Synchronized. Gain: +${bonus}%`);
    }
    setTestComplete(true);
  };

  const answeredCount = Object.keys(userAnswers).length;
  const unansweredCount = test.questions.length - answeredCount;

  if (testComplete) {
    const score = tests.find(t => t.id === testId)?.score || 0;
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto py-20 text-center space-y-12 h-screen flex flex-col justify-center px-6">
         <div className="relative inline-block mx-auto mb-8">
            <div className="absolute inset-0 bg-primary-light/20 blur-3xl rounded-full" />
            <Award size={120} className="text-primary-light relative z-10 mx-auto" />
         </div>
         <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase">Protocol <span className="text-primary-light">Finalized</span></h1>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <GlowCard customSize={true} className="p-8 border border-white/5 bg-white/5 h-auto">
                <div className="text-[10px] text-gray-500 font-bold uppercase mb-4 tracking-widest">Accuracy</div>
                <div className="text-4xl font-black text-white italic">{score}%</div>
            </GlowCard>
            <GlowCard customSize={true} className="p-8 border border-white/5 bg-white/5 h-auto">
                <div className="text-[10px] text-gray-500 font-bold uppercase mb-4 tracking-widest">Correct</div>
                <div className="text-4xl font-black text-green-500 italic">{Math.round((score/100)*test.questions.length)}</div>
            </GlowCard>
            <GlowCard customSize={true} className="p-8 border border-white/5 bg-white/5 h-auto">
                <div className="text-[10px] text-gray-500 font-bold uppercase mb-4 tracking-widest">Status</div>
                <div className="text-4xl font-black text-primary-light italic">{score >= 80 ? 'MASTERED' : score >= 50 ? 'STABLE' : 'CRITICAL'}</div>
            </GlowCard>
         </div>
         <div className="flex justify-center gap-6 pt-10">
            <button onClick={() => navigate('/dashboard')} className="px-10 py-4 bg-white/5 text-white font-bold tracking-[2px] rounded-xl border border-white/10 hover:bg-white/10 transition-all uppercase">Dashboard</button>
            <button onClick={() => navigate('/nebula')} className="px-10 py-4 bg-primary-dark text-white font-bold tracking-[2px] rounded-xl border border-primary-light/30 hover:bg-primary-light hover:text-black transition-all shadow-2xl uppercase">View Galaxy</button>
         </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col bg-[#050508] overflow-hidden">
      {/* Top Header */}
      <header className="flex justify-between items-center px-8 py-4 bg-black/40 border-b border-white/5 z-20">
         <div className="flex items-center gap-8 text-white">
            <div className="text-[10px] text-gray-500 font-black uppercase tracking-[2px]">Assessment Vector</div>
            <div className="flex gap-4">
               {test.topics.map((t, idx) => (
                 <div key={idx} className={`px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${idx === 0 ? 'bg-primary-dark text-white border border-primary-light/30' : 'bg-white/5 text-gray-500'}`}>
                   {t}
                 </div>
               ))}
            </div>
         </div>
         <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 px-6 py-2 bg-black/60 border border-white/5 rounded-xl">
               <Clock size={16} className="text-primary-light" />
               <span className="font-mono text-xl font-bold text-white tracking-widest">{formatTime(timeLeft)}</span>
            </div>
         </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Pane - Question Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-white/5">
          <div className="flex-1 overflow-y-auto p-12 scrollbar-hide">
             <div className="max-w-4xl space-y-12">
                <div className="space-y-6">
                   <h3 className="text-[11px] font-black text-primary-light uppercase tracking-[4px]">Question {currentIdx + 1} / {test.questions.length}</h3>
                   <p className="text-2xl font-bold text-white leading-relaxed tracking-tight italic">
                      {currentQuestion.question}
                   </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                   {currentQuestion.type === 'mcq' ? (
                     currentQuestion.options.map((option, idx) => {
                       const letter = String.fromCharCode(65 + idx);
                       const isSelected = userAnswers[currentQuestion.id] === letter;
                       return (
                         <button
                           key={idx}
                           onClick={() => handleAnswerSelect(letter)}
                           disabled={showExplanation}
                           className={`flex items-center gap-6 p-6 rounded-2xl border transition-all text-left group ${isSelected ? 'bg-primary-dark/20 border-primary-light shadow-lg shadow-primary-light/10' : 'bg-white/[0.03] border-white/5 hover:border-white/10'}`}
                         >
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-primary-light bg-primary-light' : 'border-white/20'}`}>
                               <div className={`w-2 h-2 rounded-full bg-black transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                            </div>
                            <span className={`text-base font-bold ${isSelected ? 'text-white' : 'text-gray-400'}`}>{option}</span>
                         </button>
                       );
                     })
                   ) : (
                     <div className="space-y-4">
                        <input 
                           type="text" 
                           placeholder="Enter numerical answer..."
                           value={userAnswers[currentQuestion.id] || ''}
                           onChange={(e) => handleAnswerSelect(e.target.value)}
                           className="w-full max-w-md p-6 bg-white/[0.03] border border-white/10 rounded-2xl text-white font-bold text-lg focus:outline-none focus:border-primary-light font-mono"
                        />
                     </div>
                   )}
                </div>

                <AnimatePresence>
                   {showExplanation && (
                     <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-8 bg-primary-light/5 rounded-3xl border border-primary-light/20 space-y-4">
                        <div className="flex items-center gap-2 text-primary-light uppercase font-black text-[10px] tracking-widest">
                           <Info size={14} /> AI Rationale
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed font-medium italic">{currentQuestion.explanation}</p>
                     </motion.div>
                   )}
                </AnimatePresence>
             </div>
          </div>

          {/* Bottom Controls */}
          <footer className="p-8 bg-black/20 border-t border-white/5 flex justify-between items-center">
             <div className="flex gap-4">
                <button 
                  onClick={() => { setCurrentIdx(Math.max(0, currentIdx - 1)); setShowExplanation(false); }}
                  disabled={currentIdx === 0}
                  className="px-8 py-3 bg-white/5 text-gray-400 font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-white/10 hover:text-white transition-all disabled:opacity-20"
                >
                  Previous
                </button>
                <button 
                  onClick={() => setShowExplanation(!showExplanation)}
                  className={`px-8 py-3 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 ${showExplanation ? 'bg-primary-light text-black' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                  <Lightbulb size={14} /> Explanation
                </button>
             </div>
             
             <button 
                onClick={handleFinish}
                className="px-12 py-3 bg-white/5 text-gray-600 hover:text-red-500 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all"
             >
                Terminte Session
             </button>

             <div className="flex gap-4">
                <button 
                  onClick={() => {
                        if (currentIdx < test.questions.length - 1) {
                            setCurrentIdx(currentIdx + 1);
                            setShowExplanation(false);
                        } else {
                            handleFinish();
                        }
                  }}
                  className="px-10 py-3 bg-primary-dark text-white font-black text-[10px] uppercase tracking-[2px] rounded-xl hover:bg-primary-light hover:text-black shadow-lg shadow-primary-light/20 transition-all flex items-center gap-2 border border-primary-light/30"
                >
                  {currentIdx === test.questions.length - 1 ? 'Submit Protocol' : 'Next Directive'} <ChevronRight size={16} />
                </button>
             </div>
          </footer>
        </div>

        {/* Right Pane */}
        <div className="w-[380px] bg-black/20 p-8 flex flex-col gap-12 overflow-y-auto border-l border-white/5">
           {/* Question Status */}
           <div className="space-y-6">
              <h3 className="text-[10px] font-black text-white uppercase tracking-[4px]">Directives Status</h3>
              <div className="space-y-3">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Answered
                    </span>
                    <span className="text-xs font-black text-white bg-green-500/10 px-3 py-1 rounded-md">{answeredCount}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-primary-light" /> Active
                    </span>
                    <span className="text-xs font-black text-black bg-primary-light px-3 py-1 rounded-md">#{currentIdx + 1}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-white/10" /> Pending
                    </span>
                    <span className="text-xs font-black text-gray-500 bg-white/5 px-3 py-1 rounded-md">{unansweredCount}</span>
                 </div>
              </div>
           </div>

           {/* Question Navigator */}
           <div className="space-y-6">
              <h3 className="text-[10px] font-black text-white uppercase tracking-[4px]">Mission Map</h3>
              <div className="grid grid-cols-5 gap-3">
                 {test.questions.map((q, i) => {
                    const isAnswered = !!userAnswers[q.id];
                    const isCurrent = i === currentIdx;
                    return (
                      <button 
                        key={i}
                        onClick={() => { setCurrentIdx(i); setShowExplanation(false); }}
                        className={`
                          w-full aspect-square rounded-xl text-xs font-black transition-all border
                          ${isCurrent ? 'bg-primary-light text-black border-primary-light shadow-lg shadow-primary-light/20' : 
                            isAnswered ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                            'bg-white/5 text-gray-500 border-white/5 hover:border-white/10'}
                        `}
                      >
                         {i + 1}
                      </button>
                    );
                 })}
              </div>
           </div>

           {/* Stark Tech Badge */}
           <div className="mt-auto pt-8 border-t border-white/5 opacity-30">
              <div className="flex flex-col gap-2">
                 <div className="text-[9px] font-black text-gray-500 uppercase tracking-[3px]">AI Studio Meta Link</div>
                 <div className="flex items-center gap-1.5 text-[8px] font-bold text-primary-light uppercase">
                    <Zap size={10} /> Syncing Protocol V2.4
                 </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default TestSession;
