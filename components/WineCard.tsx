
import React, { useState } from 'react';
import { Wine, WineType } from '../types';
import StarRating from './StarRating';

interface WineCardProps {
  wine: Wine;
  onClick: (wine: Wine) => void;
  onRate?: (wineId: string, rating: number) => void;
}

const WineCard: React.FC<WineCardProps> = ({ wine, onClick, onRate }) => {
  const [showNotes, setShowNotes] = useState(false);

  const getTypeColor = (type: WineType) => {
    switch (type) {
      case WineType.RED: return 'bg-red-900 text-red-100';
      case WineType.WHITE: return 'bg-yellow-100 text-yellow-800';
      case WineType.ROSE: return 'bg-pink-200 text-pink-800';
      case WineType.SPARKLING: return 'bg-blue-100 text-blue-800';
      case WineType.DESSERT: return 'bg-orange-200 text-orange-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  const hasMarketIntel = wine.marketPrice && wine.marketPrice > 0;
  const placeholderUrl = `https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=400&h=600&auto=format&fit=crop`;

  const allTags = [
    ...wine.tastingProfile.primary,
    ...wine.tastingProfile.secondary,
    ...wine.tastingProfile.tertiary
  ];

  return (
    <div 
      onClick={() => onClick(wine)}
      className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all cursor-pointer group flex flex-col h-full relative"
    >
      <div className="h-56 overflow-hidden relative shrink-0 bg-slate-900">
        <img 
          src={wine.imageUrl || placeholderUrl} 
          alt={wine.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
          onError={(e) => { (e.target as HTMLImageElement).src = placeholderUrl; }}
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getTypeColor(wine.type)}`}>
            {wine.type}
          </span>
          {hasMarketIntel && (
            <span className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg">
              Market Live
            </span>
          )}
        </div>
        <div 
          className="absolute top-2 right-2" 
          onClick={(e) => e.stopPropagation()}
        >
           <span className="bg-slate-900/80 p-1.5 rounded-full backdrop-blur-sm border border-slate-700 shadow-xl">
            <StarRating 
              rating={wine.personalRating} 
              size="sm" 
              onChange={(r) => onRate && onRate(wine.id, r)}
            />
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-1 gap-2">
          <h3 className="text-base font-serif font-bold text-amber-50 line-clamp-1">{wine.name}</h3>
          <span className="text-slate-500 font-mono text-xs shrink-0">{wine.vintage}</span>
        </div>
        <p className="text-[11px] text-slate-400 mb-4 line-clamp-1">{wine.winery}</p>
        
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {allTags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[8px] px-1.5 py-0.5 bg-slate-900/80 text-slate-400 rounded border border-slate-700 uppercase tracking-tighter">
                {tag}
              </span>
            ))}
            {allTags.length > 3 && <span className="text-[8px] text-slate-500">+{allTags.length - 3}</span>}
          </div>
        )}

        <div className="mt-auto">
          <div className="grid grid-cols-2 gap-2 border-t border-slate-700 pt-3 pb-3">
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter font-bold">Cost</span>
              <span className="text-sm font-semibold text-slate-200">${wine.price}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter font-bold">Qty</span>
              <span className="text-sm font-semibold text-amber-200">{wine.quantity}</span>
            </div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); setShowNotes(!showNotes); }}
            className="w-full flex items-center justify-between py-2 text-[10px] text-amber-500/80 uppercase font-bold tracking-[0.1em] border-t border-slate-700/50 hover:text-amber-50"
          >
            <span>Sommelier Notes</span>
            <svg className={`w-3 h-3 transition-transform ${showNotes ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
          </button>
          <div className={`overflow-hidden transition-all duration-300 ${showNotes ? 'max-h-32 mt-2' : 'max-h-0'}`}>
            <p className="text-[10px] text-slate-400 italic leading-relaxed line-clamp-3">"{wine.notes}"</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WineCard;
