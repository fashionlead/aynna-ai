import React, { useState, useRef } from 'react';
import { Upload, Camera, Wand2, X, ArrowRight, Sparkles, Download, RefreshCw, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { AppState, GeneratedImage, QuickPrompt } from '../types';
import { editImageWithGemini } from '../services/geminiService';
import { Button } from './ui/Button';
import { processImage } from '../services/imageUtils';

interface EditorProps {
  userPhoto: string | null;
  setUserPhoto: (photo: string | null) => void;
  onGenerationComplete: (image: GeneratedImage) => void;
}

const QUICK_PROMPTS: QuickPrompt[] = [
  { label: "Formal Suit", prompt: "Change the outfit to a navy blue formal business suit", icon: <span className="text-xl">👔</span> },
  { label: "Summer Dress", prompt: "Change the outfit to a floral summer dress", icon: <span className="text-xl">👗</span> },
  { label: "Match Reference", prompt: "Change the person's outfit to match the reference image exactly", icon: <span className="text-xl">✨</span> },
  { label: "Leather Jacket", prompt: "Add a black leather motorcycle jacket", icon: <span className="text-xl">🧥</span> },
  { label: "Cyberpunk", prompt: "Change the clothing to futuristic cyberpunk armor with neon accents", icon: <span className="text-xl">🤖</span> },
  { label: "Vintage 90s", prompt: "Change the outfit to a vintage 90s grunge style", icon: <span className="text-xl">📼</span> },
];

export const Editor: React.FC<EditorProps> = ({ userPhoto, setUserPhoto, onGenerationComplete }) => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  
  // Outfit Reference State
  const [outfitImage, setOutfitImage] = useState<string | null>(null);
  const [outfitUrl, setOutfitUrl] = useState('');
  const [isOutfitUrlLoading, setIsOutfitUrlLoading] = useState(false);
  const [outfitInputMode, setOutfitInputMode] = useState<'upload' | 'url'>('upload');

  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outfitInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>, isOutfit: boolean = false) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please upload an image file.");
        return;
      }
      
      try {
        const processedImage = await processImage(file);
        
        if (isOutfit) {
          setOutfitImage(processedImage);
          // Auto-suggest prompt if not set
          if (!prompt) setPrompt("Transform the person's outfit to look like the reference image.");
        } else {
          setUserPhoto(processedImage);
          setState(AppState.PREVIEW);
          setResultImage(null);
          setError(null);
        }
      } catch (err) {
        console.error("Error processing image:", err);
        setError("Failed to process the image. Please try another file.");
      }
    }
  };

  const handleUrlSubmit = async () => {
    if (!outfitUrl) return;
    setIsOutfitUrlLoading(true);
    setError(null);

    try {
      const response = await fetch(outfitUrl);
      if (!response.ok) throw new Error("Failed to fetch image");
      
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) throw new Error("URL is not an image");

      const processedImage = await processImage(blob);
      setOutfitImage(processedImage);
      setIsOutfitUrlLoading(false);
      setOutfitUrl('');
      if (!prompt) setPrompt("Transform the person's outfit to look like the reference image.");

    } catch (err) {
      console.error(err);
      setError("Could not load image from URL. It may be blocked by security policies. Please try downloading and uploading it instead.");
      setIsOutfitUrlLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!userPhoto || !prompt.trim()) return;

    setState(AppState.GENERATING);
    setError(null);

    try {
      // Extract mime type for main image
      const mimeType = userPhoto.substring(userPhoto.indexOf(':') + 1, userPhoto.indexOf(';'));
      
      const referenceImages = [];
      if (outfitImage) {
        referenceImages.push(outfitImage);
      }

      const generatedBase64 = await editImageWithGemini(
        userPhoto, 
        mimeType, 
        prompt,
        referenceImages
      );
      
      setResultImage(generatedBase64);
      setState(AppState.SUCCESS);

      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        originalImage: userPhoto,
        generatedImage: generatedBase64,
        prompt: prompt,
        timestamp: Date.now(),
      };
      onGenerationComplete(newImage);

    } catch (err: any) {
      console.error(err);
      setError("Failed to generate image. Please try again with a different prompt or image.");
      setState(AppState.PREVIEW);
    }
  };

  const handleReset = () => {
    setUserPhoto(null);
    setResultImage(null);
    setOutfitImage(null);
    setPrompt('');
    setState(AppState.IDLE);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (outfitInputRef.current) outfitInputRef.current.value = '';
  };

  const handleQuickPrompt = (text: string) => {
    setPrompt(text);
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-in fade-in duration-500">
      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-200">
          <X size={20} className="text-red-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: INPUTS */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main User Image */}
          <div 
            className={`
              relative w-full aspect-[3/4] rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center
              ${!userPhoto ? 'border-slate-600 bg-slate-800/50 hover:bg-slate-800' : 'border-indigo-500/50 bg-slate-900'}
            `}
          >
            {userPhoto ? (
              <>
                <img src={userPhoto} alt="Original" className="w-full h-full object-cover" />
                <button 
                  onClick={handleReset}
                  className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-red-500/80 text-white rounded-full backdrop-blur-md transition-colors"
                  title="Remove Image"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-2 left-2 px-3 py-1 bg-black/60 rounded-full text-xs font-medium text-white backdrop-blur-sm">
                  User Photo
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-400">
                  <Camera size={32} />
                </div>
                <h3 className="text-xl font-medium text-slate-200 mb-2">Upload your photo</h3>
                <p className="text-slate-400 mb-6 text-sm max-w-xs mx-auto">
                  Drag and drop or click to upload a clear full-body or half-body shot.
                </p>
                <div className="flex gap-3 justify-center">
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={(e) => handleFileSelect(e, false)}
                  />
                  <Button onClick={() => fileInputRef.current?.click()} variant="secondary">
                    <Upload className="w-4 h-4 mr-2" />
                    Select Photo
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Outfit Reference Section */}
          {userPhoto && (
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <ImageIcon size={16} className="text-indigo-400" />
                  Outfit Reference (Optional)
                </label>
                {outfitImage && (
                  <button 
                    onClick={() => setOutfitImage(null)}
                    className="text-xs text-red-400 hover:text-red-300 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {outfitImage ? (
                <div className="relative w-full h-32 bg-slate-900 rounded-lg overflow-hidden border border-slate-600">
                  <img src={outfitImage} alt="Reference Outfit" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2 mb-2">
                    <button 
                      onClick={() => setOutfitInputMode('upload')}
                      className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${outfitInputMode === 'upload' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    >
                      Upload
                    </button>
                    <button 
                      onClick={() => setOutfitInputMode('url')}
                      className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${outfitInputMode === 'url' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    >
                      Link URL
                    </button>
                  </div>

                  {outfitInputMode === 'upload' ? (
                    <div 
                      onClick={() => outfitInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-600 hover:border-slate-500 rounded-lg p-4 text-center cursor-pointer transition-colors bg-slate-900/50"
                    >
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        ref={outfitInputRef}
                        onChange={(e) => handleFileSelect(e, true)}
                      />
                      <Upload className="w-5 h-5 mx-auto text-slate-500 mb-1" />
                      <span className="text-xs text-slate-400">Click to upload outfit image</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={outfitUrl}
                        onChange={(e) => setOutfitUrl(e.target.value)}
                        placeholder="https://example.com/outfit.jpg"
                        className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                        onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                      />
                      <Button 
                        size="sm" 
                        variant="secondary" 
                        onClick={handleUrlSubmit}
                        isLoading={isOutfitUrlLoading}
                        disabled={!outfitUrl}
                      >
                        <ArrowRight size={14} />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Prompt Input Section */}
          {userPhoto && (
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 space-y-4">
              <label className="block text-sm font-medium text-slate-300">
                Describe the new look
              </label>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., Change the shirt to a red vintage hoodie..."
                  className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  disabled={state === AppState.GENERATING}
                />
                <div className="absolute bottom-3 right-3">
                   <Wand2 size={16} className="text-slate-500" />
                </div>
              </div>
              
              <div>
                <p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">Try these styles:</p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_PROMPTS.map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickPrompt(qp.prompt)}
                      disabled={state === AppState.GENERATING}
                      className="flex items-center gap-2 p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-indigo-500/50 text-xs text-slate-300 transition-all text-left"
                    >
                      {qp.icon}
                      <span className="truncate">{qp.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Button 
                onClick={handleGenerate} 
                className="w-full mt-2" 
                size="lg"
                isLoading={state === AppState.GENERATING}
                disabled={!prompt}
              >
                {!state && <Sparkles className="w-5 h-5 mr-2" />}
                Generate New Look
              </Button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULT */}
        <div className="lg:col-span-7 flex flex-col gap-6 h-full min-h-[500px]">
           <div className={`
              relative w-full h-full min-h-[600px] rounded-2xl border border-slate-700 bg-slate-900 overflow-hidden flex items-center justify-center
              ${state === AppState.GENERATING ? 'animate-pulse' : ''}
           `}>
             {resultImage ? (
               <img src={resultImage} alt="Generated result" className="w-full h-full object-contain animate-in fade-in duration-700" />
             ) : (
               <div className="text-center p-12 opacity-30">
                 {state === AppState.GENERATING ? (
                   <div className="flex flex-col items-center gap-4">
                     <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                     <p className="text-lg font-medium text-indigo-400">Designing...</p>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center gap-4">
                     <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center">
                        <ArrowRight size={32} className="text-slate-600" />
                     </div>
                     <p className="text-slate-400">Your new outfit will appear here</p>
                   </div>
                 )}
               </div>
             )}

             {/* Action Overlay for Result */}
             {resultImage && (
               <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-900/90 to-transparent flex gap-3 justify-center">
                 <Button variant="secondary" onClick={() => {
                   const link = document.createElement('a');
                   link.href = resultImage;
                   link.download = `aynna-remix.png`;
                   link.click();
                 }}>
                   <Download className="w-4 h-4 mr-2" /> Save
                 </Button>
                 <Button variant="primary" onClick={() => {
                    setResultImage(null);
                    setState(AppState.PREVIEW);
                 }}>
                   <RefreshCw className="w-4 h-4 mr-2" /> Try Another
                 </Button>
               </div>
             )}
           </div>

           {/* Comparison Tip */}
           {resultImage && (
             <div className="bg-indigo-900/20 border border-indigo-500/20 p-4 rounded-xl flex gap-3">
               <div className="p-2 bg-indigo-500/20 rounded-lg h-fit text-indigo-400">
                 <Sparkles size={20} />
               </div>
               <div>
                 <h4 className="text-sm font-medium text-indigo-200">AI Stylist Tip</h4>
                 <p className="text-xs text-indigo-300/80 mt-1">
                   For best results, try describing the fit (tight, loose) and the fabric (denim, silk) in your next prompt!
                 </p>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
