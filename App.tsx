import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Maximize, Camera, CameraOff, Palette, Activity } from 'lucide-react';

import { ParticleShape, ParticleState, HandGestureTool } from './types';
import { GeminiController } from './components/GeminiController';
import { ParticleScene } from './components/ParticleScene';

declare global {
  interface Window {
    // Accessing aistudio via explicit casting to avoid conflict with existing AIStudio type
  }
}

export default function App() {
  const [active, setActive] = useState(false);
  const [apiKeyReady, setApiKeyReady] = useState(!!process.env.API_KEY);
  
  const [state, setState] = useState<ParticleState>({
    shape: ParticleShape.SATURN,
    color: '#00ffff',
    dispersion: 0,
    scale: 1,
  });

  const handleGeminiUpdate = useCallback((data: HandGestureTool) => {
    setState(prev => ({
      ...prev,
      dispersion: data.dispersion,
      scale: data.scale
    }));
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const handleApiKey = async () => {
    // If we already have env var, good. If not, try the window selector.
    // Use 'any' cast to avoid type conflicts with global AIStudio definition
    const win = window as any;
    if (!process.env.API_KEY && win.aistudio) {
        await win.aistudio.openSelectKey();
        setApiKeyReady(true);
    }
  };

  return (
    <div className="w-full h-screen bg-black relative font-sans text-white overflow-hidden">
      
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 20], fov: 60 }}>
          <ambientLight intensity={0.5} />
          <ParticleScene particleState={state} />
          <OrbitControls enableZoom={false} autoRotate={!active} autoRotateSpeed={0.5} />
        </Canvas>
      </div>

      {/* Gemini Logic (Headless-ish) */}
      <GeminiController isActive={active} onUpdate={handleGeminiUpdate} />

      {/* UI Overlay */}
      <div className="absolute top-0 right-0 p-6 z-10 flex flex-col gap-4 w-72">
        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 p-5 rounded-2xl shadow-2xl">
          <div className="flex justify-between items-center mb-6">
             <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
               Kinetic Particles
             </h1>
             <button onClick={toggleFullScreen} className="p-2 hover:bg-white/10 rounded-full transition">
               <Maximize size={18} />
             </button>
          </div>

          {/* Model Selector */}
          <div className="space-y-3 mb-6">
            <label className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Model Shape</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ParticleShape).map((shape) => (
                <button
                  key={shape}
                  onClick={() => setState(s => ({ ...s, shape }))}
                  className={`px-3 py-2 text-xs rounded-lg border transition-all duration-300 ${
                    state.shape === shape 
                      ? 'bg-white/10 border-blue-500 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
                      : 'border-gray-700 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div className="space-y-3 mb-6">
            <label className="text-xs text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-2">
              <Palette size={12} /> Particle Color
            </label>
            <div className="flex gap-2 items-center">
              <input 
                type="color" 
                value={state.color} 
                onChange={(e) => setState(s => ({ ...s, color: e.target.value }))}
                className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
              />
              <span className="text-xs text-gray-500 font-mono">{state.color}</span>
            </div>
          </div>

          {/* Data Viz */}
          <div className="space-y-3 mb-6">
             <label className="text-xs text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-2">
               <Activity size={12} /> Real-time Data
             </label>
             <div className="space-y-2">
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">Dispersion</span>
                 <span className="text-blue-400 font-mono">{state.dispersion.toFixed(2)}</span>
               </div>
               <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-blue-500 transition-all duration-300"
                   style={{ width: `${Math.min(state.dispersion * 50, 100)}%` }}
                 />
               </div>
               
               <div className="flex justify-between text-xs mt-2">
                 <span className="text-gray-500">Scale</span>
                 <span className="text-purple-400 font-mono">{state.scale.toFixed(2)}</span>
               </div>
               <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-purple-500 transition-all duration-300"
                   style={{ width: `${Math.min(state.scale * 50, 100)}%` }}
                 />
               </div>
             </div>
          </div>

          {/* Controls */}
          <div className="pt-4 border-t border-gray-800">
            {apiKeyReady || process.env.API_KEY ? (
               <button
               onClick={() => setActive(!active)}
               className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-300 ${
                 active 
                   ? 'bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500/20' 
                   : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50'
               }`}
             >
               {active ? <><CameraOff size={18} /> Stop Vision</> : <><Camera size={18} /> Start Vision Control</>}
             </button>
            ) : (
              <button
                 onClick={handleApiKey}
                 className="w-full py-3 px-4 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 transition"
              >
                Select API Key
              </button>
            )}
            
            <p className="text-[10px] text-gray-500 text-center mt-3 leading-relaxed">
              Enable camera to control particles with hand gestures. 
              <br/>Move hands apart to disperse.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}