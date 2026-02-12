import React from 'react';

interface VisualizerProps {
  activeStringIndex: number | null; // 0 to 3
  onStringClick?: (index: number) => void;
}

const Visualizer: React.FC<VisualizerProps> = ({ activeStringIndex, onStringClick }) => {
  return (
    <div className="relative w-full max-w-md h-64 bg-wood-900 rounded-xl border-4 border-wood-800 shadow-2xl overflow-hidden flex flex-row justify-center items-stretch gap-8 p-8">
      {/* Background Texture */}
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]"></div>
      
      {/* Strings */}
      {[0, 1, 2, 3].map((index) => {
        const isActive = activeStringIndex === index;
        return (
          <div 
            key={index} 
            onClick={() => onStringClick && onStringClick(index)}
            className="relative h-full flex items-center justify-center w-8 group cursor-pointer"
            title={`String ${index + 1}`}
          >
             {/* Hit Area (Invisible but wider for easier clicking) */}
             <div className="absolute inset-y-0 w-full hover:bg-white/5 transition-colors rounded"></div>

             {/* The String */}
             <div 
                className={`w-1 bg-gradient-to-b from-gray-300 via-white to-gray-300 rounded-full h-full transition-transform duration-75 pointer-events-none
                ${isActive ? 'animate-vibrate scale-x-150 shadow-[0_0_10px_white]' : 'opacity-60 group-hover:opacity-100 group-hover:shadow-[0_0_5px_rgba(255,255,255,0.3)]'}`}
             ></div>
             
             {/* Bridge Indicator (Bottom) */}
             <div className="absolute bottom-0 w-8 h-4 bg-ivory rounded-t-lg opacity-80 pointer-events-none"></div>
          </div>
        );
      })}
    </div>
  );
};

export default Visualizer;
