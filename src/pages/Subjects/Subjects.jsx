import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudy } from '../../context/StudyContext';
import { 
  Plus, Book, Folder, Trash2, 
  ChevronRight, MoreVertical, 
  Filter, CheckCircle, Clock, 
  AlertCircle, Star
} from 'lucide-react';
import { toast } from 'react-toastify';
import { GlowCard } from '../../components/ui/spotlight-card';

const Subjects = () => {
  const { subjects, addSubject, deleteSubject, topics, addTopic, updateTopic, deleteTopic } = useStudy();
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', description: '', color: '#00f2ff' });
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const [newTopic, setNewTopic] = useState({ name: '', difficulty: 'Medium', notes: '' });

  const handleCreateSubject = (e) => {
    e.preventDefault();
    if (!newSubject.name.trim()) return;
    addSubject(newSubject);
    setNewSubject({ name: '', description: '', color: '#00f2ff' });
    setIsAddSubjectOpen(false);
    toast.success('New subject added.');
  };

  const handleCreateTopic = (e) => {
    e.preventDefault();
    if (!newTopic.name.trim() || !selectedSubject) return;
    addTopic({ ...newTopic, subjectId: selectedSubject.id });
    setNewTopic({ name: '', difficulty: 'Medium', notes: '' });
    setIsAddTopicOpen(false);
    toast.success(`Topic '${newTopic.name}' added to stack.`);
  };

  const handleDeleteTopic = (id) => {
    if (window.confirm('Dissolve this topic module from the database?')) {
      deleteTopic(id);
      toast.info('Topic module dissolved.');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Completed': return <CheckCircle className="text-green-400" size={16} />;
      case 'In Progress': return <Clock className="text-blue-400" size={16} />;
      case 'Needs Revision': return <AlertCircle className="text-yellow-400" size={16} />;
      default: return <div className="w-4 h-4 rounded-full border border-gray-600" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Subjects <span className="text-primary-light">Archive</span></h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2 uppercase tracking-[2px] text-[10px] font-bold">
            <Folder size={12} className="text-primary-light" /> 
            Active Vectors: {subjects.length}
          </p>
        </div>
        <button 
          onClick={() => setIsAddSubjectOpen(true)}
          className="flex items-center gap-2 bg-primary-dark text-white px-6 py-3 rounded-xl border border-primary-light/30 shadow-lg shadow-primary-dark/20 hover:bg-white hover:text-black transition-all font-black tracking-widest active:scale-95 uppercase"
        >
          <Plus size={18} /> ADD SUBJECT
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Subjects List */}
        <div className="lg:col-span-4 space-y-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
           <AnimatePresence>
            {subjects.map((sub) => (
              <motion.div
                layout
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                key={sub.id}
                onClick={() => setSelectedSubject(sub)}
              >
                <GlowCard 
                   customSize={true} 
                   glowColor="blue"
                   className={`p-5 cursor-pointer border-l-4 transition-all h-auto group ${
                     selectedSubject?.id === sub.id ? 'border-primary-light bg-primary-light/5' : 'border-transparent'
                   }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white tracking-tight italic group-hover:text-primary-light transition-colors">{sub.name}</h3>
                    <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Dissolve subject and all child topics?')) deleteSubject(sub.id); }} className="text-gray-500 hover:text-red-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-4 italic leading-relaxed">{sub.description}</p>
                  <div className="flex items-center gap-3">
                     <div className="px-2 py-0.5 rounded text-[10px] font-black bg-white/5 text-gray-400 uppercase tracking-widest">
                       {topics.filter(t => t.subjectId === sub.id).length} Nodes
                     </div>
                     <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden shadow-inner">
                       <div className="h-full bg-primary-light w-1/3 shadow-[0_0_8px_#00f2ff]"></div>
                     </div>
                  </div>
                </GlowCard>
              </motion.div>
            ))}
           </AnimatePresence>
           {!subjects.length && (
              <div className="p-12 border-2 border-dashed border-white/5 rounded-3xl text-center text-gray-500 font-bold uppercase tracking-widest italic opacity-30">
                No subjects mapped in target directory.
              </div>
           )}
        </div>

        {/* Topics View */}
        <div className="lg:col-span-8 h-full">
           {selectedSubject ? (
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="h-full"
             >
                <GlowCard customSize={true} className="p-8 border border-white/5 min-h-[60vh] h-full flex flex-col">
                  <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
                     <div>
                        <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase">{selectedSubject.name} <span className="text-primary-light">Core</span></h2>
                        <p className="text-gray-400 text-xs font-medium italic mt-1">{selectedSubject.description}</p>
                     </div>
                     <button 
                       onClick={() => setIsAddTopicOpen(true)}
                       className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 hover:text-primary-light transition-all flex items-center gap-2"
                     >
                       <Plus size={14} /> Add Topic
                     </button>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-hide">
                     {topics.filter(t => t.subjectId === selectedSubject.id).map((topic, idx) => (
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          key={topic.id} 
                          className="group flex items-center gap-6 p-4 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10 relative"
                        >
                           <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Node {idx+1}</div>
                           <div className="flex-1">
                              <h4 className="text-lg font-bold text-white group-hover:text-primary-light transition-colors tracking-tight italic">{topic.name}</h4>
                              <div className="flex items-center gap-4 mt-1">
                                 <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black px-2 py-0.5 bg-white/5 rounded-md">
                                   {topic.difficulty} Tier
                                 </span>
                                 <span className="text-[10px] text-gray-500 font-bold flex items-center gap-2 uppercase tracking-widest italic">
                                   {getStatusIcon(topic.status)} {topic.status}
                                 </span>
                              </div>
                           </div>
                           <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                              <button className="p-2 text-gray-500 hover:text-primary-light transition-colors"><Star size={16}/></button>
                              <button onClick={() => handleDeleteTopic(topic.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                           </div>
                        </motion.div>
                     ))}
                     {!topics.filter(t => t.subjectId === selectedSubject.id).length && (
                        <div className="text-center py-20 text-gray-600 font-bold uppercase tracking-[4px] opacity-30 italic">No topics uploaded for this vector.</div>
                     )}
                  </div>
                </GlowCard>
             </motion.div>
           ) : (
             <GlowCard customSize={true} className="p-20 flex flex-col items-center justify-center border border-white/5 text-center min-h-[60vh] h-full">
                <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center mb-8 text-gray-700 border border-white/10 shadow-2xl transition-transform hover:scale-110">
                   <Book size={40} />
                </div>
                <h3 className="text-2xl font-black text-white mb-3 italic tracking-tighter uppercase">Awaiting Subject <span className="text-primary-light">Selection</span></h3>
                <p className="text-gray-500 max-w-sm text-[10px] font-bold uppercase tracking-[3px]">Select a subject from the left to view and manage its internal topics.</p>
             </GlowCard>
           )}
        </div>
      </div>

      {/* Modal Overlays (Subject) */}
      <AnimatePresence>
        {isAddSubjectOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsAddSubjectOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg"
            >
              <GlowCard customSize={true} className="p-10 border border-white/10 shadow-2xl h-auto">
                <h2 className="text-2xl font-black text-white mb-8 tracking-tighter uppercase italic">Add New <span className="text-primary-light uppercase">Subject</span></h2>
                <form onSubmit={handleCreateSubject} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Subject Name</label>
                    <input 
                      autoFocus
                      required
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors shadow-inner"
                      placeholder="e.g., Quantum Computing"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Primary Vector Definition</label>
                    <textarea 
                      value={newSubject.description}
                      onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors h-24 shadow-inner"
                      placeholder="Enter short description..."
                    />
                  </div>
                  <div className="pt-4 flex gap-4">
                    <button type="button" onClick={() => setIsAddSubjectOpen(false)} className="flex-1 py-3 text-sm font-bold text-gray-400 hover:text-white transition-colors">ABORT</button>
                    <button type="submit" className="flex-1 py-3 bg-primary-dark rounded-xl text-white font-black tracking-widest hover:bg-white hover:text-black transition-all shadow-lg active:scale-95 border border-primary-light/30 uppercase">INITIALIZE</button>
                  </div>
                </form>
              </GlowCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Overlays (Topic) */}
      <AnimatePresence>
        {isAddTopicOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsAddTopicOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg"
            >
              <GlowCard customSize={true} className="p-10 border border-white/10 shadow-2xl h-auto">
                <h2 className="text-2xl font-black text-white mb-8 tracking-tighter uppercase italic">Inject <span className="text-primary-light">Topic Module</span></h2>
                <form onSubmit={handleCreateTopic} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Topic Designation</label>
                    <input 
                      autoFocus
                      required
                      value={newTopic.name}
                      onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors shadow-inner"
                      placeholder="e.g., Qubit Entanglement"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Complexity Tier</label>
                    <select 
                      value={newTopic.difficulty}
                      onChange={(e) => setNewTopic({ ...newTopic, difficulty: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors"
                    >
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                      <option>Omega</option>
                    </select>
                  </div>
                  <div className="pt-4 flex gap-4">
                     <button type="submit" className="w-full py-4 bg-primary-light text-black font-black tracking-[4px] rounded-xl hover:bg-white transition-all shadow-xl uppercase">INJECT TOPIC</button>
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

export default Subjects;
