import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, ChevronRight, Check, Play, Info, Clock, Hash, Calendar, Zap, Rocket, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { generateTest } from '../../services/aiService';
import { GlowCard } from '../../components/ui/spotlight-card';

const CustomTest = () => {
  const { subjects, topics, mistakes, groqKey, addTest } = useStudy();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  
  React.useEffect(() => {
    if (location.state?.preSelectedTopic) {
      const topic = topics.find(t => t.name === location.state.preSelectedTopic);
      if (topic) {
        setSelectedTopics([topic.id]);
        if (topic.subjectId && !selectedSubjects.includes(topic.subjectId)) {
          setSelectedSubjects([topic.subjectId]);
        }
      }
    }
  }, [location.state, topics]);
  const [questionCount, setQuestionCount] = useState(10);
  const [timeLimit, setTimeLimit] = useState(20);
  const [scheduleMode, setScheduleMode] = useState('now'); 
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleSubject = (id) => {
    if (selectedSubjects.includes(id)) {
      setSelectedSubjects(selectedSubjects.filter(sid => sid !== id));
      const subjectTopics = topics.filter(t => t.subjectId === id).map(t => t.id);
      setSelectedTopics(selectedTopics.filter(tid => !subjectTopics.includes(tid)));
    } else {
      setSelectedSubjects([...selectedSubjects, id]);
    }
  };

  const toggleTopic = (id) => {
    setSelectedTopics(selectedTopics.includes(id) 
      ? selectedTopics.filter(tid => tid !== id)
      : [...selectedTopics, id]
    );
  };

  const createTest = async () => {
    if (selectedTopics.length === 0) {
      toast.warning('Select topics for assessment.');
      return;
    }
    if (!groqKey) return toast.error('Awaiting Groq Key.');

    setIsGenerating(true);
    const toastId = toast.loading('Synthesizing Assessment...');

    try {
      const selectedTopicNames = topics
        .filter(t => selectedTopics.includes(t.id))
        .map(t => t.name);

      const relevantMistakes = mistakes.filter(m => selectedTopics.includes(m.topicId));

      const questions = await generateTest(groqKey, selectedTopicNames, questionCount, relevantMistakes);
      
      const newTest = addTest({
        title: selectedTopicNames.length === 1 ? `Focus: ${selectedTopicNames[0]}` : `Mixed Assessment (${selectedTopicNames.length} Topics)`,
        topics: selectedTopicNames,
        questionCount,
        timeLimit,
        questions,
        status: scheduleMode === 'now' ? 'active' : 'scheduled'
      });

      toast.update(toastId, { 
        render: scheduleMode === 'now' ? 'Test Generated. Launching.' : 'Test Staged in Dashboard.', 
        type: 'success', 
        isLoading: false, 
        autoClose: 3000 
      });

      if (scheduleMode === 'now') {
        navigate(`/test/${newTest.id}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.update(toastId, { render: `Synthesis Failed: ${err.message}`, type: 'error', isLoading: false, autoClose: 5000 });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
          Test <span className="text-primary-light">Architect</span>
        </h1>
        <p className="text-gray-500 text-[10px] uppercase tracking-[4px] font-black">
          Surgical Assessment Synthesis via Groq LPU Core
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <GlowCard customSize={true} glowColor="blue" className="p-10 border border-white/10 h-auto">
            <h3 className="text-white font-bold mb-8 flex items-center gap-3 uppercase tracking-widest text-sm">
              <Zap size={18} className="text-primary-light" /> Subjects
            </h3>
            
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {subjects.map(subject => (
                  <button
                    key={subject.id}
                    onClick={() => toggleSubject(subject.id)}
                    className={`p-6 rounded-3xl border transition-all text-left flex items-center justify-between group ${
                      selectedSubjects.includes(subject.id)
                        ? 'bg-primary-dark/20 border-primary-light text-white shadow-lg shadow-primary-light/10'
                        : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/10'
                    }`}
                  >
                    <span className="font-bold text-xs uppercase tracking-widest">{subject.name}</span>
                    {selectedSubjects.includes(subject.id) && <Check size={16} className="text-primary-light" />}
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {selectedSubjects.length > 0 && (
                  <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="space-y-6 pt-6 border-t border-white/5">
                    {selectedSubjects.map(sid => {
                      const subject = subjects.find(s => s.id === sid);
                      const subjectTopics = topics.filter(t => t.subjectId === sid);
                      return (
                        <div key={sid} className="space-y-4">
                          <div className="text-[10px] text-primary-light font-black uppercase tracking-[3px]">
                            {subject.name} Topics
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {subjectTopics.map(topic => (
                              <button
                                key={topic.id}
                                onClick={() => toggleTopic(topic.id)}
                                className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all border uppercase tracking-wider ${
                                  selectedTopics.includes(topic.id)
                                    ? 'bg-primary-light text-black border-primary-light'
                                    : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20 hover:text-white'
                                }`}
                              >
                                {topic.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </GlowCard>

          <GlowCard customSize={true} className="p-10 border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-10 h-auto">
             <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Hash size={14} className="text-primary-light" /> Question Count
                   </h4>
                   <span className="text-white font-black italic">{questionCount}</span>
                </div>
                <input 
                  type="range" min="5" max="50" step="5" 
                  value={questionCount} onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                  className="w-full accent-primary-light h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
             </div>
             <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <Clock size={14} className="text-accent" /> Time Limit (Min)
                   </h4>
                   <span className="text-white font-black italic">{timeLimit}</span>
                </div>
                <input 
                  type="range" min="5" max="120" step="5" 
                  value={timeLimit} onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                  className="w-full accent-accent h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
             </div>
          </GlowCard>
        </div>

        <div className="space-y-6">
          <GlowCard customSize={true} className="p-10 border border-white/10 sticky top-8 bg-black/40 h-auto">
            <h3 className="text-white font-black uppercase tracking-widest text-[10px] mb-8 border-b border-white/5 pb-4">Blast Configuration</h3>
            
            <div className="space-y-6 mb-10">
               <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/5">
                  <button onClick={() => setScheduleMode('now')} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${scheduleMode === 'now' ? 'bg-primary-light text-black shadow-lg shadow-primary-light/20' : 'text-gray-500 hover:text-white'}`}>Execute Now</button>
                  <button onClick={() => setScheduleMode('later')} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${scheduleMode === 'later' ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-gray-500 hover:text-white'}`}>Stage Later</button>
               </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-[2px]">
                   <span className="text-gray-500">Topics Selected</span>
                   <span className="text-primary-light font-black">{selectedTopics.length}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-[2px]">
                   <span className="text-gray-500">Estimated Load</span>
                   <span className="text-white">{questionCount * 2}s</span>
                </div>
              </div>

              <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-[9px] text-gray-400 leading-relaxed font-bold tracking-tight italic uppercase opacity-60">
                Test synthesis utilizes a recursive RAG engine to probe identified cognitive vulnerabilities in selected modules.
              </div>
            </div>

            <button
              onClick={createTest}
              disabled={selectedTopics.length === 0 || isGenerating}
              className={`w-full py-5 rounded-3xl border transition-all shadow-2xl uppercase flex items-center justify-center gap-3 text-xs font-black tracking-[4px] disabled:opacity-50 disabled:cursor-not-allowed group ${
                scheduleMode === 'now' 
                  ? 'bg-primary-dark text-white border-primary-light/30 hover:bg-primary-light hover:text-black' 
                  : 'bg-white/5 text-accent border-accent/20 hover:bg-accent hover:text-white'
              }`}
            >
              {isGenerating ? <Zap size={18} className="animate-spin" /> : (scheduleMode === 'now' ? <Rocket size={18} fill="currentColor" /> : <Calendar size={18} />)}
              {isGenerating ? 'Synthesizing...' : (scheduleMode === 'now' ? 'Initialize Link' : 'Stage Assessment')}
            </button>
          </GlowCard>
        </div>
      </div>
    </div>
  );
};

export default CustomTest;
