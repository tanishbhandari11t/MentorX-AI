import React, { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';
import { useStudy } from '../../context/StudyContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Star, Zap, Info, Play, ChevronRight, X, Target, Search, Telescope, TrendingUp, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { GlowCard } from '../../components/ui/spotlight-card';

const KnowledgeNebula = () => {
  const { subjects, topics } = useStudy();
  const navigate = useNavigate();
  const fgRef = useRef();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState(null);

  // Responsive dimensions for 3D viewport
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth - 256,
    height: window.innerHeight - 64
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth - 256,
        height: window.innerHeight
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const stringToColor = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `hsl(${Math.abs(hash) % 360}, 75%, 65%)`;
  };

  const graphData = useMemo(() => {
    // Deduplication to prevent React key collisions
    const subjectNodes = subjects.map(s => ({
        id: s.id,
        name: s.name,
        val: 20,
        color: stringToColor(s.id),
        group: 1,
        level: 'subject',
        desc: s.description,
        icon: s.name.includes('Math') ? '∑' : s.name.includes('Phy') ? '⚡' : s.name.includes('Chem') ? '🧪' : '⚛️'
    }));

    const topicNodes = topics.map(t => ({
        id: t.id,
        name: t.name,
        val: 14,
        color: stringToColor(t.id),
        group: 2,
        level: 'topic',
        subjectId: t.subjectId,
        mastery: t.mastery || 0,
        status: t.status,
        icon: '📄'
    }));

    const allNodes = [
      { id: 'core', name: 'YOU', val: 30, color: '#ffffff', group: 0, level: 'user', icon: '👤', desc: 'Global Knowledge Nexus' },
      ...subjectNodes,
      ...topicNodes
    ];

    // Ensure unique IDs
    const uniqueNodes = Array.from(new Map(allNodes.map(node => [node.id, node])).values());

    const links = [
      ...subjects.map(s => ({ source: 'core', target: s.id })),
      ...topics.filter(t => topics.some(sub => sub.id === t.subjectId) || subjects.some(s => s.id === t.subjectId)).map(t => ({ source: t.subjectId, target: t.id }))
    ];

    // Filter broken links
    const validLinks = links.filter(l =>
        uniqueNodes.some(n => n.id === (l.source?.id || l.source)) &&
        uniqueNodes.some(n => n.id === (l.target?.id || l.target))
    );

    return { nodes: uniqueNodes, links: validLinks };
  }, [subjects, topics]);

  // REAL-TIME NODE RESOLUTION
  let activeNode = null;
  const selectedNode = graphData.nodes.find(n => String(n.id) === String(selectedNodeId));
  if (selectedNodeId === 'core') {
    activeNode = { id: 'core', name: 'YOU', level: 'user' };
  } else if (selectedNodeId) {
    const s = subjects.find(sub => String(sub.id) === String(selectedNodeId));
    if (s) activeNode = { ...s, level: 'subject' };
    else {
      const t = topics.find(top => String(top.id) === String(selectedNodeId));
      if (t) activeNode = { ...t, level: 'topic' };
    }
  }

  const travelToNode = useCallback(node => {
    if (!fgRef.current) return;
    const targetId = typeof node === 'object' ? node.id : node;
    
    // Attempt teleport via 3D coordinates
    const graphNodes = fgRef.current.graphData().nodes;
    const simNode = graphNodes.find(n => String(n.id) === String(targetId));
    
    if (simNode && simNode.x !== undefined) {
        const camDistance = 300;
        const camRatio = 1 + camDistance/Math.hypot(simNode.x, simNode.y, simNode.z);
        fgRef.current.cameraPosition(
            targetId === 'core' ? { x: 0, y: 0, z: 600 } : { x: simNode.x * camRatio, y: simNode.y * camRatio, z: simNode.z * camRatio },
            simNode,
            2000
        );
    }
    setSelectedNodeId(targetId);
    setSearchTerm('');
  }, [fgRef]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setSearchResults([]);
      return;
    }
    const filtered = graphData.nodes.filter(n =>
      n.name.toLowerCase().includes(searchTerm.toLowerCase()) && n.id !== 'core'
    );
    setSearchResults(filtered);
  }, [searchTerm, graphData]);

  // Calibration of simulation forces and controls
  useEffect(() => {
    if (fgRef.current) {
        fgRef.current.d3Force('charge').strength(-1200);
        fgRef.current.d3Force('link').distance(l => l.source.id === 'core' ? 350 : 150);

        const controls = fgRef.current.controls();
        if (controls) {
            controls.dynamicDampingFactor = 0.2;
            controls.rotateSpeed = 0.8;
            controls.zoomSpeed = 1.0;
        }

        const { x, y, z } = fgRef.current.cameraPosition();
        if (x === 0 && y === 0 && z === 0) {
            fgRef.current.cameraPosition({ x: 0, y: 0, z: 1000 });
        }
    }
  }, [subjects.length, topics.length]);

  // Calculate dormancy
  const isDormant = useCallback((node) => {
    if (!node || node.level !== 'topic') return false;
    const last = new Date(node.lastActivity || 0);
    const now = new Date();
    const diffDays = (now - last) / (1000 * 60 * 60 * 24);
    return diffDays > 3 && (node.mastery || 0) < 80;
  }, []);

  const nodeThreeObject = useCallback(node => {
    const group = new THREE.Group();
    const dormant = isDormant(node);
    
    const sphereSize = node.id === 'core' ? 40 : node.val;
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(sphereSize),
      new THREE.MeshPhongMaterial({ 
        color: node.color, 
        transparent: true, 
        opacity: dormant ? 0.4 : 0.8,
        shininess: 100,
        emissive: node.color,
        emissiveIntensity: dormant ? 0.5 : (node.id === 'core' ? 1.5 : 1.0)
      })
    );
    group.add(sphere);

    const haloSize = node.id === 'core' ? 2.5 : 2.0;
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(sphereSize * haloSize),
      new THREE.MeshBasicMaterial({ 
        color: node.color,
        transparent: true,
        opacity: dormant ? 0.05 : 0.15,
        side: THREE.BackSide
      })
    );
    group.add(halo);

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fillStyle = dormant ? 'rgba(255,0,0,0.2)' : 'rgba(0,0,0,0.4)';
    ctx.fill();
    ctx.strokeStyle = dormant ? '#ff3333' : node.color;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '70px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.fillText(dormant ? '⚠️' : (node.icon || '•'), 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.9 });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(sphereSize * 2, sphereSize * 2, 1);
    group.add(sprite);

    if (dormant) {
       const glitchMesh = new THREE.Mesh(
         new THREE.SphereGeometry(sphereSize * 1.2),
         new THREE.MeshBasicMaterial({ color: '#ff0000', wireframe: true, transparent: true, opacity: 0.2 })
       );
       group.add(glitchMesh);
    }

    return group;
  }, [isDormant]);

  // Performance stats for "YOU"
  const stats = useMemo(() => {
    const avgMastery = topics.length > 0 
      ? Math.round(topics.reduce((acc, t) => acc + (t.mastery || 0), 0) / topics.length) 
      : 0;
    const strengths = topics.filter(t => (t.mastery || 0) >= 80).slice(0, 3);
    const growthNeeded = topics.filter(t => (t.mastery || 0) < 50 || isDormant(t)).slice(0, 3);
    return { avgMastery, strengths, growthNeeded };
  }, [topics, isDormant]);

  
  const handleProtocolLaunch = (mode) => {
    setSessionModalOpen(false);
    if (mode === 'test') {
       navigate('/custom-test', { state: { preSelectedTopic: activeNode.name } });
    } else if (mode === 'notes') {
       toast.info(`Generating Revision Notes for ${activeNode.name}...`);
       navigate('/ai-tools', { 
           state: { topic: activeNode.name, mode: 'revision-notes', autoStart: true } 
       });
    } else if (mode === 'flash') {
       toast.info(`Initializing Flashcards for ${activeNode.name}...`);
       navigate('/ai-tools', { 
           state: { topic: activeNode.name, mode: 'flash', autoStart: true } 
       });
    } else {
       navigate('/ai-tools', { 
           state: { topic: activeNode.name, mode: mode, autoStart: true } 
       });
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-64px)] overflow-hidden rounded-3xl border border-white/10 glass bg-[#050508]">
      <style>{`
        .nebula-glitch { animation: glitch 0.2s infinite; }
        @keyframes glitch {
          0% { transform: translate(0); opacity: 1; }
          20% { transform: translate(-2px, 1px); opacity: 0.8; }
          40% { transform: translate(2px, -1px); opacity: 0.9; }
          60% { transform: translate(-1px, -2px); opacity: 0.7; }
          80% { transform: translate(1px, 2px); opacity: 0.8; }
          100% { transform: translate(0); opacity: 1; }
        }
      `}</style>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none" />
      <div className="absolute top-8 left-8 z-30 space-y-4 w-80 pointer-events-auto">
         <GlowCard customSize={true} className="p-4 border border-white/10 shadow-2xl h-auto">
            <h1 className="text-2xl font-black text-white tracking-widest uppercase italic mb-4">Knowledge <span className="text-primary-light">Nebula</span></h1>
            <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
               <input 
                 type="text"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 placeholder="Search nebula coordinates..."
                 className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white focus:outline-none focus:border-primary-light transition-all shadow-inner"
               />
               <AnimatePresence>
                  {searchResults.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 right-0 mt-2 glass-card border border-white/10 overflow-hidden shadow-2xl max-h-64 overflow-y-auto z-50">
                       {searchResults.map(node => (
                          <button key={node.id} onClick={() => travelToNode(node)} className="w-full p-4 flex items-center gap-4 hover:bg-white/5 text-left border-b border-white/5 group">
                             <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 text-sm" style={{ color: node.color }}>{node.icon}</div>
                             <div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{node.level}</div>
                                <div className="text-sm font-bold text-white group-hover:text-primary-light">{node.name}</div>
                             </div>
                          </button>
                       ))}
                    </motion.div>
                  )}
               </AnimatePresence>
            </div>
         </GlowCard>
         <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5 shadow-lg backdrop-blur-md">
               <div className="w-2 h-2 rounded-full bg-primary-light nebula-pulse"></div>
               <span className="text-[9px] uppercase font-black text-gray-400 tracking-wider">AI Studio Link: ONLINE</span>
            </div>
         </div>
      </div>

      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#00000000"
        nodeThreeObject={nodeThreeObject}
        linkWidth={1.5}
        linkColor={l => l.target.color || 'rgba(255, 255, 255, 0.05)'}
        linkDirectionalParticles={4}
        linkDirectionalParticleSpeed={0.002}
        linkDirectionalParticleWidth={1.2}
        onNodeClick={travelToNode}
        onBackgroundClick={() => setSelectedNodeId(null)}
        nodeResolution={30}
        enableNodeDrag={false}
        enableNavigationControls={true}
        showNavInfo={false}
        controlType="trackball"
      />

        <AnimatePresence>
         {activeNode && (
           <motion.div
             key="side-panel"
             initial={{ x: 500, opacity: 0 }}
             animate={{ x: 0, opacity: 1 }}
             exit={{ x: 500, opacity: 0 }}
             className={`absolute top-0 right-0 bottom-0 w-[450px] p-0 z-[100] border-l border-white/20 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,1)] overflow-hidden bg-black/80 backdrop-blur-3xl`}
           >
             <GlowCard customSize={true} className="h-full border-none rounded-none p-12 overflow-y-auto">
                <button onClick={() => setSelectedNodeId(null)} className="absolute top-8 right-8 p-3 text-gray-500 hover:text-white rounded-full transition-all hover:bg-white/5 bg-black/20 z-10">
                   <X size={24} />
                </button>

                <div className="mb-12">
                   <div className="text-[11px] text-primary-light font-black uppercase tracking-[5px] mb-3">{activeNode.level} Vector</div>
                   <h2 className="text-5xl font-black text-white leading-tight tracking-tighter uppercase italic">{activeNode.name}</h2>
                </div>
                
                <div className="space-y-10 flex-1">
                   {activeNode.level === 'user' ? (
                     <div className="space-y-10">
                        <div className="p-10 bg-white/5 rounded-[50px] border border-white/10 text-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary-light/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative">
                               <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Nebula Maturity</div>
                               <div className="text-7xl font-black text-white italic">{stats.avgMastery}<span className="text-3xl text-primary-light">%</span></div>
                            </div>
                        </div>

                        <div className="space-y-6 text-left">
                           <h4 className="flex items-center gap-3 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-primary-light/20 pb-4">
                              <TrendingUp size={16} className="text-primary-light" />
                              Mastery Strongholds
                           </h4>
                           <div className="grid grid-cols-1 gap-4">
                              {stats.strengths.length > 0 ? stats.strengths.map(s => (
                                 <div key={s.id} className="p-5 glass border border-white/5 rounded-2xl flex justify-between items-center group hover:bg-white/5 transition-all">
                                    <span className="text-sm text-white font-bold">{s.name}</span>
                                    <span className="text-xs font-black text-primary-light">{s.mastery}%</span>
                                 </div>
                              )) : <p className="text-xs text-gray-600 italic">No strongholds mapped in current sector.</p>}
                           </div>
                        </div>

                        <div className="space-y-6 text-left">
                           <h4 className="flex items-center gap-3 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-accent/20 pb-4">
                              <AlertCircle size={16} className="text-accent" />
                              Cognitive Gaps
                           </h4>
                           <div className="grid grid-cols-1 gap-4">
                              {stats.growthNeeded.length > 0 ? stats.growthNeeded.map(s => (
                                 <div key={s.id} className={`p-5 glass border border-white/5 rounded-2xl flex justify-between items-center border-l-4 ${isDormant(s) ? 'border-red-500' : 'border-accent'}`}>
                                    <span className="text-sm text-white font-bold">{s.name}</span>
                                    <span className="text-xs font-black text-accent">{s.mastery}%</span>
                                 </div>
                              )) : <p className="text-xs text-gray-600 italic">Nebula sectors are optimized.</p>}
                           </div>
                        </div>
                     </div>
                   ) : (
                     <div className="space-y-10 text-left">
                       {/* Topic/Subject Specifics */}
                       {activeNode.level === 'topic' ? (
                         <div className="p-10 bg-white/5 rounded-[40px] border border-white/5 inner-glow relative">
                            <div className="flex items-center justify-between mb-6">
                               <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Mastery Spectrum</span>
                               <span className={`text-4xl font-black ${isDormant(activeNode) ? 'text-red-500' : 'text-primary-light'}`}>{activeNode.mastery}%</span>
                            </div>
                            <div className="w-full bg-white/10 h-4 rounded-full overflow-hidden shadow-inner">
                               <motion.div initial={{ width: 0 }} animate={{ width: `${activeNode.mastery}%` }} className={`h-full bg-gradient-to-r ${isDormant(activeNode) ? 'from-red-900 to-red-500' : 'from-primary-dark to-primary-light'}`} />
                            </div>
                            {isDormant(activeNode) && (
                              <div className="mt-6 flex items-center gap-3 text-red-500 animate-pulse">
                                 <AlertCircle size={14} />
                                 <span className="text-[10px] font-black uppercase tracking-widest">Dormant Sector Detected</span>
                              </div>
                            )}
                         </div>
                       ) : (
                         <div className="space-y-6">
                           <h4 className="flex items-center gap-3 text-xs font-black text-white uppercase tracking-widest"><Brain size={18} className="text-primary-light" /> Nebula Sub-Systems</h4>
                           <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                              {topics.filter(t => String(t.subjectId) === String(activeNode.id)).map(t => (
                                 <div key={t.id} onClick={() => travelToNode(t)} className="p-5 glass border border-white/5 hover:bg-white/10 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-white/20 flex justify-between items-center group">
                                    <span className="text-sm text-gray-300 group-hover:text-white font-bold">{t.name}</span>
                                    <ChevronRight size={16} className="text-gray-600 group-hover:text-white transition-transform group-hover:translate-x-1" />
                                 </div>
                              ))}
                           </div>
                         </div>
                       )}

                       {/* ALWAYS SHOW DEPLOYMENT FOR TOPICS/SUBJECTS */}
                       <div className="space-y-6 pt-6 border-t border-white/10">
                          <h4 className="text-[11px] font-black text-primary-light uppercase tracking-[5px] mb-6">AI Deployment</h4>
                          <div className="grid grid-cols-1 gap-4">
                             {[
                               { id: 'notes', name: 'Revision Notes', icon: <Star />, color: 'primary', desc: 'AI formula & shortcut synthesis' },
                               { id: 'flash', name: 'Flash Cards', icon: <Info />, color: 'accent', desc: 'Active recall socratic study pulses' },
                               { id: 'test', name: 'Take Test', icon: <Target />, color: 'red', desc: 'Full-screen examination' }
                             ].map(item => (
                               <button key={item.id} onClick={() => handleProtocolLaunch(item.id)} className="w-full p-6 glass border border-white/5 hover:bg-white/10 rounded-[28px] border border-white/10 transition-all flex items-center gap-6 group hover:translate-x-2">
                                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-black/40 group-hover:bg-primary-dark/20 transition-colors">{item.icon}</div>
                                  <div className="text-left">
                                     <div className="text-md font-black text-white uppercase tracking-tight italic">{item.name}</div>
                                     <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mt-1">{item.desc}</div>
                                  </div>
                               </button>
                             ))}
                          </div>
                       </div>
                     </div>
                   )}
                </div>
             </GlowCard>
           </motion.div>
         )}
       </AnimatePresence>

      {/* Session Mode Modal */}
      <AnimatePresence>
         {sessionModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSessionModalOpen(false)} className="absolute inset-0 bg-black/95 backdrop-blur-3xl" />
               <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-4xl">
                  <GlowCard customSize={true} className="p-12 border border-white/10 shadow-[0_0_100px_rgba(0,242,255,0.1)] text-center h-auto">
                     <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter italic">Mission <span className="text-primary-light">Control</span></h2>
                     <p className="text-gray-500 text-[10px] mb-12 uppercase tracking-[6px] font-bold text-center">Select deployment protocol</p>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {[
                           { id: 'notes', name: 'Revision Notes', icon: <Star />, color: 'primary', desc: 'AI notes with tricks & formulas.' },
                           { id: 'flash', name: 'Flash Cards', icon: <Info />, color: 'accent', desc: 'Active recall socratic study pulses.' },
                           { id: 'test', name: 'Take Test', icon: <Target />, color: 'red', desc: 'Full-screen examination simulation.' },
                           { id: 'teach', name: 'Guided Study', icon: <Brain />, color: 'yellow', desc: 'Deep-dive teaching sequence.' }
                        ].map(mode => (
                           <button 
                             key={mode.id}
                             className="flex items-center gap-6 p-6 glass border border-white/5 rounded-3xl text-left hover:border-primary-light/40 hover:bg-white/5 transition-all group"
                             onClick={() => handleProtocolLaunch(mode.id)}
                           >
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                                 mode.color === 'primary' ? 'bg-primary-dark/20 text-primary-light' : 
                                 mode.color === 'accent' ? 'bg-accent/20 text-accent' : 
                                 mode.color === 'red' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                              } group-hover:scale-110 transition-transform`}>
                                 {mode.icon}
                              </div>
                              <div className="flex-1">
                                 <h4 className="text-white font-black uppercase tracking-[2px] text-base mb-1 italic">{mode.name}</h4>
                                 <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">{mode.desc}</p>
                              </div>
                              <ChevronRight size={20} className="text-gray-700 group-hover:text-white group-hover:translate-x-2 transition-all" />
                           </button>
                        ))}
                     </div>
                  </GlowCard>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
};

export default KnowledgeNebula;
