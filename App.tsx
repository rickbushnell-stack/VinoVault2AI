
import React, { useState, useEffect } from 'react';
import { Wine, WineType, TastingProfile } from './types';
import { INITIAL_WINES, TASTING_CHARACTERISTICS } from './constants';
import WineCard from './components/WineCard';
import Dashboard from './components/Dashboard';
import Sommelier from './components/Sommelier';
import StarRating from './components/StarRating';

type SortOption = 'newest' | 'rating' | 'vintage' | 'value';

const App: React.FC = () => {
  const [wines, setWines] = useState<Wine[]>(() => {
    try {
      const saved = localStorage.getItem('vinovault_data');
      if (!saved) return INITIAL_WINES;
      const parsed = JSON.parse(saved);
      // Ensure we have a valid array
      return Array.isArray(parsed) ? parsed : INITIAL_WINES;
    } catch (e) {
      console.error("Failed to load cellar data from storage", e);
      return INITIAL_WINES;
    }
  });

  const [activeTab, setActiveTab] = useState<'vault' | 'dashboard' | 'sommelier'>('vault');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedWine, setSelectedWine] = useState<Wine | null>(null);
  
  const [editQty, setEditQty] = useState<number>(0);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editLocation, setEditLocation] = useState<string>('');
  const [editPersonalNotes, setEditPersonalNotes] = useState<string>('');
  const [editPersonalRating, setEditPersonalRating] = useState<number>(0);
  const [editTastingProfile, setEditTastingProfile] = useState<TastingProfile>({ primary: [], secondary: [], tertiary: [] });

  useEffect(() => {
    localStorage.setItem('vinovault_data', JSON.stringify(wines));
  }, [wines]);

  useEffect(() => {
    if (selectedWine) {
      setEditQty(selectedWine.quantity);
      setEditPrice(selectedWine.price);
      setEditLocation(selectedWine.location || '');
      setEditPersonalNotes(selectedWine.personalNotes || '');
      setEditPersonalRating(selectedWine.personalRating || 0);
      setEditTastingProfile(selectedWine.tastingProfile || { primary: [], secondary: [], tertiary: [] });
    }
  }, [selectedWine]);

  const filteredWines = wines
    .filter(w => {
      const s = searchQuery.toLowerCase();
      const tags = [
        ...(w.tastingProfile?.primary || []), 
        ...(w.tastingProfile?.secondary || []), 
        ...(w.tastingProfile?.tertiary || [])
      ].join(' ').toLowerCase();
      
      return w.name.toLowerCase().includes(s) ||
             w.winery.toLowerCase().includes(s) ||
             (w.varietal && w.varietal.toLowerCase().includes(s)) ||
             tags.includes(s) ||
             (w.location && w.location.toLowerCase().includes(s));
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.addedAt || 0) - (a.addedAt || 0);
      if (sortBy === 'rating') return (b.personalRating || 0) - (a.personalRating || 0);
      if (sortBy === 'vintage') return (b.vintage || 0) - (a.vintage || 0);
      if (sortBy === 'value') return (b.marketPrice || b.price || 0) - (a.marketPrice || a.price || 0);
      return 0;
    });

  const handleQuickRate = (wineId: string, rating: number) => {
    setWines(prev => prev.map(w => w.id === wineId ? { ...w, personalRating: rating } : w));
  };

  const toggleTag = (category: keyof TastingProfile, tag: string) => {
    setEditTastingProfile(prev => {
      const current = prev[category] || [];
      const next = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
      return { ...prev, [category]: next };
    });
  };

  const addWine = (newWineData: Partial<Wine>) => {
    const wine: Wine = {
      id: Math.random().toString(36).substr(2, 9),
      name: newWineData.name || 'Unknown Wine',
      winery: newWineData.winery || 'Unknown Winery',
      vintage: newWineData.vintage || new Date().getFullYear(),
      region: newWineData.region || 'Unknown Region',
      country: newWineData.country || 'Unknown Country',
      type: newWineData.type || WineType.RED,
      varietal: newWineData.varietal || 'Unknown',
      price: newWineData.price || 0,
      marketPrice: newWineData.marketPrice,
      quantity: newWineData.quantity || 1,
      rating: newWineData.rating || 0,
      personalRating: newWineData.personalRating || 0,
      notes: newWineData.notes || '',
      personalNotes: newWineData.personalNotes || '',
      tastingProfile: newWineData.tastingProfile || { primary: [], secondary: [], tertiary: [] },
      imageUrl: newWineData.imageUrl,
      location: newWineData.location,
      addedAt: Date.now()
    };
    setWines(prev => [wine, ...prev]);
    setActiveTab('vault');
  };

  const addBulk = (newWines: Partial<Wine>[]) => {
    const processed = newWines.map(w => ({
      ...w,
      id: Math.random().toString(36).substr(2, 9),
      addedAt: Date.now(),
      name: w.name || 'Unknown',
      winery: w.winery || 'Unknown',
      vintage: w.vintage || 2024,
      type: w.type || WineType.RED,
      quantity: w.quantity || 1,
      price: w.price || 0,
      personalRating: 0,
      tastingProfile: { primary: [], secondary: [], tertiary: [] },
    } as Wine));
    setWines(prev => [...processed, ...prev]);
    setActiveTab('vault');
  };

  const updateWine = () => {
    if (!selectedWine) return;
    setWines(prev => prev.map(w => 
      w.id === selectedWine.id 
        ? { 
            ...w, 
            quantity: editQty, 
            price: editPrice, 
            location: editLocation,
            personalNotes: editPersonalNotes,
            personalRating: editPersonalRating,
            tastingProfile: editTastingProfile
          } 
        : w
    ));
    setSelectedWine(null);
  };

  const deleteWine = (id: string) => {
    if (confirm('Are you sure you want to remove this bottle from your vault?')) {
      setWines(prev => prev.filter(w => w.id !== id));
      setSelectedWine(null);
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-[#0f172a] text-slate-100">
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.638.319a4 4 0 01-1.833.446 4.5 4.5 0 01-1.833-.446l-.638-.319a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547V21a2 2 0 002 2h12a2 2 0 002-2v-5.572zM12 11V3" /></svg>
            </div>
            <h1 className="text-xl font-serif font-bold text-amber-50">VinoVault AI</h1>
          </div>
          <div className="hidden md:flex flex-1 max-w-lg mx-8 relative">
            <input 
              type="text" 
              placeholder="Search names or tasting tags..." 
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-11 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-amber-500/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <svg className="w-4 h-4 text-slate-500 absolute left-4 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <button onClick={() => setActiveTab('sommelier')} className="bg-amber-600 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-xl hover:bg-amber-500 transition-colors">Import</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'vault' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
               <div>
                 <h2 className="text-4xl font-serif text-slate-50 mb-1">The Vault</h2>
                 <p className="text-slate-500 text-sm">Managing {wines.length} distinct bottles</p>
               </div>
               <select 
                 value={sortBy} 
                 onChange={(e) => setSortBy(e.target.value as SortOption)}
                 className="bg-slate-900 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer"
               >
                 <option value="newest">Latest Added</option>
                 <option value="rating">Top Rated</option>
                 <option value="vintage">Oldest Vintage</option>
                 <option value="value">Market Price</option>
               </select>
            </div>
            {filteredWines.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredWines.map(wine => (
                  <WineCard key={wine.id} wine={wine} onClick={setSelectedWine} onRate={handleQuickRate} />
                ))}
              </div>
            ) : (
              <div className="py-32 text-center text-slate-600 font-serif text-xl italic">No matches found in your collection.</div>
            )}
          </div>
        )}
        {activeTab === 'dashboard' && <Dashboard wines={wines} />}
        {activeTab === 'sommelier' && <Sommelier onAddWine={addWine} onBulkAdd={addBulk} />}
      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-2xl border border-slate-700 p-2 rounded-2xl shadow-2xl flex items-center gap-2 z-50">
        <button onClick={() => setActiveTab('vault')} className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'vault' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Vault</button>
        <button onClick={() => setActiveTab('dashboard')} className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'dashboard' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Insights</button>
        <button onClick={() => setActiveTab('sommelier')} className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'sommelier' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Import</button>
      </nav>

      {selectedWine && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md overflow-y-auto custom-scrollbar">
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] w-full max-w-5xl my-8 overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="flex flex-col md:flex-row h-full">
              <div className="w-full md:w-2/5 shrink-0 relative bg-slate-950">
                <img src={selectedWine.imageUrl} className="w-full h-full object-cover opacity-80 min-h-[400px]" alt={selectedWine.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                <button onClick={() => setSelectedWine(null)} className="absolute top-6 left-6 bg-slate-900/50 backdrop-blur p-3 rounded-full text-white hover:bg-slate-800 transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
              <div className="p-10 flex-1 flex flex-col gap-8 bg-slate-900 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-start">
                  <div>
                    <h2 className="text-4xl font-serif text-amber-50 font-bold mb-2">{selectedWine.name}</h2>
                    <p className="text-xl text-amber-500 font-light">{selectedWine.winery} • {selectedWine.vintage}</p>
                  </div>
                  <div className="bg-slate-950/50 p-4 rounded-3xl border border-slate-800 text-center">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Vault Rating</p>
                    <StarRating rating={editPersonalRating} onChange={setEditPersonalRating} size="lg" />
                  </div>
                </header>
                <section className="space-y-6">
                  {TASTING_CHARACTERISTICS[selectedWine.type] && (
                    <div className="space-y-6">
                      <h4 className="text-xs text-amber-600 font-bold uppercase tracking-widest">Tasting Journal Selectors</h4>
                      {(['primary', 'secondary', 'tertiary'] as const).map(cat => (
                        <div key={cat} className="space-y-2">
                          <label className="text-[9px] text-slate-500 uppercase font-bold">{cat} Layers</label>
                          <div className="flex flex-wrap gap-2">
                            {TASTING_CHARACTERISTICS[selectedWine.type][cat].map(tag => (
                              <button 
                                key={tag} 
                                onClick={() => toggleTag(cat, tag)} 
                                className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${editTastingProfile[cat]?.includes(tag) ? 'bg-amber-600 border-amber-500 text-white' : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-500 uppercase font-bold">Journal Notes</label>
                      <textarea className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-300 min-h-[150px] outline-none focus:border-amber-500 transition-colors" placeholder="Journal entry..." value={editPersonalNotes} onChange={(e) => setEditPersonalNotes(e.target.value)} />
                    </div>
                    <div className="bg-slate-950/50 p-6 rounded-3xl border border-slate-800 space-y-4">
                      <div className="flex justify-between items-center"><span className="text-slate-400 text-xs">Quantity</span><div className="flex items-center gap-3"><button onClick={() => setEditQty(Math.max(0, editQty - 1))} className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700">-</button><span className="text-amber-50 font-mono text-lg">{editQty}</span><button onClick={() => setEditQty(editQty + 1)} className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700">+</button></div></div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Cellar Location</label>
                        <input type="text" placeholder="Shelf / Bin Location" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm text-amber-50 outline-none focus:border-amber-500 transition-colors" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                      </div>
                    </div>
                  </div>
                </section>
                <footer className="pt-8 border-t border-slate-800 flex gap-4">
                  <button onClick={updateWine} className="flex-1 bg-amber-600 py-4 rounded-2xl font-bold text-white shadow-xl hover:bg-amber-500 transition-all">Save Profile</button>
                  <button onClick={() => deleteWine(selectedWine.id)} className="px-10 py-4 border border-red-900/50 text-red-500 rounded-2xl font-bold hover:bg-red-500/10 transition-all">Remove</button>
                </footer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
