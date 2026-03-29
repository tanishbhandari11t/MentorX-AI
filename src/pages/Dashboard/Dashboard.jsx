import React from 'react';
import { motion } from 'framer-motion';
import { useStudy } from '../../context/StudyContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, BookOpen, CheckCircle2, AlertCircle, 
  BrainCircuit, Zap, Target, Star, Award, Clock, Hash
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlowCard } from '../../components/ui/spotlight-card';

const Dashboard = () => {
  const { subjects, tasks, topics, mistakes, tests } = useStudy();
  const navigate = useNavigate();

  const totalMastery = topics.length > 0 
    ? Math.round(topics.reduce((acc, t) => acc + (t.mastery || 0), 0) / topics.length) 
    : 0;

  const stats = [
    { title: 'Total Subjects', value: subjects.length, icon: <BookOpen />, color: 'text-blue-400' },
    { title: 'Task Completion', value: `${tasks.length ? Math.round((tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100) : 0}%`, icon: <CheckCircle2 />, color: 'text-green-400' },
    { title: 'Mastery Level', value: `${totalMastery}%`, icon: <Target />, color: 'text-primary-light' },
    { title: 'Knowledge Gaps', value: mistakes.length, icon: <Zap />, color: 'text-yellow-400' },
  ];

  const productivityData = [
    { day: 'Mon', tasks: 0, focus: 0 },
    { day: 'Tue', tasks: 0, focus: 0 },
    { day: 'Wed', tasks: 0, focus: 0 },
    { day: 'Thu', tasks: 0, focus: 0 },
    { day: 'Fri', tasks: 0, focus: 0 },
    { day: 'Sat', tasks: 0, focus: 0 },
    { day: 'Sun', tasks: 0, focus: 0 },
  ];

  const subjectProgress = subjects.map(s => {
    const subTopics = topics.filter(t => t.subjectId === s.id);
    const avg = subTopics.length > 0 
      ? Math.round(subTopics.reduce((acc, t) => acc + (t.mastery || 0), 0) / subTopics.length)
      : 0;
    return { name: s.name, progress: avg };
  });

  const COLORS = ['#00f2ff', '#0066ff', '#ff00ea', '#9333ea', '#ef4444'];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex items-center justify-between pb-4 border-b border-white/5">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">System <span className="text-primary-light italic">Dashboard</span></h1>
          <p className="text-gray-400 mt-1">Analyzing cognitive growth and subject mastery vectors.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 glass px-4 py-2 rounded-full border border-white/5">
            <div className="w-2 h-2 rounded-full bg-primary-light nebula-pulse"></div>
            <span className="text-xs font-mono text-gray-300 tracking-wider uppercase">AI Studio Online</span>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <GlowCard customSize={true} className="p-6 border border-white/5 relative overflow-hidden group h-auto">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-125 duration-500">
                {React.cloneElement(stat.icon, { size: 100 })}
              </div>
              <div className={`p-2 rounded-lg bg-white/5 inline-block mb-4 ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.title}</div>
            </GlowCard>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Productivity Graph */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2"
        >
          <GlowCard customSize={true} className="p-8 border border-white/5 h-full">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="text-primary-light" size={20} />
                Productivity Vectors
              </h3>
              <select className="bg-white/5 border border-white/10 text-xs text-gray-400 px-3 py-1 rounded-full">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={productivityData}>
                  <defs>
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00f2ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                  <Area type="monotone" dataKey="tasks" stroke="#00f2ff" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" />
                  <Area type="monotone" dataKey="focus" stroke="#ff00ea" strokeWidth={2} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlowCard>
        </motion.div>

        {/* Knowledge Distro */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <GlowCard customSize={true} className="p-8 border border-white/5 h-full">
            <h3 className="text-xl font-semibold flex items-center gap-2 mb-8">
              <BrainCircuit className="text-accent" size={20} />
              Mastery Matrix
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectProgress.length ? subjectProgress : [{ name: 'None', progress: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="progress"
                  >
                    {(subjectProgress.length ? subjectProgress : [1]).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-3">
              {subjectProgress.map((s, idx) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-sm text-gray-400">{s.name}</span>
                  </div>
                  <span className="text-sm font-mono text-white">{s.progress}%</span>
                </div>
              ))}
            </div>
          </GlowCard>
        </motion.div>
      </div>

      {/* Assessments Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scheduled Tests */}
        <GlowCard customSize={true} className="p-8 border border-white/5 bg-gradient-to-br from-accent/5 to-transparent relative overflow-hidden h-auto">
           <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none transition-transform group-hover:scale-150 duration-700">
               <Target size={120} />
           </div>
           
           <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                 <h3 className="text-xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                   <Zap className="text-accent" size={20} /> Upcoming <span className="text-accent">Protocols</span>
                 </h3>
                 <button onClick={() => navigate('/custom-test')} className="text-[10px] font-black text-gray-500 hover:text-white uppercase tracking-widest border border-white/10 px-4 py-1.5 rounded-full transition-all">New Assessment</button>
              </div>

              <div className="space-y-4">
                 {tests.filter(t => t.status === 'scheduled').length > 0 ? (
                    tests.filter(t => t.status === 'scheduled').map(test => (
                       <div key={test.id} className="p-6 glass rounded-[32px] border border-white/5 flex items-center justify-between group hover:border-accent/40 transition-all shadow-xl bg-black/20">
                          <div className="flex items-center gap-6">
                             <div className="w-14 h-14 rounded-3xl bg-accent/20 flex items-center justify-center text-accent border border-accent/20 group-hover:scale-110 transition-transform">
                                <BrainCircuit size={24} />
                             </div>
                             <div>
                                <h4 className="text-white font-black uppercase text-sm italic tracking-tight mb-1">{test.title}</h4>
                                <div className="flex items-center gap-3 text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                   <span className="flex items-center gap-1"><Hash size={10} /> {test.questionCount} Quests</span>
                                   <span className="flex items-center gap-1"><Clock size={10} /> {test.timeLimit} Min</span>
                                </div>
                             </div>
                          </div>
                          <button 
                            onClick={() => navigate(`/test/${test.id}`)}
                            className="px-8 py-4 bg-accent text-white font-black tracking-[3px] rounded-2xl hover:bg-white hover:text-black transition-all shadow-lg shadow-accent/20 active:scale-95 text-[10px] uppercase italic"
                          >
                             Engage
                          </button>
                       </div>
                    ))
                 ) : (
                    <div className="p-16 text-center border border-dashed border-white/5 rounded-[40px] glass bg-black/10">
                       <p className="text-[10px] font-black text-gray-600 uppercase tracking-[6px] italic">Awaiting Directives</p>
                    </div>
                 )}
              </div>
           </div>
        </GlowCard>

        {/* Completed Tests */}
        <GlowCard customSize={true} className="p-8 border border-white/5 bg-gradient-to-br from-primary-dark/5 to-transparent relative overflow-hidden h-auto">
           <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none transition-transform group-hover:scale-150 duration-700">
               <CheckCircle2 size={120} />
           </div>

           <div className="relative z-10 space-y-8">
              <h3 className="text-xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                 <Award className="text-primary-light" size={20} /> Completed <span className="text-primary-light">Missions</span>
              </h3>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                 {tests.filter(t => t.status === 'completed').length > 0 ? (
                    tests.filter(t => t.status === 'completed').map(test => (
                       <div key={test.id} className="p-5 glass rounded-[28px] border border-white/5 flex items-center justify-between group hover:border-primary-light/40 transition-all bg-black/40">
                          <div className="flex items-center gap-5">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg italic border ${test.score >= 80 ? 'bg-primary-light/10 text-primary-light border-primary-light/20' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                                {test.score}%
                             </div>
                             <div>
                                <h4 className="text-white font-bold text-xs uppercase tracking-tight mb-1">{test.title}</h4>
                                <div className="text-[9px] text-gray-500 font-black uppercase tracking-widest">{new Date(test.completedAt).toLocaleDateString()} | STATUS: MASTERED</div>
                             </div>
                          </div>
                          <button className="p-3 bg-white/5 rounded-xl text-gray-500 hover:text-white transition-all">
                             <TrendingUp size={16} />
                          </button>
                       </div>
                    ))
                 ) : (
                    <div className="p-16 text-center border border-dashed border-white/5 rounded-[40px] glass bg-black/10">
                       <p className="text-[10px] font-black text-gray-600 uppercase tracking-[6px] italic">No Mission Data Logged</p>
                    </div>
                 )}
              </div>
           </div>
        </GlowCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlowCard customSize={true} className="p-6 border border-white/5 h-auto">
           <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 tracking-wide">
             <AlertCircle className="text-primary-light" size={18} />
             Predictive Knowledge Gaps
           </h3>
           <div className="space-y-4">
              {mistakes.length > 0 ? mistakes.slice(-3).map((item, idx) => {
                const topic = topics.find(t => t.id === item.topicId);
                return (
                  <div key={idx} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-primary-light/30 transition-colors group">
                    <div className="w-1 h-12 rounded-full bg-red-500"></div>
                    <div className="flex-1">
                      <div className="text-white font-medium">{topic?.name || 'Unknown Topic'}</div>
                      <div className="text-xs text-gray-500 uppercase">Context: {item.error.substring(0, 30)}...</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mb-1">Gap Detected</div>
                      <div className="font-mono font-bold text-red-400 neon-glow">CRITICAL</div>
                    </div>
                  </div>
                );
              }) : (
                <div className="p-12 text-center text-gray-500 text-[10px] uppercase tracking-widest font-bold border border-dashed border-white/10 rounded-2xl">
                   Knowledge Board Clear. No gaps detected.
                </div>
              )}
           </div>
        </GlowCard>

        <GlowCard customSize={true} className="p-6 border border-white/5 bg-gradient-to-br from-primary-dark/10 to-transparent h-auto">
           <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 tracking-wide text-white">
             <Star className="text-yellow-400" size={18} />
             Current Mastery Goal
           </h3>
           <div className="flex flex-col items-center justify-center text-center p-8">
              <div className="relative w-48 h-48 mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-white/5 border-t-primary-light animate-spin duration-[3s]"></div>
                <div className="absolute inset-4 rounded-full glass flex flex-col items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(0,242,255,0.15)]">
                   <div className="text-4xl font-black text-white">{totalMastery}%</div>
                   <div className="text-[10px] text-gray-500 uppercase tracking-[2px]">Readiness</div>
                </div>
              </div>
              <p className="text-sm text-gray-200 max-w-xs leading-relaxed">
                {totalMastery < 20 
                  ? "Initializing AI pathways. Focus on core modules to establish your knowledge baseline."
                  : "You're scaling the mastery curve. Continue your study sessions to strengthen weak connections."}
              </p>
              <button 
                onClick={() => navigate('/nebula')}
                className="mt-6 px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-primary-light transition-colors shadow-lg shadow-white/10 active:scale-95"
              >
                RESUME MISSION
              </button>
           </div>
        </GlowCard>
      </div>
    </div>
  );
};

export default Dashboard;
