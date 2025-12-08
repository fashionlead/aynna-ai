
import React, { useRef, useState } from 'react';
import { UserPhoto, WardrobeItem, Gender } from '../types';
import { Camera, Plus, Trash2, User, X, Shirt, CheckCircle2, Activity, Download } from 'lucide-react';
import { Button } from './ui/Button';
import { processImage } from '../services/imageUtils';
import { testApiConnection, testImageModelConnection } from '../services/geminiService';

interface AccountProps {
  userPhotos: UserPhoto[];
  wardrobe: WardrobeItem[];
  gender: Gender;
  onGenderChange: (gender: Gender) => void;
  onAddPhoto: (photo: UserPhoto) => void;
  onRemovePhoto: (id: string) => void;
  onRemoveWardrobeItem: (id: string) => void;
  onClose: () => void;
}

export const Account: React.FC<AccountProps> = ({ 
  userPhotos, 
  wardrobe, 
  gender,
  onGenderChange,
  onAddPhoto, 
  onRemovePhoto, 
  onRemoveWardrobeItem, 
  onClose 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [textTestResult, setTextTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [imageTestResult, setImageTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (userPhotos.length >= 5) {
        alert("You can only upload up to 5 photos.");
        return;
      }
      
      try {
        const processedImage = await processImage(file);
        const newPhoto: UserPhoto = {
          id: Date.now().toString(),
          image: processedImage,
          timestamp: Date.now(),
        };
        onAddPhoto(newPhoto);
      } catch (err) {
        console.error("Error processing account photo:", err);
        alert("Failed to process the image. Please try another file.");
      }
    }
  };

  const runTextDiagnostics = async () => {
    setIsTesting(true);
    setTextTestResult({ success: false, message: "Testing..." });
    const result = await testApiConnection();
    setTextTestResult(result);
    setIsTesting(false);
  };

  const runImageDiagnostics = async () => {
    setIsTesting(true);
    setImageTestResult({ success: false, message: "Testing..." });
    const result = await testImageModelConnection();
    setImageTestResult(result);
    setIsTesting(false);
  };

  const handleDownloadItem = (item: WardrobeItem) => {
    const link = document.createElement('a');
    link.href = item.image;
    link.download = `aynna-${item.type}-${item.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-500 relative pb-10">
      <button 
        onClick={onClose}
        className="absolute top-0 right-0 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
        title="Close Account Settings"
      >
        <X size={24} />
      </button>

      <div className="text-center mb-12 pt-8">
        <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-500/20">
          <User size={40} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">My Account</h1>
        <p className="text-slate-400">Manage your profile and connected data.</p>
      </div>

      <div className="grid md:grid-cols-12 gap-8 mb-8">
        
        {/* Profile Settings Column */}
        <div className="md:col-span-4 space-y-6">
           {/* Gender Setting */}
           <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">My Preference</h2>
              <div className="space-y-3">
                 <label className="text-sm text-slate-400 block">I look for outfits for:</label>
                 <div className="flex flex-col gap-2">
                    {['Female', 'Male', 'Other'].map((g) => (
                      <button
                        key={g}
                        onClick={() => onGenderChange(g as Gender)}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between group ${
                          gender === g 
                            ? 'bg-indigo-600/20 border-indigo-500 text-white' 
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        <span className="font-medium">{g}</span>
                        {gender === g && <CheckCircle2 size={18} className="text-indigo-400" />}
                      </button>
                    ))}
                 </div>
              </div>
           </div>

           {/* System Diagnostics */}
           <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity size={18} className="text-red-400" />
                System Diagnostics
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Verify your API connectivity. If images fail but text works, your API key might not have image generation permissions.
              </p>
              
              <div className="space-y-3">
                  <div>
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={runTextDiagnostics} 
                        isLoading={isTesting}
                        className="w-full mb-1"
                      >
                        1. Test Text Model
                      </Button>
                      {textTestResult && (
                        <div className={`text-[10px] p-2 rounded border ${textTestResult.success ? 'bg-green-500/10 border-green-500/20 text-green-300' : 'bg-red-500/10 border-red-500/20 text-red-300'}`}>
                           {textTestResult.message}
                        </div>
                      )}
                  </div>

                  <div>
                      <Button 
                        variant="danger" 
                        size="sm" 
                        onClick={runImageDiagnostics} 
                        isLoading={isTesting}
                        className="w-full mb-1"
                      >
                        2. Test Image Model
                      </Button>
                      {imageTestResult && (
                        <div className={`text-[10px] p-2 rounded border ${imageTestResult.success ? 'bg-green-500/10 border-green-500/20 text-green-300' : 'bg-red-500/10 border-red-500/20 text-red-300'}`}>
                           {imageTestResult.message}
                        </div>
                      )}
                  </div>
              </div>
           </div>
        </div>

        {/* Photos Column */}
        <div className="md:col-span-8">
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Your Photos</h2>
                <span className="text-sm text-slate-400">{userPhotos.length} / 5 photos used</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {/* Upload Button */}
                {userPhotos.length < 5 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[3/4] rounded-xl border-2 border-dashed border-slate-600 hover:border-indigo-500 bg-slate-900/50 hover:bg-slate-900 flex flex-col items-center justify-center gap-3 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-800 group-hover:bg-indigo-600 flex items-center justify-center transition-colors">
                      <Plus size={24} className="text-slate-400 group-hover:text-white" />
                    </div>
                    <span className="text-sm font-medium text-slate-400 group-hover:text-white">Add Photo</span>
                  </button>
                )}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileUpload}
                />

                {/* Photo List */}
                {userPhotos.map((photo) => (
                  <div key={photo.id} className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shadow-lg">
                    <img src={photo.image} alt="User Profile" className="w-full h-full object-cover" />
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        size="sm"
                        className="bg-red-500/80 hover:bg-red-600 text-white"
                        onClick={() => onRemovePhoto(photo.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </div>
      </div>

      {/* Wardrobe Connection Section */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Shirt size={20} className="text-indigo-400" />
            My Wardrobe Collection
          </h2>
          <span className="text-sm text-slate-400">{wardrobe.length} items connected to your account</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-4">
          {wardrobe.map((item) => (
            <div key={item.id} className="group relative aspect-square rounded-lg bg-slate-900 overflow-hidden border border-slate-700 hover:border-indigo-500 transition-colors">
              <img src={item.image} alt="Wardrobe Item" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 items-center justify-center">
                 <button 
                   onClick={() => handleDownloadItem(item)}
                   className="p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-500"
                   title="Download"
                 >
                   <Download size={14} />
                 </button>
                 <button 
                   onClick={() => onRemoveWardrobeItem(item.id)}
                   className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                   title="Delete"
                 >
                   <Trash2 size={14} />
                 </button>
              </div>
            </div>
          ))}
          {wardrobe.length === 0 && (
            <div className="col-span-full py-8 text-center text-slate-500 text-sm italic">
              No clothes added to wardrobe yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
