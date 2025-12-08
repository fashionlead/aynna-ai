import React, { useRef, useState } from 'react';
import { Camera, Plus, Trash2, Shirt, Sparkles, Download, Layers, Database, User, CheckCircle2 } from 'lucide-react';
import { ClothingType, GeneratedImage, Mood, WardrobeItem, UserPhoto } from '../types';
import { Button } from './ui/Button';
import { editImageWithGemini } from '../services/geminiService';
import { processImage } from '../services/imageUtils';

interface WardrobeProps {
  userPhoto: string | null;
  setUserPhoto: (photo: string | null) => void;
  wardrobe: WardrobeItem[];
  userPhotos: UserPhoto[]; // Profile photos from account
  onAddItem: (item: WardrobeItem) => void;
  onRemoveItem: (id: string) => void;
  onGenerationComplete: (image: GeneratedImage) => void;
}

const MOODS: Mood[] = ['Romantic', 'Spiritual', 'Casual', 'Formal'];

export const Wardrobe: React.FC<WardrobeProps> = ({ 
  userPhoto, 
  setUserPhoto, 
  wardrobe, 
  userPhotos,
  onAddItem,
  onRemoveItem,
  onGenerationComplete 
}) => {
  const [selectedType, setSelectedType] = useState<ClothingType>('upper');
  const [selectedMood, setSelectedMood] = useState<Mood>('Casual');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const userPhotoInputRef = useRef<HTMLInputElement>(null);

  const handleAddItem = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const processedImage = await processImage(file);
        const newItem: WardrobeItem = {
          id: Date.now().toString(),
          image: processedImage,
          type: selectedType,
          timestamp: Date.now(),
        };
        onAddItem(newItem);
      } catch (err) {
        console.error("Error processing wardrobe item:", err);
        setError("Failed to process image. Please try another file.");
      }
    }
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

  const handleDownloadItem = (item: WardrobeItem) => {
    const link = document.createElement('a');
    link.href = item.image;
    link.download = `aynna-${item.type}-${item.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRecommendation = async () => {
    if (!userPhoto) {
      setError("Please select or upload your photo first!");
      return;
    }
    if (wardrobe.length === 0) {
      setError("Your wardrobe is empty. Add some clothes first!");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResultImage(null);

    try {
      // Logic: Pick some items from wardrobe. 
      const upperItems = wardrobe.filter(i => i.type === 'upper');
      const lowerItems = wardrobe.filter(i => i.type === 'lower');
      
      const referenceImages: string[] = [];
      let promptDirectives: string[] = [];
      
      // Select 1 upper item if available
      if (upperItems.length > 0) {
          const randomUpper = upperItems[Math.floor(Math.random() * upperItems.length)];
          referenceImages.push(randomUpper.image);
          promptDirectives.push("Replace the person's upper garment (top/shirt) with the 1st reference image provided.");
      }
      
      // Select 1 lower item if available
      if (lowerItems.length > 0) {
          const randomLower = lowerItems[Math.floor(Math.random() * lowerItems.length)];
          referenceImages.push(randomLower.image);
          // If we added an upper, this is 2nd, otherwise 1st. 
          const index = upperItems.length > 0 ? "2nd" : "1st";
          promptDirectives.push(`Replace the person's lower garment (pants/skirt) with the ${index} reference image provided.`);
      }

      // Fallback if strict upper/lower filtering found nothing but wardrobe has items
      if (referenceImages.length === 0 && wardrobe.length > 0) {
           referenceImages.push(wardrobe[0].image);
           promptDirectives.push("Use the reference image to dress the person.");
      }
      
      const mimeType = userPhoto.substring(userPhoto.indexOf(':') + 1, userPhoto.indexOf(';'));
      
      // Construct a very strict prompt
      const prompt = `Act as a virtual stylist. ${promptDirectives.join(" ")}
      
      CRITICAL INSTRUCTIONS:
      1. You must ONLY use the clothing items visible in the reference images. Do NOT generate or hallucinate new clothes.
      2. Strictly preserve the color, texture, print, and design of the reference clothing items.
      3. Fit these specific items onto the person in the main image naturally.
      4. Style the overall presentation to match a '${selectedMood}' mood (e.g. how the clothes are worn, stance), but do not alter the clothes themselves.
      5. If a reference image is a top, put it on the torso. If it is a bottom, put it on the legs.`;

      const generatedBase64 = await editImageWithGemini(
        userPhoto,
        mimeType,
        prompt,
        referenceImages
      );

      setResultImage(generatedBase64);
      
      // Save to history
      onGenerationComplete({
        id: Date.now().toString(),
        originalImage: userPhoto,
        generatedImage: generatedBase64,
        prompt: `Wardrobe Recommendation: ${selectedMood}`,
        timestamp: Date.now()
      });

    } catch (err) {
      console.error(err);
      setError("Failed to generate recommendation. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-in fade-in duration-500">
       <div className="grid lg:grid-cols-12 gap-8 items-start">
         
         {/* LEFT: WARDROBE INVENTORY */}
         <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Layers className="text-indigo-400" size={20} />
                  My Closet
                </h3>
                <div className="text-[10px] bg-slate-900 text-slate-400 px-2 py-1 rounded border border-slate-700 flex items-center gap-1">
                   <Database size={10} /> Saved to Account
                </div>
              </div>

              {/* Add Item Form */}
              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                   <div className="flex bg-slate-900 rounded-lg p-1 mb-2">
                     <button 
                       onClick={() => setSelectedType('upper')}
                       className={`flex-1 text-xs py-2 rounded-md transition-all ${selectedType === 'upper' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                     >
                       Upper Wear
                     </button>
                     <button 
                       onClick={() => setSelectedType('lower')}
                       className={`flex-1 text-xs py-2 rounded-md transition-all ${selectedType === 'lower' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                     >
                       Lower Wear
                     </button>
                   </div>
                   <input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleAddItem}
                   />
                   <Button 
                     size="sm" 
                     className="w-full" 
                     variant="outline"
                     onClick={() => fileInputRef.current?.click()}
                   >
                     <Plus size={16} className="mr-2" /> Add Cloth
                   </Button>
                </div>
              </div>

              {/* Inventory Grid */}
              <div className="space-y-4">
                <div>
                   <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Upper Body</h4>
                   <div className="grid grid-cols-3 gap-2">
                      {wardrobe.filter(i => i.type === 'upper').length === 0 && (
                        <div className="col-span-3 text-center py-4 border border-dashed border-slate-700 rounded-lg text-slate-500 text-xs">No items yet</div>
                      )}
                      {wardrobe.filter(i => i.type === 'upper').map(item => (
                        <div key={item.id} className="relative group aspect-square rounded-lg bg-slate-900 overflow-hidden border border-slate-700">
                          <img src={item.image} alt="Cloth" className="w-full h-full object-cover" />
                          <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={() => handleDownloadItem(item)}
                                className="p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-500"
                                title="Download"
                             >
                               <Download size={10} />
                             </button>
                             <button 
                                onClick={() => onRemoveItem(item.id)}
                                className="p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-500"
                                title="Delete"
                             >
                               <Trash2 size={10} />
                             </button>
                          </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div>
                   <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Lower Body</h4>
                   <div className="grid grid-cols-3 gap-2">
                      {wardrobe.filter(i => i.type === 'lower').length === 0 && (
                        <div className="col-span-3 text-center py-4 border border-dashed border-slate-700 rounded-lg text-slate-500 text-xs">No items yet</div>
                      )}
                      {wardrobe.filter(i => i.type === 'lower').map(item => (
                        <div key={item.id} className="relative group aspect-square rounded-lg bg-slate-900 overflow-hidden border border-slate-700">
                          <img src={item.image} alt="Cloth" className="w-full h-full object-cover" />
                          <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={() => handleDownloadItem(item)}
                                className="p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-500"
                                title="Download"
                             >
                               <Download size={10} />
                             </button>
                             <button 
                                onClick={() => onRemoveItem(item.id)}
                                className="p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-500"
                                title="Delete"
                             >
                               <Trash2 size={10} />
                             </button>
                          </div>
                        </div>
                      ))}
                   </div>
                </div>
              </div>
            </div>
         </div>

         {/* RIGHT: STYLIST */}
         <div className="lg:col-span-7 space-y-6">
            
            {/* User Photo Section */}
            {!userPhoto ? (
               <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-2xl p-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-400">
                      <Camera size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-white">Who are we styling?</h3>
                    <p className="text-slate-400 text-sm">Select a photo from your account or upload a new one.</p>
                  </div>

                  {/* Account Photos Grid */}
                  {userPhotos.length > 0 && (
                    <div className="mb-6">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">From My Account</p>
                      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                         {userPhotos.map(photo => (
                           <button 
                              key={photo.id}
                              onClick={() => setUserPhoto(photo.image)}
                              className="relative flex-shrink-0 w-20 h-28 rounded-lg overflow-hidden border-2 border-slate-700 hover:border-indigo-500 transition-all group"
                           >
                             <img src={photo.image} alt="Profile" className="w-full h-full object-cover" />
                             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                           </button>
                         ))}
                      </div>
                    </div>
                  )}

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-700"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-[#0f172a] px-2 text-slate-500">Or upload new</span>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center">
                    <input type="file" className="hidden" ref={userPhotoInputRef} onChange={handleUserPhotoUpload} accept="image/*" />
                    <Button variant="secondary" onClick={() => userPhotoInputRef.current?.click()}>
                       <Plus size={16} className="mr-2" /> Upload Photo
                    </Button>
                  </div>
               </div>
            ) : (
               <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                     {/* Preview of User */}
                     <div className="w-24 h-32 rounded-lg bg-slate-900 overflow-hidden shrink-0 border border-slate-600 relative group">
                        <img src={userPhoto} alt="User" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-col gap-2">
                            <Button size="sm" variant="ghost" onClick={() => setUserPhoto(null)} className="text-xs h-auto py-1">Change</Button>
                        </div>
                     </div>

                     {/* Controls */}
                     <div className="flex-1 space-y-4">
                        <div>
                           <label className="block text-sm font-medium text-slate-300 mb-2">Select Occasion Mood</label>
                           <div className="grid grid-cols-2 gap-2">
                              {MOODS.map(mood => (
                                <button
                                  key={mood}
                                  onClick={() => setSelectedMood(mood)}
                                  className={`px-3 py-2 rounded-lg text-sm border transition-all flex items-center justify-between ${selectedMood === mood ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                >
                                  {mood}
                                  {selectedMood === mood && <CheckCircle2 size={14} />}
                                </button>
                              ))}
                           </div>
                        </div>
                        
                        <Button 
                          onClick={handleRecommendation} 
                          isLoading={isGenerating}
                          className="w-full"
                          size="lg"
                        >
                           <Sparkles className="w-4 h-4 mr-2" />
                           Get Wardrobe Recommendation
                        </Button>
                        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
                     </div>
                  </div>
               </div>
            )}

            {/* Result Area */}
            <div className={`
              relative w-full aspect-[3/4] md:aspect-[4/3] rounded-2xl border border-slate-700 bg-slate-900 overflow-hidden flex items-center justify-center
              ${isGenerating ? 'animate-pulse' : ''}
           `}>
             {resultImage ? (
               <img src={resultImage} alt="Generated Outfit" className="w-full h-full object-contain animate-in fade-in duration-700" />
             ) : (
               <div className="text-center p-12 opacity-30">
                  <div className="flex flex-col items-center gap-4">
                     <Shirt size={48} className="text-slate-600" />
                     <p className="text-slate-400">AI Recommended outfit will appear here</p>
                  </div>
               </div>
             )}
             
             {/* Result Actions */}
             {resultImage && (
               <div className="absolute bottom-6 flex gap-3">
                 <Button variant="secondary" onClick={() => {
                   const link = document.createElement('a');
                   link.href = resultImage;
                   link.download = `aynna-wardrobe-${selectedMood}.png`;
                   link.click();
                 }}>
                   <Download className="w-4 h-4 mr-2" /> Save
                 </Button>
               </div>
             )}
           </div>

         </div>
       </div>
    </div>
  );
};
