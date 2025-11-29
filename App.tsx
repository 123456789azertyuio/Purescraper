import React, { useState } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import ResultDisplay from './components/ResultDisplay';
import { fetchHtml, fetchBulkHtml } from './services/scraperService';
import { downloadAsZip } from './services/zipService';
import { ScraperStatus, ScrapeResult } from './types';
import { AlertTriangle, DownloadCloud, FileArchive, CheckCircle2 } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<ScraperStatus>(ScraperStatus.IDLE);
  const [result, setResult] = useState<ScrapeResult | null>(null); // For single result
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Bulk state
  const [isBulk, setIsBulk] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, lastUrl: '' });
  const [bulkReady, setBulkReady] = useState(false);

  const handleScrape = async (urls: string[]) => {
    setStatus(ScraperStatus.LOADING);
    setResult(null);
    setErrorMsg(null);
    setBulkReady(false);
    
    const isMulti = urls.length > 1;
    setIsBulk(isMulti);

    try {
      if (isMulti) {
        // BULK MODE
        setProgress({ current: 0, total: urls.length, lastUrl: '' });
        
        const results = await fetchBulkHtml(urls, (completed, total, currentUrl) => {
          setProgress({ current: completed, total, lastUrl: currentUrl });
        });

        await downloadAsZip(results);
        setBulkReady(true);
        setStatus(ScraperStatus.SUCCESS);
      } else {
        // SINGLE MODE
        const data = await fetchHtml(urls[0]);
        setResult(data);
        setStatus(ScraperStatus.SUCCESS);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to fetch content.');
      setStatus(ScraperStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans selection:bg-indigo-500/30">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
        
        <div className="text-center mb-12 max-w-2xl">
          <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-white to-indigo-300 mb-6 tracking-tight">
            See What The Web Is Made Of
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Enter URLs below to retrieve raw HTML. <br/>
            <span className="text-indigo-400">Bulk Mode:</span> Paste multiple links to download a ZIP folder of HTML files.
          </p>
        </div>

        <InputForm onScrape={handleScrape} status={status} />

        {/* Progress Bar for Bulk */}
        {isBulk && status === ScraperStatus.LOADING && (
          <div className="w-full max-w-xl mb-8 animate-in fade-in">
             <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-medium text-white flex items-center space-x-2">
                    <DownloadCloud className="w-4 h-4 text-indigo-400 animate-bounce" />
                    <span>Processing...</span>
                  </span>
                  <span className="text-xs font-mono text-slate-400">{progress.current} / {progress.total}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
                  <div 
                    className="bg-indigo-500 h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 truncate font-mono">
                  Fetching: {progress.lastUrl}
                </p>
             </div>
          </div>
        )}

        {/* Bulk Success Message */}
        {isBulk && status === ScraperStatus.SUCCESS && bulkReady && (
           <div className="w-full max-w-xl mb-8 animate-in slide-in-from-bottom-4">
             <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-6 text-center">
               <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 text-green-400 mb-3">
                 <FileArchive className="w-6 h-6" />
               </div>
               <h3 className="text-lg font-bold text-white mb-1">Download Started</h3>
               <p className="text-slate-400 text-sm">
                 Your ZIP folder containing {progress.total} HTML files has been generated.
               </p>
             </div>
           </div>
        )}

        {status === ScraperStatus.ERROR && errorMsg && (
          <div className="w-full max-w-3xl mb-8 animate-in fade-in slide-in-from-top-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-400 font-medium text-sm">Extraction Failed</h3>
                <p className="text-red-400/80 text-sm mt-1">{errorMsg}</p>
              </div>
            </div>
          </div>
        )}

        {!isBulk && status === ScraperStatus.SUCCESS && result && (
          <ResultDisplay result={result} />
        )}

        {status === ScraperStatus.IDLE && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-12 opacity-50">
            <FeatureItem 
              title="Bulk Downloading" 
              desc="Paste a list of links to get a ZIP file of all pages instantly." 
            />
            <FeatureItem 
              title="Smart Parsing" 
              desc="Automatically extracts match tables for single sport URLs." 
            />
            <FeatureItem 
              title="Secure" 
              desc="Client-side processing. No data stored on our servers." 
            />
          </div>
        )}
      </main>

      <footer className="py-8 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} PureScrape. Built with React & TypeScript.</p>
      </footer>
    </div>
  );
};

const FeatureItem: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div className="border border-slate-800/50 rounded-lg p-6 bg-slate-900/20">
    <h3 className="text-slate-300 font-semibold mb-2">{title}</h3>
    <p className="text-slate-500 text-sm">{desc}</p>
  </div>
);

export default App;
