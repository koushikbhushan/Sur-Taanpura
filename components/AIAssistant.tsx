import React, { useState } from 'react';
import { getRagaSuggestions } from '../services/geminiService';
import { Pitch, StringTuning } from '../types';

interface AIAssistantProps {
  onApplySettings: (pitch: Pitch, tuning: StringTuning) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onApplySettings }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{name: string, desc: string} | null>(null);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSuggestion(null);
    
    const result = await getRagaSuggestions(query);
    if (result) {
      setSuggestion({ name: result.ragaName, desc: result.description });
      onApplySettings(result.suggestedPitch as Pitch, result.suggestedTuning as StringTuning);
    }
    setLoading(false);
  };

  return (
    <div className="bg-white/5 rounded-lg p-4 border border-white/10 mt-6 w-full max-w-lg">
      <h3 className="text-gold-500 font-serif text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
        </svg>
        AI Tuner
      </h3>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder="e.g. 'Raag Yaman' or 'Morning practice'"
          className="flex-1 bg-black/30 border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-gold-500/50 text-white placeholder-gray-500"
        />
        <button 
          onClick={handleAsk}
          disabled={loading}
          className="bg-gold-600 hover:bg-gold-500 text-black px-4 py-2 rounded text-sm font-bold transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Ask'}
        </button>
      </div>
      {suggestion && (
        <div className="mt-3 text-xs text-gray-300 bg-black/20 p-2 rounded border-l-2 border-gold-500">
          <p className="font-bold text-gold-500">{suggestion.name}</p>
          <p>{suggestion.desc}</p>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
