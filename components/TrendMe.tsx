
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, RefreshCw, Sparkles, ExternalLink, ArrowRight, Download, Camera, Plus, Zap, User, Shirt } from 'lucide-react';
import { GeneratedImage, TrendItem, UserPhoto, Gender } from '../types';
import { Button } from './ui/Button';
import { editImageWithGemini } from '../services/geminiService';
import { processImage } from '../services/imageUtils';

// Mock Data Source - Myntra Style with Gender
const ALL_MOCK_TRENDS: TrendItem[] = [
  // WOMEN
  {
    id: 'w1',
    title: 'Floral Print Fit & Flare Dress',
    brand: 'DressBerry',
    price: '₹1,299',
    image: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&w=800&q=80',
    type: 'dress',
    url: 'https://www.myntra.com/dresses/dressberry/floral-print-fit-flare-dress',
    gender: 'Female'
  },
  {
    id: 'w2',
    title: 'Solid Maroon Accordion Pleats',
    brand: 'SASSAFRAS',
    price: '₹989',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    type: 'dress',
    url: 'https://www.myntra.com/dresses/sassafras/solid-maroon-dress',
    gender: 'Female'
  },
  {
    id: 'w3',
    title: 'Navy Blue Embellished Saree',
    brand: 'Mitera',
    price: '₹2,450',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    type: 'saree',
    url: 'https://www.myntra.com/sarees/mitera/navy-blue-embellished-saree',
    gender: 'Female'
  },
  {
    id: 'w4',
    title: 'Olive Green Jumpsuit',
    brand: 'H&M',
    price: '₹2,299',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
    type: 'jumpsuit',
    url: 'https://www.myntra.com/jumpsuits/hm/olive-green-jumpsuit',
    gender: 'Female'
  },
  {
    id: 'w5',
    title: 'Beige Trench Coat',
    brand: 'Mango',
    price: '₹5,990',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    type: 'coat',
    url: 'https://www.myntra.com/coats/mango/beige-trench',
    gender: 'Female'
  },
  {
    id: 'w6',
    title: 'White Summer Maxi',
    brand: 'Forever 21',
    price: '₹1,500',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
    type: 'dress',
    url: 'https://www.myntra.com/dresses/forever21/white-maxi',
    gender: 'Female'
  },

  // MEN
  {
    id: 'm1',
    title: 'Black & White Checked Suit',
    brand: 'MANGO MAN',
    price: '₹4,590',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
    type: 'suit',
    url: 'https://www.myntra.com/suits/mango/checked-suit',
    gender: 'Male'
  },
  {
    id: 'm2',
    title: 'Casual Denim Jacket',
    brand: 'Roadster',
    price: '₹1,499',
    image: 'https://images.unsplash.com/photo-1529139574466-a302d2052574?auto=format&fit=crop&w=800&q=80',
    type: 'jacket',
    url: 'https://www.myntra.com/jackets/roadster/denim-jacket',
    gender: 'Male'
  },
  {
    id: 'm3',
    title: 'Olive Green Bomber Jacket',
    brand: 'HRX',
    price: '₹2,199',
    image: 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=800&q=80',
    type: 'jacket',
    url: 'https://www.myntra.com/jackets/hrx/olive-bomber',
    gender: 'Male'
  },
  {
    id: 'm4',
    title: 'Navy Blue Formal Blazer',
    brand: 'Van Heusen',
    price: '₹3,499',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    type: 'blazer',
    url: 'https://www.myntra.com/blazers/van-heusen/navy-blazer',
    gender: 'Male'
  },
  {
    id: 'm5',
    title: 'Casual White Linen Shirt',
    brand: 'U.S. Polo Assn.',
    price: '₹1,899',
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80',
    type: 'shirt',
    url: 'https://www.myntra.com/shirts/uspa/white-linen',
    gender: 'Male'
  },
  {
    id: 'm6',
    title: 'Streetwear Graphic Hoodie',
    brand: 'H&M',
    price: '₹1,999',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    type: 'hoodie',
    url: 'https://www.myntra.com/hoodies/hm/graphic-hoodie',
    gender: 'Male'
  }
];

interface TrendMeProps {
  userPhoto: string | null;
  setUserPhoto: (photo: string | null) => void;
  userPhotos: UserPhoto[];
  userGender: Gender;
  onGenerationComplete: (image: GeneratedImage) => void;
}

