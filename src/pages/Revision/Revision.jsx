import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudy } from '../../context/StudyContext';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { 
  Sparkles, Calendar as CalendarIcon, 
  RotateCcw, Target, Brain, 
  ChevronRight, ArrowRight, Play,
  Cpu, Star, Clock, X, Plus, BookOpen
} from 'lucide-react';
import { format, addDays, isSameDay } from 'date-fns';
import { toast } from 'react-toastify';
import { GlowCard } from '../../components/ui/spotlight-card';

const Revision = () => {
  const { tasks, topics, subjects, revisionSessions, addRevisionSession } = useStudy();
  const [date, setDate] = useState(new Date());
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [sessionTime, setSessionTime] = useState('15');

  const generateRevisionVectors = () => {
    const pendingRevisions = topics.filter(t => t.status === 'Completed').slice(0, 3);
    if (!pendingRevisions.length) {
       toast.info('No mastered topics available for revision review.');
       return;
    }
    
    pendingRevisions.forEach(t => {
       addRevisionSession({
          topicId: t.id,
          date: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
          status: 'Scheduled'
       });
    });
    toast.success('Revision Board updated for ' + pendingRevisions.length + ' topics.');
  };

  const scheduleForToday = revisionSessions.filter(rs => isSameDay(new Date(rs.date), date));

  const handleDayClick = (clickedDate) => {
    setDate(clickedDate);
    setIsClassModalOpen(true);
  };

  const handleSetRevisionClass = (e) => {
    e.preventDefault();
    if (!selectedTopicId) {
      toast.warning('Select a topic for the revision class.');
      return;
    }
    
    addRevisionSession({
      topicId: selectedTopicId,
      date: format(date, 'yyyy-MM-dd'),
      status: 'Scheduled',
      duration: sessionTime
    });

    toast.success(`Revision Class scheduled for ${format(date, 'MMM dd')}`);
    setIsClassModalOpen(false);
    setSelectedTopicId('');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Revision <span className="text-primary-light">Board</span></h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2 uppercase tracking-[2px] text-[10px] font-bold">
            <RotateCcw size={12} className="text-primary-light" /> 
            Active Revision Nodes: {revisionSessions.length}
          </p>
        </div>
        <button 
          onClick={generateRevisionVectors}
          className="flex items-center gap-2 bg-primary-dark text-white px-8 py-3 rounded-2xl border border-primary-light/30 shadow-lg shadow-primary-dark/20 hover:bg-white hover:text-black transition-all font-black tracking-widest active:scale-95 uppercase"
        >
          <Sparkles size={18} /> GENERATE VECTORS
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Calendar View */}
        <div className="lg:col-span-5 space-y-6">
           <GlowCard customSize={true} className="p-6 border border-white/10 shadow-2xl relative overflow-hidden h-auto">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-light/5 blur-3xl rounded-full translate-x-10 -translate-y-10" />
              <Calendar 
                onClickDay={handleDayClick}
                onChange={setDate} 
                value={date} 
                className="mx-auto !bg-transparent !border-none !w-full !text-gray-400 font-bold"
              />
           </GlowCard>

           <GlowCard customSize={true} className="p-8 border border-white/5 h-auto">
              <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <Target size={14} className="text-primary-light" />
                 Cognitive Goal
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed italic">
                "Spaced repetition is the architect of long-term memory. Target 85% retention on scheduled review sessions."
              </p>
              <div className="mt-6 flex items-center gap-4">
                 <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden shadow-inner">
                    <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} className="h-full bg-primary-light" />
                 </div>
                 <span className="text-xs font-black text-white">65% Readiness</span>
              </div>
           </GlowCard>
        </div>

        {/* Schedule View */}
        <div className="lg:col-span-7">
           <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
              <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase whitespace-nowrap">
                 Directives for <span className="text-primary-light">{format(date, 'MMM dd')}</span>
              </h2>
              <div className="px-4 py-1.5 glass rounded-full border border-white/5 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                 System Time: {format(new Date(), 'HH:mm')} GMT
              </div>
           </div>

           <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4 scrollbar-hide">
              {scheduleForToday.length ? scheduleForToday.map((session, idx) => {
                 const topic = topics.find(t => t.id === session.topicId);
                 const subject = subjects.find(s => s.id === topic?.subjectId);
                 return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={session.id} 
                    >
                      <GlowCard customSize={true} className="group p-6 border border-white/5 flex items-center gap-6 hover:border-primary-light/40 hover:bg-white/5 transition-all cursor-pointer relative overflow-hidden h-auto">
                        <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Star size={14} className="text-yellow-500" />
                        </div>
                        
                        <div className="w-14 h-14 bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10 group-hover:border-primary-light/30 transition-colors">
                           <Brain size={24} className="text-primary-light" />
                        </div>

                        <div className="flex-1">
                           <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">{subject?.name || 'Unassigned Subject'}</div>
                           <h4 className="text-xl font-bold text-white group-hover:text-primary-light transition-colors tracking-tight">{topic?.name || 'Data Stream'}</h4>
                           <div className="flex items-center gap-4 mt-2">
                              <span className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-widest px-2 py-0.5 bg-white/5 rounded-md">
                                 <Clock size={10} className="text-primary-light" /> {session.duration || '15'} MIN REVIEW
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-accent font-bold uppercase tracking-widest px-2 py-0.5 bg-accent/5 border border-accent/20 rounded-md">
                                 <Cpu size={10} /> HIGH PRIORITY
                              </span>
                           </div>
                        </div>

                        <button className="p-4 bg-primary-dark/20 text-primary-light rounded-2xl border border-primary-light/20 hover:bg-primary-light hover:text-black transition-all group-hover:shadow-[0_0_15px_rgba(0,242,255,0.2)]">
                           <Play size={20} fill="currentColor" />
                        </button>
                      </GlowCard>
                    </motion.div>
                 );
              }) : (
                 <div className="p-24 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center opacity-30 grayscale saturate-0 shadow-inner">
                    <CalendarIcon size={48} className="text-gray-600 mb-6" />
                    <h3 className="text-xl font-bold text-white mb-2 uppercase italic tracking-[5px]">Rest Period</h3>
                    <p className="max-w-xs text-xs text-gray-500 font-bold uppercase tracking-widest">No revision scheduled for this coordinate.</p>
                 </div>
              )}
           </div>

           <GlowCard customSize={true} className="mt-10 p-8 flex items-center justify-between group cursor-pointer hover:border-primary-light/20 transition-all h-auto">
              <div className="flex items-center gap-5">
                 <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-primary-light group-hover:scale-110 transition-all border border-white/10 group-hover:border-primary-light/30 shadow-lg">
                    <Star size={24} />
                 </div>
                 <div>
                    <h4 className="text-lg font-bold text-white italic tracking-tighter">Gold Mastery Mode</h4>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mt-1">Ready for Validation Quiz</p>
                 </div>
              </div>
              <ArrowRight className="text-gray-700 group-hover:text-primary-light transition-all translate-x-0 group-hover:translate-x-2" size={24} />
           </GlowCard>
        </div>
      </div>

      {/* Set Revision Class Modal */}
      <AnimatePresence>
        {isClassModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsClassModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg"
            >
              <GlowCard customSize={true} className="p-10 border border-white/10 shadow-2xl h-auto">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-black text-white tracking-tighter uppercase italic">Set <span className="text-primary-light">Revision Class</span></h2>
                  <button onClick={() => setIsClassModalOpen(false)} className="text-gray-500 hover:text-white"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleSetRevisionClass} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Target Date</label>
                    <div className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold italic">
                      {format(date, 'PPPP')}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Select Topic</label>
                    <select 
                      value={selectedTopicId}
                      onChange={(e) => setSelectedTopicId(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors appearance-none font-bold"
                    >
                      <option value="" disabled className="bg-black">Choose a topic module...</option>
                      {topics.map(t => (
                        <option key={t.id} value={t.id} className="bg-black">{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Duration (Minutes)</label>
                    <div className="grid grid-cols-4 gap-2">
                      {['15', '30', '45', '60'].map(time => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSessionTime(time)}
                          className={`py-2 rounded-lg text-[10px] font-black border transition-all ${sessionTime === time ? 'bg-primary-light text-black border-primary-light' : 'bg-white/5 border-white/5 text-gray-500'}`}
                        >
                          {time}M
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button type="submit" className="w-full py-4 bg-primary-dark text-white font-black tracking-[4px] rounded-xl hover:bg-white hover:text-black transition-all shadow-xl uppercase border border-primary-light/30 flex items-center justify-center gap-2">
                       <Plus size={18} /> Schedule Class
                    </button>
                  </div>
                </form>
              </GlowCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Revision;
