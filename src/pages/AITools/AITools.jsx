import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useStudy } from '../../context/StudyContext';
import { 
  Plus, Search, Upload, FileText, 
  MessageSquare, BrainCircuit, Play, 
  ChevronRight, Sparkles, Image as ImageIcon,
  Cpu, Zap, Target, AlertTriangle, Key,
  Eye, EyeOff
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import { toast } from 'react-toastify';
import { getSocraticResponse, getVisionAnalysis, deepResearch } from '../../services/aiService';
import LumaSpin from '../../components/ui/LumaSpin';
import { GlowCard } from '../../components/ui/spotlight-card';

const AITools = () => {
  const { groqKey, mistralKey, tavilyKey, setGroqKey, setMistralKey, setTavilyKey, subjects, topics, addTopic } = useStudy();
  const location = useLocation();
  const initializedRef = useRef(false);

  const [activeSession, setActiveSession] = useState(null); 
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [ocrText, setOcrText] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [sessionMode, setSessionMode] = useState('socratic');
  const [showKeys, setShowKeys] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
     if (location.state?.autoStart && !initializedRef.current) {
        initializedRef.current = true;
        handleAutoStart(location.state.topic || location.state.topics?.[0], location.state.mode, { 
          topics: location.state.topics, 
          mistakes: location.state.mistakes 
        });
     }
  }, [location]);

  const handleAutoStart = async (topic, mode, extra = {}) => {
    if (!groqKey) {
       toast.warning('Awaiting Groq API Key.');
       return;
    }
    setActiveSession('chat');
    setSessionMode(mode || 'socratic');
    setIsAiLoading(true);
    
    try {
      const initialHistory = [{ role: 'assistant', text: `Initializing ${mode === 'socratic' ? 'Study Helper' : mode} session...` }];
      setChatLog(initialHistory);

      const prompt = mode === 'custom-test' 
        ? `Initiate CUSTOM TEST for topics: ${extra.topics?.join(', ')}. Focus on knowledge gaps.`
        : `Topic context: "${topic}". Mode: "${mode}". Start with a short, simple greeting like "Hi Learner! How can I help you today? 😁" and then introduce the session focus briefly.`;
      
      const resp = await getSocraticResponse(groqKey, [{ role: 'user', text: prompt }], "", mode, extra);
      setChatLog([{ role: 'assistant', text: resp }]);
    } catch (err) {
      console.error(err);
      toast.error(`Initialization failed: ${err.message}`);
      setActiveSession(null);
    } finally {
      setIsAiLoading(false);
    }
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    toast.info('Initializing Advanced Vision Pipeline...');
    
    try {
      const b64 = await fileToBase64(file);
      try {
        const text = await getVisionAnalysis(mistralKey, b64);
        setOcrText(text);
        startSocraticSession(text);
        toast.success('Cognitive Data Synchronized via Mistral Pixtral.');
      } catch (mistralErr) {
        if (mistralErr.message.includes('Rate limit exceeded')) {
          console.warn('Mistral Rate Limit hit. Falling back to local OCR...');
          toast.info('AI Engine Busy: Engaging Local OCR Secondary Pipeline...');
          
          const result = await Tesseract.recognize(file, 'eng');
          const text = result.data.text;
          
          if (text.trim().length < 10) throw new Error("Local OCR failed to extract meaningful data.");
          
          setOcrText(text);
          startSocraticSession(text);
          toast.success('Cognitive Data Synchronized via Local OCR.');
        } else {
          throw mistralErr;
        }
      }
    } catch (err) {
      toast.error(`Vision Pipeline Failed: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const syncToNebula = () => {
    if (!ocrText) return;
    const name = prompt("Enter Name for this Knowledge Module:", "New Ingested Topic");
    if (!name) return;
    const subjectId = subjects[0]?.id || 'sub-1';
    addTopic({
      name,
      subjectId,
      difficulty: 'Medium',
      content: ocrText
    });
    toast.success('AI Studio Link Established.');
  };

  const startSocraticSession = async (customText) => {
    if (!groqKey) return toast.warning('Awaiting Groq Key.');
    const sourceContent = customText || ocrText;
    setActiveSession('chat');
    setIsAiLoading(true);
    
    try {
      const prompt = "The user has just uploaded their notes. Analyze and initiate a Socratic dialogue. Refuse direct answers.";
      const resp = await getSocraticResponse(groqKey, [{ role: 'user', text: prompt }], sourceContent, 'socratic');
      setChatLog([{ role: 'assistant', text: resp }]);
    } catch (err) {
      toast.error(`Chat Error: ${err.message}`);
      setActiveSession(null);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleResearch = async () => {
    if (!inputVal.trim() || !tavilyKey) return;
    setIsAiLoading(true);
    toast.info('Researching Web Coordinates...');
    try {
      const results = await deepResearch(tavilyKey, inputVal);
      const userMsg = { role: 'user', text: `Deep Research Request: ${inputVal}` };
      const updatedHistory = [...chatLog, userMsg];
      setChatLog(updatedHistory);
      
      const aiResp = await getSocraticResponse(groqKey, updatedHistory, results, sessionMode);
      setChatLog(prev => [...prev, { role: 'assistant', text: aiResp }]);
    } catch (err) {
      toast.error(`Research Failed: ${err.message}`);
    } finally {
      setIsAiLoading(false);
      setInputVal('');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || isAiLoading) return;

    const userMsg = { role: 'user', text: inputVal };
    const updatedHistory = [...chatLog, userMsg];
    setChatLog(updatedHistory);
    setInputVal('');
    setIsAiLoading(true);

    try {
      const extraContext = location.state?.mode === 'custom-test' ? {
        topics: location.state.topics,
        mistakes: location.state.mistakes
      } : {};
      
      const aiResp = await getSocraticResponse(groqKey, updatedHistory, ocrText, sessionMode, extraContext);
      setChatLog(prev => [...prev, { role: 'assistant', text: aiResp }]);
    } catch (err) {
      toast.error(`Transmission Error: ${err.message}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col pt-10">
      <header className="mb-8 pl-4">
        <h1 className="text-4xl font-bold italic tracking-tighter uppercase text-white drop-shadow-lg">
          AI<span className="text-cyan-400">STUDIO</span>
        </h1>
        <p className="text-[9px] text-gray-400 mt-2 flex items-center gap-2 uppercase tracking-[3px] font-black opacity-80">
          <Cpu size={12} className="text-cyan-400" /> 
          ENGINE: GROQ LPU | VISION: MISTRAL | SEARCH: TAVILY
        </p>
      </header>

      {(isAiLoading || isProcessing) && !chatLog.length ? (
        <GlowCard customSize={true} className="flex-1 flex flex-col items-center justify-center p-20 relative overflow-hidden bg-black/60 rounded-[40px] border border-white/5">
           <div className="absolute inset-0 bg-radial from-cyan-400/5 to-transparent animate-pulse" />
           <LumaSpin />
           <p className="text-[10px] uppercase font-black tracking-[8px] text-cyan-400 mt-10 animate-pulse italic">
             {isProcessing ? "INGESTING COGNITIVE STREAM..." : "CALIBRATING AI STUDIO..."}
           </p>
        </GlowCard>
      ) : !activeSession ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
             <GlowCard customSize={true} glowColor="blue" className="p-12 flex flex-col items-center text-center group h-auto bg-black/40 rounded-[40px] border border-white/5 hover:border-cyan-400/20 transition-all">
                <div className="w-24 h-24 bg-white/5 rounded-[32px] mb-10 flex items-center justify-center text-cyan-400 border border-white/10 group-hover:shadow-[0_0_30px_rgba(34,211,238,0.2)] transition-all">
                   <Upload size={40} />
                </div>
                <h3 className="text-3xl font-black text-white mb-6 italic uppercase tracking-widest">Learn by Upload</h3>
                <p className="text-gray-400 mb-10 max-w-xs leading-relaxed text-sm font-medium italic opacity-70">Extract high-fidelity data from handwriting and diagrams with Mistral Pixtral.</p>
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  disabled={isProcessing} 
                  className="px-12 py-5 bg-cyan-600 text-white font-black tracking-[4px] rounded-[24px] shadow-2xl hover:bg-white hover:text-black transition-all uppercase w-full flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 text-xs"
                >
                  {isProcessing ? <LumaSpin /> : <Plus size={20}/>} START INGESTION
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
             </GlowCard>
           </motion.div>

           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
             <GlowCard customSize={true} glowColor="purple" className="p-12 flex flex-col items-center text-center group h-auto bg-black/40 rounded-[40px] border border-white/5 hover:border-purple-400/20 transition-all">
                <div className="w-24 h-24 bg-white/5 rounded-[32px] mb-10 flex items-center justify-center text-purple-400 border border-white/10 group-hover:shadow-[0_0_30px_rgba(192,132,252,0.2)] transition-all">
                   <BrainCircuit size={40} />
                </div>
                <h3 className="text-3xl font-black text-white mb-6 italic uppercase tracking-widest">Study Helper</h3>
                <p className="text-gray-400 mb-10 max-w-xs leading-relaxed text-sm font-medium italic opacity-70">Near-instant sub-second reasoning and Socratic dialogue driven by Groq LPU.</p>
                <button 
                  onClick={() => handleAutoStart('General Knowledge', 'socratic')} 
                  className="px-12 py-5 bg-white/5 text-white font-black tracking-[4px] rounded-[24px] border border-white/10 hover:bg-purple-600 hover:border-purple-600 transition-all shadow-2xl uppercase w-full flex items-center justify-center gap-3 active:scale-95 text-xs"
                >
                  <Sparkles size={20}/> ENTER STUDIO
                </button>
             </GlowCard>
           </motion.div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col bg-[#0d0d0d] rounded-[45px] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] border border-white/5">
           {/* IMAGE 2 HEADER STYLE */}
           <div className="bg-[#1a1a1a] p-5 flex items-center justify-between border-b border-black">
              <div className="flex items-center gap-4">
                  <div className="p-2 bg-purple-600/20 rounded-lg text-purple-400"><BrainCircuit size={20} /></div>
                  <div>
                    <h3 className="font-black text-white uppercase italic tracking-tighter text-base leading-none">STUDY <span className="text-purple-400">HELPER</span></h3>
                    <div className="flex items-center gap-2 mt-1">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                       <span className="text-[8px] text-gray-500 uppercase font-black tracking-[2px]">{sessionMode === 'SOCRATIC' ? 'SOCRATIC' : sessionMode} | LPU CORE V2.0</span>
                    </div>
                  </div>
              </div>
              <div className="flex gap-4">
                 {ocrText && (
                   <button onClick={syncToNebula} className="text-[9px] text-cyan-400 hover:text-white uppercase tracking-[2px] font-black font-sans">ESTABLISH LINK</button>
                 )}
                 <button onClick={() => { setActiveSession(null); setChatLog([]); }} className="text-[9px] text-gray-500 hover:text-white uppercase tracking-[2px] font-black opacity-60 hover:opacity-100 transition-opacity">EXIT</button>
              </div>
           </div>

           {/* IMAGE 2 CONTENT AREA (DASHBOARD DARK STYLE) */}
           <div className="flex-1 bg-[#0d0d0d] p-10 flex flex-col items-center relative overflow-hidden">
              <div className="w-full max-w-5xl h-full bg-[#111111]/80 rounded-[35px] shadow-2xl overflow-y-auto p-16 custom-scrollbar border border-white/5 backdrop-blur-3xl">
                 <div className="space-y-16">
                   {chatLog.map((msg, i) => (
                     <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i}>
                        {msg.role === 'assistant' && (
                          <div className="text-[10px] font-black uppercase text-purple-400 tracking-[8px] mb-8 font-mono opacity-80 border-l-2 border-purple-600 pl-4 py-1">
                            TELEMETRY // INFERENCE CORE 3.0
                          </div>
                        )}
                        <div className={`text-[17px] leading-[2] text-white/90 font-sans tracking-wide whitespace-pre-wrap ${msg.role === 'user' ? 'text-right text-cyan-400 font-bold ml-24' : 'text-left mr-24'}`}>
                          {msg.text}
                          <div className={`h-[1px] w-full mt-10 bg-gradient-to-r from-transparent via-white/5 to-transparent`} />
                        </div>
                     </motion.div>
                   ))}
                   {isAiLoading && (
                     <div className="flex justify-start opacity-40 py-8">
                        <LumaSpin />
                     </div>
                   )}
                 </div>
              </div>
           </div>

           {/* IMAGE 2 FOOTER STYLE */}
           <div className="bg-[#1a1a1a] p-8">
              <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-6 items-center">
                 <div className="p-4 rounded-2xl bg-black/40 text-cyan-400 border border-white/5 group hover:border-cyan-400/30 transition-all">
                    <Search size={24} className="opacity-40 group-hover:opacity-100" />
                 </div>
                 <input 
                   autoFocus 
                   disabled={isAiLoading} 
                   value={inputVal} 
                   onChange={(e) => setInputVal(e.target.value)} 
                   placeholder={isAiLoading ? "Processing Insight..." : "Formulate your explanation or AI research query..."} 
                   className="flex-1 bg-black/40 border border-white/5 rounded-2xl px-8 py-4 text-white focus:outline-none focus:border-cyan-400/20 text-sm font-bold tracking-wide placeholder:text-gray-700 transition-all font-sans" 
                 />
                 <button type="submit" disabled={isAiLoading} className="px-10 py-4 bg-[#0070f3] text-white font-black tracking-[4px] rounded-2xl shadow-[0_10px_30px_rgba(0,112,243,0.3)] hover:brightness-125 transition-all active:scale-95 uppercase disabled:opacity-50 text-[11px]">
                    {isAiLoading ? <LumaSpin /> : "TRANSMIT"}
                 </button>
              </form>
           </div>
        </motion.div>
      )}
    </div>
  );
};

export default AITools;
