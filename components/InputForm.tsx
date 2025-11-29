import React, { useState } from 'react';
import { Globe, ArrowRight, Loader2, XCircle, Download } from 'lucide-react';
import { isValidUrl } from '../services/scraperService';
import { ScraperStatus } from '../types';

interface InputFormProps {
  onScrape: (urls: string[]) => void;
  status: ScraperStatus;
}

const InputForm: React.FC<InputFormProps> = ({ onScrape, status }) => {
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const rawLines = inputText.split('\n');
    const validUrls: string[] = [];
    
    for (let line of rawLines) {
      line = line.trim();
      // Remove surrounding quotes if present (both single and double for robustness)
      line = line.replace(/^["']|["']$/g, '');

      if (!line) continue;
      
      if (!line.startsWith('http://') && !line.startsWith('https://')) {
        line = 'https://' + line;
      }

      if (isValidUrl(line)) {
        validUrls.push(line);
      }
    }

    if (validUrls.length === 0) {
      setError('Please enter at least one valid URL');
      return;
    }

    onScrape(validUrls);
  };

  const isLoading = status === ScraperStatus.LOADING;
  const isBulk = inputText.trim().split('\n').filter(l => l.trim()).length > 1;

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl opacity-75 blur transition duration-1000 group-hover:opacity-100 group-hover:duration-200"></div>
        <div className="relative flex flex-col bg-slate-900 rounded-xl p-2 shadow-2xl ring-1 ring-white/10">
          
          <div className="flex items-start w-full">
            <div className="pl-4 pr-3 pt-3 text-slate-400">
              <Globe className="w-6 h-6" />
            </div>
            <textarea
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-500 font-mono text-sm min-h-[60px] max-h-[200px] resize-y py-3 px-2 custom-scrollbar"
              placeholder={'"https://example.com"\n"https://another-site.com"'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          </div>

          <div className="flex justify-end px-2 pb-2">
            <button
              type="submit"
              disabled={isLoading}
              className={`
                px-6 py-2 rounded-lg font-semibold text-white flex items-center space-x-2 transition-all duration-200
                ${isLoading 
                  ? 'bg-slate-800 cursor-not-allowed text-slate-400' 
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 active:scale-95'}
              `}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  {isBulk ? <Download className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                  <span>{isBulk ? 'Download Zip' : 'Extract HTML'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
      
      {error && (
        <div className="mt-3 flex items-center space-x-2 text-red-400 bg-red-950/30 px-4 py-2 rounded-lg border border-red-900/50 animate-fadeIn">
          <XCircle className="w-4 h-4" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}
      
      <p className="mt-3 text-center text-xs text-slate-500">
        Tip: Paste multiple URLs (one per line) to download them as a ZIP folder. Quotes are automatically stripped.
      </p>
    </div>
  );
};

export default InputForm;