export const TrendMe: React.FC<TrendMeProps> = ({ 
  userPhoto, 
  setUserPhoto, 
  userPhotos, 
  userGender,
  onGenerationComplete 
}) => {
  const [displayedTrends, setDisplayedTrends] = useState<TrendItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [selectedTrend, setSelectedTrend] = useState<TrendItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // For animating refresh
  
  const userPhotoInputRef = useRef<HTMLInputElement>(null);

  // Filter and shuffle trends based on gender and refresh
  useEffect(() => {
    // 1. Filter by gender (if 'Other', show all)
    const genderFiltered = ALL_MOCK_TRENDS.filter(item => 
      userGender === 'Other' ? true : item.gender === userGender
    );

    // 2. Randomly select 4 items to display
    const shuffled = [...genderFiltered].sort(() => 0.5 - Math.random());
    setDisplayedTrends(shuffled.slice(0, 4));
  }, [userGender, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    setError(null);
  };

  const handleUserPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const processedImage = await processImage(file);
        setUserPhoto(processedImage);
      } catch (err) {
        console.error("Error processing user photo:", err);
        setError("Failed to process image. Please try another file.");
      }
    }
  };

  const handleTryOn = async (item: TrendItem) => {
    if (!userPhoto) return;

    setSelectedTrend(item);
    setIsGenerating(true);
    setResultImage(null);
    setError(null);

    // Scroll to top to see result on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      // 1. Fetch the trend image as a blob/base64
      let referenceBase64 = '';
      try {
        const response = await fetch(item.image);
        if (!response.ok) throw new Error("Network response was not ok");
        const blob = await response.blob();
        referenceBase64 = await processImage(blob);
      } catch (fetchErr) {
        console.error("Failed to fetch trend image:", fetchErr);
        throw new Error("Browser blocked this image (CORS). Please visit the link, download the image, and upload it manually in Instant Try-On.");
      }

      // 2. Prepare Prompt
      const prompt = `Act as a virtual stylist. Replace the person's outfit with the clothing item shown in the reference image.
      
      Instructions:
      - The reference image is a ${item.title} by ${item.brand}.
      - Strictly maintain the person's identity, pose, and background from the user photo.
      - Accurately map the reference clothing onto the person.
      - Ensure high photorealism and correct lighting.`;

      const mimeType = userPhoto.substring(userPhoto.indexOf(':') + 1, userPhoto.indexOf(';'));

      // 3. Call Gemini
      const generatedBase64 = await editImageWithGemini(
        userPhoto,
        mimeType,
        prompt,
        [referenceBase64]
      );

      setResultImage(generatedBase64);

      onGenerationComplete({
        id: Date.now().toString(),
        originalImage: userPhoto,
        generatedImage: generatedBase64,
        prompt: `TrendMe Try-On: ${item.title}`,
        timestamp: Date.now()
      });

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate try-on. The AI might be busy.");
    } finally {
      setIsGenerating(false);
    }
  };

  // If no user photo is present, show empty state / upload prompt ONLY
  if (!userPhoto) {
    return (
      <div className="w-full max-w-4xl mx-auto py-10 animate-in fade-in duration-500">
         <div className="text-center mb-10">
            <div className="w-20 h-20 bg-pink-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
               <ShoppingBag size={40} className="text-pink-500" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">Trending Styles</h2>
            <p className="text-slate-400 max-w-md mx-auto">
               Upload your photo to unlock the personalized fashion feed and try on the latest styles from Myntra.
            </p>
         </div>

         <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-12 text-center max-w-xl mx-auto backdrop-blur-sm">
             <div className="flex flex-col items-center gap-6">
                 <input type="file" className="hidden" ref={userPhotoInputRef} onChange={handleUserPhotoUpload} accept="image/*" />
                 
                 <Button size="lg" className="w-full sm:w-auto" onClick={() => userPhotoInputRef.current?.click()}>
                    <Plus size={20} className="mr-2" /> Upload Your Photo
                 </Button>

                 {userPhotos.length > 0 && (
                    <div className="w-full">
                       <div className="relative flex py-4 items-center">
                          <div className="flex-grow border-t border-slate-700"></div>
                          <span className="flex-shrink-0 mx-4 text-xs font-semibold text-slate-500 uppercase">Or choose from profile</span>
                          <div className="flex-grow border-t border-slate-700"></div>
                       </div>
                       <div className="flex gap-4 justify-center">
                          {userPhotos.map(p => (
                             <button 
                               key={p.id} 
                               onClick={() => setUserPhoto(p.image)} 
                               className="w-16 h-20 rounded-lg overflow-hidden border-2 border-slate-700 hover:border-pink-500 transition-all hover:scale-105"
                             >
                                <img src={p.image} className="w-full h-full object-cover" alt="User" />
                             </button>
                          ))}
                       </div>
                    </div>
                 )}
             </div>
         </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-500">
      
      <div className="flex flex-col-reverse lg:flex-row gap-8 items-start">
        
        {/* LEFT COLUMN: TREND FEED */}
        <div className="lg:w-7/12 w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="text-pink-500" size={24} />
              Myntra Fashion Feed ({userGender})
            </h2>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="text-xs">
              <RefreshCw size={14} className="mr-2" /> Refresh Feed
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
            {displayedTrends.map((item) => (
              <div 
                key={item.id} 
                className={`
                  relative bg-slate-800 border rounded-xl overflow-hidden transition-all group animate-in fade-in duration-700
                  ${selectedTrend?.id === item.id ? 'border-pink-500 ring-1 ring-pink-500' : 'border-slate-700 hover:border-slate-600'}
                `}
              >
                {/* Image Container - Click to Try On */}
                <div 
                  className="relative aspect-[3/4] overflow-hidden bg-slate-900 cursor-pointer"
                  onClick={() => handleTryOn(item)}
                >
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  />
                  
                  {/* External Link Button - Top Right */}
                  <a 
                    href={item.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-2 right-2 p-2 bg-white/90 text-slate-900 rounded-full shadow-lg hover:bg-white transition-colors z-10"
                    title="View on Myntra"
                  >
                    <ExternalLink size={14} />
                  </a>

                  {/* Metadata Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/90 via-slate-900/60 to-transparent p-4 pt-12">
                     <p className="text-xs font-bold text-pink-400 uppercase tracking-wider mb-1">{item.brand}</p>
                     <h3 className="font-medium text-white text-sm line-clamp-1 mb-1">{item.title}</h3>
                     <p className="text-sm font-semibold text-slate-200">{item.price}</p>
                  </div>
                  
                  {/* Selection Indicator */}
                  {selectedTrend?.id === item.id && (
                    <div className="absolute inset-0 bg-pink-500/20 border-4 border-pink-500 flex items-center justify-center">
                       <div className="bg-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
                         Selected
                       </div>
                    </div>
                  )}
                  
                  {/* Hover prompt */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                     <span className="bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-medium border border-white/20">
                       Click to Try On
                     </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: TRY-ON PREVIEW */}
        <div className="lg:w-5/12 w-full sticky top-24">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 md:p-6 backdrop-blur-sm shadow-xl">
             <div className="flex items-center justify-between mb-4 md:mb-6">
                <div>
                  <h3 className="text-lg font-medium text-white">Your Look</h3>
                  <p className="text-slate-400 text-xs">AI Generated Preview</p>
                </div>
                
                {/* Active User Indicator */}
                <div className="flex items-center gap-3 bg-slate-900/80 rounded-full pl-1 pr-3 py-1 border border-slate-700">
                   <img src={userPhoto} alt="User" className="w-8 h-8 rounded-full object-cover border border-slate-600" />
                   <button onClick={() => setUserPhoto(null)} className="text-[10px] text-pink-400 font-medium hover:underline hover:text-pink-300">
                     CHANGE
                   </button>
                </div>
             </div>

             {/* Main Preview Area */}
             <div className={`
                relative w-full aspect-[3/4] max-h-[60vh] lg:max-h-none rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center
                ${isGenerating ? 'ring-2 ring-pink-500/50 shadow-lg shadow-pink-500/10' : ''}
             `}>
                {resultImage ? (
                   <img src={resultImage} alt="Try On Result" className="w-full h-full object-contain animate-in fade-in duration-500" />
                ) : (
                   <div className="text-center p-8 opacity-40">
                      {isGenerating ? (
                         <div className="flex flex-col items-center gap-4">
                            <div className="relative">
                               <div className="w-16 h-16 border-4 border-slate-700 rounded-full"></div>
                               <div className="absolute inset-0 w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                            <div className="space-y-1">
                               <p className="text-sm text-pink-400 font-medium">Styling you in {selectedTrend?.brand}...</p>
                               <p className="text-xs text-slate-500">Adapting fit and lighting</p>
                            </div>
                         </div>
                      ) : (
                         <div className="flex flex-col items-center gap-4">
                            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center text-slate-600">
                               <Shirt size={32} />
                            </div>
                            <p className="text-sm text-slate-400 max-w-[200px]">
                               Tap on any outfit from the feed to see how it looks on you instantly.
                            </p>
                         </div>
                      )}
                   </div>
                )}

                {/* Result Actions */}
                {resultImage && (
                   <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 w-full justify-center px-4">
                      <Button size="sm" variant="secondary" className="w-full max-w-[200px]" onClick={() => {
                         const link = document.createElement('a');
                         link.href = resultImage;
                         link.download = `aynna-trend-${selectedTrend?.id}.png`;
                         link.click();
                      }}>
                         <Download size={14} className="mr-2" /> Save Image
                      </Button>
                   </div>
                )}
             </div>

             {error && (
               <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-300 text-center">
                 {error}
               </div>
             )}
             
             {/* Selected Item Info Box (visible when trying on) */}
             {selectedTrend && (
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                    <div className="flex items-center gap-3">
                       <img src={selectedTrend.image} className="w-10 h-10 rounded object-cover border border-slate-600" alt="Ref" />
                       <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-400 truncate">Currently trying</p>
                          <p className="text-sm text-white font-medium truncate">{selectedTrend.title}</p>
                       </div>
                       <a 
                          href={selectedTrend.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2 text-pink-400 hover:text-pink-300 hover:bg-pink-500/10 rounded-lg transition-colors"
                       >
                          <ExternalLink size={16} />
                       </a>
                    </div>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
