import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudy } from '../../context/StudyContext';
import { 
  Plus, Search, Filter, 
  Calendar, Clock, CheckCircle2, 
  AlertCircle, ChevronRight, 
  MoreVertical, Trash2, ListChecks, BookOpen
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { GlowCard } from '../../components/ui/spotlight-card';

const Tasks = () => {
  const { tasks, subjects, addTask, toggleTaskStatus, deleteTask } = useStudy();
  const [activeTab, setActiveTab] = useState('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', subjectId: '', deadline: '', priority: 'Medium' });

  const filteredTasks = tasks.filter(t => {
    const matchesTab = activeTab === 'All' || t.status === activeTab;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !newTask.subjectId) return;
    addTask(newTask);
    setIsAddTaskOpen(false);
    setNewTask({ title: '', subjectId: '', deadline: '', priority: 'Medium' });
    toast.success('Task deployed to mission control.');
  };

  const tabs = ['All', 'Pending', 'Completed', 'Overdue'];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Mission <span className="text-primary-light">Control</span></h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2 uppercase tracking-[2px] text-[10px] font-bold">
            <ListChecks size={12} className="text-primary-light" /> 
            Active Directives: {tasks.filter(t => t.status === 'Pending').length}
          </p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center glass px-4 py-2 rounded-xl border border-white/5 gap-3 w-64">
              <Search size={18} className="text-gray-500" />
              <input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search directives..."
                className="bg-transparent border-none focus:outline-none text-sm text-white w-full"
              />
           </div>
           <button 
             onClick={() => setIsAddTaskOpen(true)}
             className="bg-white text-black px-6 py-2 rounded-xl font-black text-sm hover:bg-primary-light transition-all active:scale-95 uppercase tracking-widest shadow-xl shadow-white/5"
           >
             NEW MISSION
           </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 p-1 glass w-fit rounded-2xl border border-white/5 bg-white/5">
         {tabs.map(tab => (
           <button
             key={tab}
             onClick={() => setActiveTab(tab)}
             className={`px-8 py-2.5 rounded-xl text-xs font-bold transition-all tracking-widest uppercase ${
               activeTab === tab ? 'bg-primary-dark text-white border border-primary-light/30 shadow-lg shadow-primary-dark/20' : 'text-gray-500 hover:text-white'
             }`}
           >
             {tab}
           </button>
         ))}
      </div>

      {/* Task List */}
      <div className="grid grid-cols-1 gap-4">
         <AnimatePresence mode="popLayout">
           {filteredTasks.length ? filteredTasks.map((task, idx) => (
             <motion.div
               key={task.id}
               layout
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, scale: 0.95 }}
               transition={{ delay: idx * 0.05 }}
             >
                <GlowCard customSize={true} className={`p-6 border border-white/5 flex items-center gap-6 group hover:border-primary-light/20 h-auto ${
                  task.status === 'Completed' ? 'opacity-60 grayscale-[0.5]' : ''
                }`}>
                  <button 
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                      task.status === 'Completed' ? 'bg-green-500 border-green-500 text-white' : 'border-white/10 hover:border-primary-light'
                    }`}
                  >
                    {task.status === 'Completed' ? <CheckCircle2 size={18}/> : <div className="w-2 h-2 rounded-full bg-white/10 group-hover:bg-primary-light transition-colors"/>}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                        <h3 className={`text-lg font-bold text-white tracking-tight ${task.status === 'Completed' ? 'line-through' : ''}`}>
                          {task.title}
                        </h3>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest ${
                          task.priority === 'High' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                          task.priority === 'Medium' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                          'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                        }`}>
                          {task.priority}
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 font-bold uppercase tracking-widest">
                          <BookOpen size={14} className="text-primary-light" />
                          {subjects.find(s => s.id === task.subjectId)?.name || 'Unassigned Core'}
                        </div>
                        {task.deadline && (
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 border-l border-white/5 pl-4 font-black uppercase tracking-tighter">
                              <Clock size={14} className="text-gray-400" />
                              Target: {format(new Date(task.deadline), 'MMM dd, yyyy')}
                          </div>
                        )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-gray-500 hover:text-white transition-colors"><MoreVertical size={18}/></button>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18}/>
                    </button>
                  </div>
                </GlowCard>
             </motion.div>
           )) : (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="p-24 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center opacity-40"
             >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 text-gray-400 border border-white/10">
                   <ListChecks size={32} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 uppercase italic tracking-widest">No Active Directives</h3>
                <p className="max-w-xs text-sm text-gray-500 uppercase tracking-tighter font-black">Global mission queue reflects full synchronization.</p>
             </motion.div>
           )}
         </AnimatePresence>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAddTaskOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAddTaskOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl"
            >
              <GlowCard customSize={true} className="p-10 border border-white/10 shadow-2xl h-auto">
                <h2 className="text-2xl font-black text-white mb-10 tracking-tighter uppercase italic">Deploy <span className="text-primary-light">New Directive</span></h2>
                <form onSubmit={handleAddTask} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Task Designation</label>
                    <input 
                      autoFocus required
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Subject Context</label>
                      <select 
                        required
                        value={newTask.subjectId}
                        onChange={(e) => setNewTask({ ...newTask, subjectId: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors font-bold appearance-none"
                      >
                        <option value="" className="bg-black">Select Target Core</option>
                        {subjects.map(s => <option key={s.id} value={s.id} className="bg-black">{s.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Priority Vector</label>
                      <select 
                        value={newTask.priority}
                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors font-bold appearance-none"
                      >
                        <option className="bg-black">Low</option>
                        <option className="bg-black">Medium</option>
                        <option className="bg-black">High</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Target Date</label>
                    <input 
                      type="date"
                      value={newTask.deadline}
                      onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary-light focus:outline-none transition-colors font-bold"
                    />
                  </div>
                  <div className="pt-6">
                    <button type="submit" className="w-full py-4 bg-primary-dark text-white font-black tracking-[4px] border border-primary-light/30 rounded-xl hover:bg-white hover:text-black transition-all shadow-xl uppercase">DEPLOY MISSION</button>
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

export default Tasks;
