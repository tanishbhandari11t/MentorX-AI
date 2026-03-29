import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, ListTodo, Calendar, Cpu, Hexagon, Settings, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import logo from '../assets/logo.png';

const Sidebar = () => {
  const links = [
    { title: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/dashboard' },
    { title: 'Knowledge', icon: <Hexagon className="w-5 h-5" />, path: '/nebula' },
    { title: 'Subjects', icon: <BookOpen className="w-5 h-5" />, path: '/subjects' },
    { title: 'Tasks', icon: <ListTodo className="w-5 h-5" />, path: '/tasks' },
    { title: 'Revision', icon: <Calendar className="w-5 h-5" />, path: '/revision' },
    { title: 'Custom Test', icon: <Target className="w-5 h-5" />, path: '/custom-test' },
    { title: 'AI Assistant', icon: <Cpu className="w-5 h-5" />, path: '/ai-tools' },
  ];

  return (
    <div className="fixed inset-y-0 left-0 w-64 glass border-r border-white/10 z-50 flex flex-col p-4">
      <div className="flex flex-col items-center gap-2 px-4 py-6 border-b border-white/5 mb-4">
        <img src={logo} alt="MentorX AI Logo" className="w-40 h-auto object-contain" />
      </div>

      <nav className="flex-1 space-y-2 mt-4">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive ? 'bg-primary-dark/20 text-primary-light border border-primary-light/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <div className="group-hover:scale-110 transition-transform">{link.icon}</div>
            <span className="font-medium">{link.title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-white/5 space-y-2">
        <button className="flex w-full items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Settings</span>
        </button>
        <div className="p-4 glass rounded-xl mt-4 border border-white/5">
          <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Knowledge Link</div>
          <div className="text-sm font-semibold text-white">Advanced RAG Core v1.2</div>
          <div className="w-full bg-white/5 h-1 rounded-full mt-2 overflow-hidden">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: '85%' }}
               transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
               className="h-full bg-primary-light shadow-[0_0_10px_#00f2ff]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
