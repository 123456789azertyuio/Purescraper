import React, { useState } from 'react';
import { Copy, Check, FileCode, Database, Clock, Server } from 'lucide-react';
import { ScrapeResult } from '../types';

interface ResultDisplayProps {
  result: ScrapeResult | null;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(result.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format bytes to readable size
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-7xl mx-auto animate-in slide-in-from-bottom-4 duration-500 fade-in">
      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard 
          icon={<Database className="text-blue-400" />} 
          label="Size" 
          value={formatBytes(result.contentLength)} 
        />
        <StatCard 
          icon={<Server className="text-green-400" />} 
          label="Status" 
          value={result.status.toString()} 
        />
        <StatCard 
          icon={<Clock className="text-purple-400" />} 
          label="Time" 
          value={new Date(result.timestamp).toLocaleTimeString()} 
        />
        <StatCard 
          icon={<FileCode className="text-orange-400" />} 
          label="Lines" 
          value={result.content.split('\n').length.toLocaleString()} 
        />
      </div>

      {/* Code Viewer */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col h-[600px]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1.5 mr-4">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            <span className="text-xs font-mono text-slate-400 truncate max-w-[200px] md:max-w-md">
              source: {result.url}
            </span>
          </div>
          
          <button
            onClick={handleCopy}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy HTML</span>
              </>
            )}
          </button>
        </div>
        
        <div className="flex-1 overflow-auto bg-slate-950 p-4 custom-scrollbar">
          <pre className="text-xs sm:text-sm font-mono leading-relaxed text-slate-300 whitespace-pre-wrap break-all">
            <code>{result.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string }> = ({ icon, label, value }) => (
  <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-lg flex items-center space-x-4 hover:bg-slate-800/50 transition-colors">
    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/50">
      {React.cloneElement(icon as React.ReactElement, { size: 20 })}
    </div>
    <div>
      <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">{label}</p>
      <p className="text-white font-mono font-medium">{value}</p>
    </div>
  </div>
);

export default ResultDisplay;