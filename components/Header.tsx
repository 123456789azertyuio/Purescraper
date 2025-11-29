import React from 'react';
import { Terminal, Code2 } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Terminal className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">PureScrape</h1>
            <p className="text-xs text-slate-400 font-mono">NO-AI // RAW HTML EXTRACTOR</p>
          </div>
        </div>
        <div className="hidden md:flex items-center space-x-4 text-sm text-slate-400">
           <span className="flex items-center space-x-1">
             <Code2 size={16} />
             <span>Algorithm only</span>
           </span>
        </div>
      </div>
    </header>
  );
};

export default Header;