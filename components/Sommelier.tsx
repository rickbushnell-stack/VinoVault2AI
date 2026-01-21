
import React, { useState, useRef } from 'react';
import { analyzeWineLabel, getPairingSuggestion, parseInvoice, parseBulkData, searchWineOnline } from '../services/geminiService';
import { Wine, WineType } from '../types';
import StarRating from './StarRating';

interface SommelierProps {
  onAddWine: (wine: Partial<Wine>) => void;
  onBulkAdd: (wines: Partial<Wine>[]) => void;
}

const Sommelier: React.FC<SommelierProps> = ({ onAddWine, onBulkAdd }) => {
  const [mode, setMode] = useState<'selection' | 'label' | 'invoice' | 'web' | 'bulk'>('selection');
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [aiData, setAiData] = useState<any>(null);
  const [bulkData, setBulkData] = useState<any[]>([]);
  const [rawText, setRawText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [pairing, setPairing] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');
  const [personalRating, setPersonalRating] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setMode('selection');
    setPreviewUrl(null);
    setAiData(null);
    setPairing(null);
    setBulkData([]);
    setRawText('');
    setSearchQuery('');
    setLocation('');
    setPersonalNotes('');
    setPersonalRating(0);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setPreviewUrl(base64);
      setAnalyzing(true);
      setAiData(null);

      try {
        if (mode === 'label') {
          const result = await analyzeWineLabel(base64);
          setAiData(result);
          if (result?.name) {
            const pairingInfo = await getPairingSuggestion(result.name, result.briefNotes || '');
            setPairing(pairingInfo || null);
          }
        } else if (mode === 'invoice') {
          const results = await parseInvoice(base64);
          setBulkData(results);
        }
      } catch (err) {
        console.error("Analysis failed", err);
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleWebSearch = async () => {
    if (!searchQuery.trim()) return;
    setAnalyzing(true);
    setAiData(null);
    try {
      const result = await searchWineOnline(searchQuery);
      if (result) {
        setAiData(result);
        setPreviewUrl(result.imageUrl || null);
        const pairingInfo = await getPairingSuggestion(result.name, result.notes || '');
        setPairing(pairingInfo || null);
      }
    } catch (err) {
      console.error("Web search failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleBulkTextSubmit = async () => {
    if (!rawText.trim()) return;
    setAnalyzing(true);
    try {
      const results = await parseBulkData(rawText);
      setBulkData(results);
    } catch (err) {
      console.error("Bulk parse failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const finalizeBulkAdd = () => {
    const wines = bulkData.map(item => ({
      ...item,
      addedAt: Date.now(),
      type: (item.type as WineType) || WineType.RED,
      quantity: item.quantity || 1,
      price: item.price || 0,
      personalRating: 0,
      tastingProfile: { primary: [], secondary: [], tertiary: [] },
      location: location.trim() || undefined,
    }));
    onBulkAdd(wines);
    reset();
  };

  const addToVault = () => {
    if (!aiData) return;
    const finalImageUrl = aiData.imageUrl || previewUrl || undefined;
    onAddWine({
      ...aiData,
      imageUrl: finalImageUrl,
      location: location.trim() || undefined,
      personalNotes: personalNotes.trim() || undefined,
      personalRating: personalRating,
      addedAt: Date.now(),
      quantity: aiData.quantity || 1,
      price: aiData.estimatedPrice || aiData.price || 0,
      marketPrice: aiData.marketPrice,
      rating: aiData.suggestedRating || 80,
      tastingProfile: { primary: [], secondary: [], tertiary: [] },
      notes: aiData.briefNotes || aiData.notes || '',
      type: aiData.type as WineType || WineType.RED,
    });
    reset();
  };

  const ActionCard = ({ title, desc, icon, onClick, color }: { title: string, desc: string, icon: React.ReactNode, onClick: () => void, color: string }) => (
    <button 
      onClick={onClick}
      className="group bg-slate-900/40 border border-slate-800 hover:border-amber-500/50 p-6 rounded-[2rem] text-left transition-all hover:scale-[1.02] shadow-xl"
    >
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl font-serif font-bold text-amber-50 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </button>
  );

  if (mode === 'selection') {
    return (
      <div className="max-w-5xl mx-auto space-y-12 py-10">
        <div className="text-center space-y-4">
          <h2 className="text-5xl font-serif text-amber-50">Cellar Intelligence</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Choose a high-fidelity method to import your collection. Our AI handles the research and provenance.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ActionCard title="Label Cam" desc="Identify a bottle via photo." color="bg-amber-600" onClick={() => setMode('label')} icon={<svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
          <ActionCard title="Invoice Audit" desc="Bulk import from receipts." color="bg-blue-600" onClick={() => setMode('invoice')} icon={<svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
          <ActionCard title="Market Search" desc="Search the global database." color="bg-emerald-600" onClick={() => setMode('web')} icon={<svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
          <ActionCard title="Bulk Entry" desc="Paste text or spreadsheets." color="bg-purple-600" onClick={() => setMode('bulk')} icon={<svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16m-7 6h7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10">
      <div className="flex items-center justify-between mb-10">
        <button onClick={reset} className="flex items-center gap-2 text-slate-500 hover:text-amber-500 transition-colors font-bold uppercase tracking-widest text-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> Back
        </button>
        <h2 className="text-2xl font-serif text-amber-50 uppercase tracking-widest">{mode} Import</h2>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[3rem] shadow-2xl backdrop-blur-md">
        {mode === 'bulk' && bulkData.length === 0 && !analyzing && (
          <div className="space-y-6">
            <textarea 
              className="w-full bg-slate-950 border border-slate-800 rounded-[2rem] p-8 text-amber-50 min-h-[300px] outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Paste a list of wines here... (e.g. 3x Opus One 2018, 1x Petrus 2015)"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />
            <button onClick={handleBulkTextSubmit} className="w-full bg-amber-600 py-5 rounded-2xl font-bold text-white shadow-xl">Process List</button>
          </div>
        )}

        {bulkData.length > 0 && !analyzing && (
          <div className="space-y-6">
            <h3 className="text-xl font-serif text-amber-50">Verified {bulkData.length} Bottles</h3>
            <div className="space-y-3">
              {bulkData.map((item, idx) => (
                <div key={idx} className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <p className="text-amber-50 font-bold">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.winery} • {item.vintage}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-emerald-400">${item.price}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={finalizeBulkAdd} className="w-full bg-emerald-600 py-5 rounded-2xl font-bold text-white shadow-xl">Add All to Vault</button>
          </div>
        )}

        {mode === 'web' && !aiData && !analyzing && (
          <div className="max-w-2xl mx-auto space-y-6">
            <input 
              type="text" autoFocus placeholder="Wine Name and Vintage..."
              className="w-full bg-slate-950 border border-slate-800 rounded-3xl py-6 px-8 text-amber-50 outline-none focus:ring-2 focus:ring-amber-500 text-2xl font-serif shadow-inner"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleWebSearch()}
            />
            <button onClick={handleWebSearch} className="w-full bg-amber-600 py-5 rounded-3xl font-bold text-white shadow-xl">Consult the Sommelier</button>
          </div>
        )}

        {(mode === 'label' || mode === 'invoice') && !aiData && bulkData.length === 0 && !analyzing && (
           <div onClick={() => fileInputRef.current?.click()} className="group w-full py-24 border-2 border-dashed border-slate-800 hover:border-amber-500/50 rounded-[2.5rem] flex flex-col items-center justify-center gap-6 cursor-pointer transition-all bg-slate-950/20">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
               <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div className="text-center">
              <p className="text-xl font-serif text-amber-50 mb-1">Upload Photo</p>
              <p className="text-slate-500 text-sm">Snap a label or pick an image</p>
            </div>
          </div>
        )}

        {analyzing && (
          <div className="py-24 flex flex-col items-center text-center">
            <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h3 className="text-2xl font-serif text-amber-50 mb-2">Analyzing Provenance...</h3>
          </div>
        )}

        {aiData && !analyzing && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="relative rounded-[2rem] overflow-hidden aspect-[3/4] bg-slate-950">
              {previewUrl && <img src={previewUrl} className="w-full h-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6">
                 <h3 className="text-3xl font-serif text-amber-50 leading-tight">{aiData.name}</h3>
                 <p className="text-amber-500">{aiData.winery} • {aiData.vintage}</p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="bg-slate-950/50 p-6 rounded-3xl border border-slate-800 space-y-4">
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Initial Appraisal</p>
                 <StarRating rating={personalRating} onChange={setPersonalRating} size="lg" />
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Location in Cellar" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-amber-50 outline-none focus:border-amber-500" value={location} onChange={(e) => setLocation(e.target.value)} />
                <textarea placeholder="Initial Tasting Notes..." className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-amber-50 min-h-[120px] outline-none focus:border-amber-500" value={personalNotes} onChange={(e) => setPersonalNotes(e.target.value)} />
              </div>
              <button onClick={addToVault} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-5 rounded-3xl shadow-xl transition-all hover:-translate-y-1">Confirm & Add to Vault</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sommelier;
