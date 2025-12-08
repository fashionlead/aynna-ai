import React, { useRef } from 'react';
import { UserPhoto, WardrobeItem, Gender } from '../types';
import { Camera, Plus, Trash2, User, X, Shirt, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/Button';
import { processImage } from '../services/imageUtils';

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

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-500 relative">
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
          {wardrobe.length === 0 ? (
            <div className="col-span-full py-8 text-center text-slate-500 border border-dashed border-slate-700 rounded-lg">
              No items in your wardrobe yet. Add items in the "My Wardrobe" tab.
            </div>
          ) : (
            wardrobe.map((item) => (
              <div key={item.id} className="relative group aspect-square rounded-lg bg-slate-900 overflow-hidden border border-slate-700">
                <img src={item.image} alt="Cloth" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                      onClick={() => onRemoveWardrobeItem(item.id)}
                      className="p-1 bg-red-500/80 text-white rounded-full hover:bg-red-500"
                      title="Delete from Account"
                   >
                     <Trash2 size={10} />
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};