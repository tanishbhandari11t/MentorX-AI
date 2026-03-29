import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard/Dashboard';
import Subjects from './pages/Subjects/Subjects';
import Tasks from './pages/Tasks/Tasks';
import Revision from './pages/Revision/Revision';
import CustomTest from './pages/CustomTest/CustomTest';
import AITools from './pages/AITools/AITools';
import KnowledgeNebula from './pages/Nebula/KnowledgeNebula';
import TestSession from './pages/TestSession/TestSession';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const location = useLocation();
  const isTestPage = location.pathname.startsWith('/test/');
  const isNebulaPage = location.pathname === '/nebula';

  if (isTestPage) {
    return (
      <div className="min-h-screen bg-black text-gray-200 selection:bg-primary-light selection:text-black">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#050505] gradient-bg text-gray-200 selection:bg-primary-light selection:text-black">
      <Sidebar />
      <main className={`flex-1 ml-64 overflow-y-auto ${isNebulaPage ? 'p-0' : 'p-8'}`}>
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <StudyProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/nebula" element={<KnowledgeNebula />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/revision" element={<Revision />} />
            <Route path="/custom-test" element={<CustomTest />} />
            <Route path="/ai-tools" element={<AITools />} />
            <Route path="/test/:testId" element={<TestSession />} />
          </Routes>
        </Layout>
      </Router>
      <ToastContainer 
        theme="dark" 
        position="bottom-right" 
        toastClassName="glass !rounded-2xl !border-white/10"
        progressClassName="!bg-primary-light"
      />
    </StudyProvider>
  );
}

export default App;
