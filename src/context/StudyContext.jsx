import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const StudyContext = createContext();

export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
};

export const StudyProvider = ({ children }) => {
  // Persistence logic (localStorage for now)
  const [subjects, setSubjects] = useState(() => {
    const stored = localStorage.getItem('mx_subjects');
    const initial = stored ? JSON.parse(stored) : [];
    if (initial.length === 0) {
      return [];
    }
    return initial;
  });
  
  const [topics, setTopics] = useState(() => {
    const stored = localStorage.getItem('mx_topics');
    const initial = stored ? JSON.parse(stored) : [];
    if (initial.length === 0) {
      return [];
    }
    return initial;
  });
  
  const [tasks, setTasks] = useState(() => {
    const stored = localStorage.getItem('mx_tasks');
    return stored ? JSON.parse(stored) : [];
  });

  const [revisionSessions, setRevisionSessions] = useState(() => {
    const stored = localStorage.getItem('mx_revisions');
    return stored ? JSON.parse(stored) : [];
  });

  const [mistakes, setMistakes] = useState(() => {
    const stored = localStorage.getItem('mx_mistakes');
    return stored ? JSON.parse(stored) : [];
  });

  const [tests, setTests] = useState(() => {
    const stored = localStorage.getItem('mx_tests');
    return stored ? JSON.parse(stored) : [];
  });

  const [aiApiKey, setAiApiKey] = useState(() => {
    return localStorage.getItem('mx_ai_key') || import.meta.env.VITE_GOOGLE_AI_KEY || '';
  });

  const [groqKey, setGroqKey] = useState(() => {
    return localStorage.getItem('mx_groq_key') || import.meta.env.VITE_GROQ_API_KEY || '';
  });

  const [mistralKey, setMistralKey] = useState(import.meta.env.VITE_MISTRAL_API_KEY || '');
  
  useEffect(() => {
    localStorage.setItem('mx_mistral_key', import.meta.env.VITE_MISTRAL_API_KEY || '');
  }, []);

  const [tavilyKey, setTavilyKey] = useState(() => {
    return localStorage.getItem('mx_tavily_key') || import.meta.env.VITE_TAVILY_API_KEY || '';
  });

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('mx_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('mx_topics', JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem('mx_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('mx_revisions', JSON.stringify(revisionSessions));
  }, [revisionSessions]);

  useEffect(() => {
    localStorage.setItem('mx_mistakes', JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem('mx_tests', JSON.stringify(tests));
  }, [tests]);

  useEffect(() => {
    localStorage.setItem('mx_ai_key', aiApiKey);
    localStorage.setItem('mx_groq_key', groqKey);
    localStorage.setItem('mx_mistral_key', mistralKey);
    localStorage.setItem('mx_tavily_key', tavilyKey);
  }, [aiApiKey, groqKey, mistralKey, tavilyKey]);

  // CRUD Operations
  const addSubject = (subject) => {
    const newSubject = { id: uuidv4(), ...subject };
    setSubjects([...subjects, newSubject]);
    return newSubject;
  };

  const deleteSubject = (id) => {
    setSubjects(subjects.filter(s => s.id !== id));
    setTopics(topics.filter(t => t.subjectId !== id));
    setTasks(tasks.filter(tk => tk.subjectId !== id));
  };

  const addTopic = (topic) => {
    const newTopic = { id: uuidv4(), ...topic, mastery: 0, status: 'Not Started', lastActivity: new Date().toISOString() };
    setTopics([...topics, newTopic]);
    return newTopic;
  };

  const updateTopic = (id, updates) => {
    setTopics(topics.map(t => t.id === id ? { ...t, ...updates, lastActivity: new Date().toISOString() } : t));
  };

  const deleteTopic = (id) => {
    setTopics(topics.filter(t => t.id !== id));
    setTasks(tasks.filter(tk => tk.topicId !== id));
    setRevisionSessions(revisionSessions.filter(rs => rs.topicId !== id));
  };

  const addTask = (task) => {
    const newTask = { id: uuidv4(), ...task, status: 'Pending' };
    setTasks([...tasks, newTask]);
    return newTask;
  };

  const toggleTaskStatus = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const addRevisionSession = (session) => {
    setRevisionSessions([...revisionSessions, { id: uuidv4(), ...session }]);
  };

  const addTest = (testData) => {
    const newTest = {
      id: uuidv4(),
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      ...testData
    };
    setTests(prev => [newTest, ...prev]);
    return newTest;
  };

  const updateTest = (id, updates) => {
    setTests(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTest = (id) => {
    setTests(prev => prev.filter(t => t.id !== id));
  };

  const recordMistake = (topicId, question, error) => {
    setMistakes([...mistakes, { id: uuidv4(), topicId, question, error, date: new Date().toISOString() }]);
  };

  const increaseMastery = (topicId, amount) => {
    setTopics(topics.map(t => {
      if (t.id === topicId) {
        const newMastery = Math.min(100, (t.mastery || 0) + amount);
        const newStatus = newMastery >= 100 ? 'Completed' : 'In Progress';
        return { ...t, mastery: newMastery, status: newStatus, lastActivity: new Date().toISOString() };
      }
      return t;
    }));
  };

  const value = {
    subjects,
    topics,
    tasks,
    revisionSessions,
    mistakes,
    recordMistake,
    increaseMastery,
    tests,
    addTest,
    updateTest,
    deleteTest,
    aiApiKey, setAiApiKey,
    groqKey, setGroqKey,
    mistralKey, setMistralKey,
    tavilyKey, setTavilyKey,
    addSubject,
    deleteSubject,
    addTopic,
    updateTopic,
    deleteTopic,
    addTask,
    toggleTaskStatus,
    deleteTask,
    addRevisionSession
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
};
