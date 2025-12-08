import React from 'react';
import { GeneratedImage } from '../types';
import { Download, Share2 } from 'lucide-react';

interface GalleryProps {
  items: GeneratedImage[];
  onSelect: (item: GeneratedImage) => void;
}

export const Gallery: React.FC<GalleryProps> = ({ items, onSelect }) => {
  if (items.length === 0) return null;

  return (
    <div className="mt-12 w-full max-w-5xl mx-auto px-4">
      <h3 className="text-xl font-semibold text-slate-200 mb-6 flex items-center">
        <span className="w-2 h-8 bg-indigo-500 rounded-full mr-3"></span>
        Your Wardrobe History
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div 
            key={item.id} 
            className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-800 border border-slate-700 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
            onClick={() => onSelect(item)}
          >
            <img 
              src={item.generatedImage} 
              alt={item.prompt} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <p className="text-xs text-slate-300 line-clamp-2 mb-2 font-medium">{item.prompt}</p>
              <div className="flex gap-2">
                 <button 
                  className="p-1.5 bg-white/10 hover:bg-indigo-600 rounded-full text-white backdrop-blur-sm transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    const link = document.createElement('a');
                    link.href = item.generatedImage;
                    link.download = `aynna-${item.id}.png`;
                    link.click();
                  }}
                >
                  <Download size={14} />
                </button>
                <button 
                   className="p-1.5 bg-white/10 hover:bg-pink-600 rounded-full text-white backdrop-blur-sm transition-colors"
                   onClick={(e) => {
                     e.stopPropagation();
                     // Simple share mock
                     if (navigator.share) {
                        navigator.share({
                          title: 'Aynna Look',
                          text: `Check out this look I created: ${item.prompt}`,
                          url: window.location.href,
                        }).catch(console.error);
                     } else {
                       alert('Sharing not supported on this browser context');
                     }
                   }}
                >
                  <Share2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};