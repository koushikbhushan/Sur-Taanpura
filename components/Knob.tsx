import React, { useState, useEffect, useRef } from 'react';

interface KnobProps {
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  label: string;
  size?: number;
}

const Knob: React.FC<KnobProps> = ({ value, min, max, onChange, label, size = 64 }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startValue, setStartValue] = useState(0);
  const knobRef = useRef<HTMLDivElement>(null);

  // Convert value to degrees (approx -135 to 135)
  const percent = (value - min) / (max - min);
  const angle = percent * 270 - 135;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartY(e.clientY);
    setStartValue(value);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaY = startY - e.clientY;
      const range = max - min;
      // Sensitivity: Full screen height = 2x range change
      const deltaVal = (deltaY / 200) * range; 
      let newVal = startValue + deltaVal;
      newVal = Math.max(min, Math.min(max, newVal));
      onChange(newVal);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startY, startValue, min, max, onChange]);

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div 
        ref={knobRef}
        className="relative rounded-full bg-gradient-to-b from-wood-800 to-wood-900 shadow-xl border-2 border-wood-800 cursor-ns-resize"
        style={{ width: size, height: size }}
        onMouseDown={handleMouseDown}
      >
        {/* Indicator dot */}
        <div 
          className="absolute w-2 h-2 bg-gold-500 rounded-full shadow-[0_0_5px_#d4af37]"
          style={{
            top: '15%',
            left: '50%',
            marginLeft: '-4px',
            transformOrigin: `50% ${size * 0.35}px`,
            transform: `rotate(${angle}deg)`
          }}
        />
        
        {/* Decorative inner circle */}
        <div className="absolute inset-2 rounded-full border border-white/5 opacity-20"></div>
      </div>
      <span className="text-xs font-serif text-gold-500 tracking-widest uppercase">{label}</span>
      <span className="text-xs text-gray-400 font-mono">{Math.round(value)}</span>
    </div>
  );
};

export default Knob;
