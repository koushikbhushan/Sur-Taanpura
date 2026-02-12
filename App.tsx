import React, { useState, useEffect, useRef } from 'react';
import { audioEngine } from './services/audioEngine';
import { Pitch, StringTuning } from './types';
import Knob from './components/Knob';
import Visualizer from './components/Visualizer';
import AIAssistant from './components/AIAssistant';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pitch, setPitch] = useState<Pitch>(Pitch.C);
  const [tuning, setTuning] = useState<StringTuning>(StringTuning.Pa);
  const [tempo, setTempo] = useState(50);
  const [volume, setVolume] = useState(75);
  const [fineTune, setFineTune] = useState(0);
  const [baseOctave, setBaseOctave] = useState(2); // Default to Low (Male) range
  const [activeString, setActiveString] = useState<number | null>(null);

  // Sync state with audio engine
  useEffect(() => {
    audioEngine.setPitch(pitch);
    audioEngine.setTuning(tuning);
    audioEngine.setTempo(tempo);
    audioEngine.setVolume(volume / 100);
    audioEngine.setFineTune(fineTune);
    audioEngine.setBaseOctave(baseOctave);
    
    audioEngine.setOnPluck((index) => {
      setActiveString(index);
      // Reset active string after a short burst for visual effect
      setTimeout(() => setActiveString(null), 300);
    });
  }, [pitch, tuning, tempo, volume, fineTune, baseOctave]);

  const togglePlay = async () => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
      setActiveString(null);
    } else {
      await audioEngine.start();
      setIsPlaying(true);
    }
  };

  const handleStringClick = (index: number) => {
    audioEngine.pluckString(index);
  };

  const handleAISettings = (newPitch: Pitch, newTuning: StringTuning) => {
    setPitch(newPitch);
    setTuning(newTuning);
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center p-4 font-sans text-gray-100 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 to-neutral-950">
      
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-serif text-gold-500 mb-2 drop-shadow-lg tracking-wider">Sur-Rang</h1>
        <p className="text-gray-400 text-sm tracking-widest uppercase">Professional Digital Taanpura</p>
      </header>

      {/* Main Machine Interface */}
      <main className="bg-wood-900 border border-wood-800 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6 md:p-10 max-w-4xl w-full flex flex-col md:flex-row gap-10">
        
        {/* Left Panel: Visuals & Main Toggle */}
        <div className="flex-1 flex flex-col items-center justify-between gap-8">
          <Visualizer activeStringIndex={activeString} onStringClick={handleStringClick} />
          
          <button 
            onClick={togglePlay}
            className={`w-24 h-24 rounded-full border-4 flex items-center justify-center shadow-lg transition-all duration-300 group
            ${isPlaying 
              ? 'border-red-500/30 bg-gradient-to-br from-red-900 to-black text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.2)]' 
              : 'border-green-500/30 bg-gradient-to-br from-green-900 to-black text-green-500 shadow-[0_0_30px_rgba(34,197,94,0.2)]'
            }`}
          >
            {isPlaying ? (
               <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-10 h-10 group-hover:scale-95 transition-transform"><path d="M15 6H9v12h6V6z" /></svg>
            ) : (
               <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-10 h-10 ml-1 group-hover:scale-110 transition-transform"><path d="M8 5v14l11-7z" /></svg>
            )}
          </button>
          
          <p className="text-xs text-gray-500 uppercase tracking-widest">Tap strings to tune</p>
        </div>

        {/* Right Panel: Controls */}
        <div className="flex-1 flex flex-col gap-6 bg-black/20 p-6 rounded-2xl border border-white/5">
          
          {/* Pitch & Range Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-serif text-gold-500 uppercase tracking-widest">Pitch (Sur)</label>
              <select 
                value={pitch}
                onChange={(e) => setPitch(e.target.value as Pitch)}
                className="bg-black/40 border border-white/10 text-white rounded p-3 focus:outline-none focus:border-gold-500 cursor-pointer font-mono"
              >
                {Object.values(Pitch).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
               <label className="text-xs font-serif text-gold-500 uppercase tracking-widest">Range</label>
               <div className="flex bg-black/40 rounded p-1 border border-white/10 h-full">
                  <button
                     onClick={() => setBaseOctave(2)}
                     className={`flex-1 text-xs font-bold rounded transition-colors ${baseOctave === 2 ? 'bg-gold-600 text-black' : 'text-gray-500 hover:text-gray-300'}`}
                  >Low (Male)</button>
                  <button
                     onClick={() => setBaseOctave(3)}
                     className={`flex-1 text-xs font-bold rounded transition-colors ${baseOctave === 3 ? 'bg-gold-600 text-black' : 'text-gray-500 hover:text-gray-300'}`}
                  >High (Fem)</button>
               </div>
            </div>
          </div>
            
          {/* String Tuning Controls */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/5 pt-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-serif text-gold-500 uppercase tracking-widest">1st String Note</label>
              <select 
                value={tuning}
                onChange={(e) => setTuning(e.target.value as StringTuning)}
                className="bg-black/40 border border-white/10 text-white rounded p-3 focus:outline-none focus:border-gold-500 cursor-pointer font-mono"
              >
                {Object.values(StringTuning).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Knobs Row */}
          <div className="flex justify-around items-center py-4 border-t border-b border-white/5">
            <Knob 
              label="Tempo" 
              value={tempo} 
              min={1} 
              max={100} 
              onChange={setTempo} 
            />
            <Knob 
              label="Volume" 
              value={volume} 
              min={0} 
              max={100} 
              onChange={setVolume} 
            />
          </div>

          {/* Fine Tune Slider */}
          <div className="flex flex-col gap-2">
             <div className="flex justify-between text-xs text-gray-400">
               <span>Flat (-100c)</span>
               <span className="text-gold-500">Fine Tune</span>
               <span>Sharp (+100c)</span>
             </div>
             <input 
               type="range" 
               min="-100" 
               max="100" 
               value={fineTune} 
               onChange={(e) => setFineTune(Number(e.target.value))}
               className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-gold-500"
             />
             <div className="text-center font-mono text-xs text-gold-500">{fineTune > 0 ? '+' : ''}{fineTune} cents</div>
          </div>
          
          {/* AI Helper */}
          <AIAssistant onApplySettings={handleAISettings} />

        </div>
      </main>

      <footer className="mt-8 text-gray-600 text-xs text-center max-w-lg">
        <p>Tip: Connect to good speakers for the full spectrum of harmonics. The "Jivari" effect is synthesized using a sawtooth waveform with formant filtering.</p>
      </footer>
    </div>
  );
};

export default App;