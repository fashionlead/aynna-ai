import React, { useState, useEffect } from 'react';
import { Editor } from './components/Editor';
import { Gallery } from './components/Gallery';
import { Wardrobe } from './components/Wardrobe';
import { Account } from './components/Account';
import { TrendMe } from './components/TrendMe';
import { GeneratedImage, WardrobeItem, UserPhoto, Gender } from './types';
import { Sparkles, Shirt, Zap, History, LayoutGrid, Wand2, UserCircle, ShoppingBag } from 'lucide-react';
import { getAllItems, saveItem, deleteItem, getAllUserPhotos, saveUserPhoto, deleteUserPhoto } from './services/db';

type Tab = 'try-on' | 'wardrobe' | 'trend-me' | 'history' | 'account';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('try-on');
  const [previousTab, setPreviousTab] = useState<Tab>('try-on');
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  
  // Shared State
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [userPhotos, setUserPhotos] = useState<UserPhoto[]>([]);
  const [gender, setGender] = useState<Gender>('Female'); // Default to Female

  // Load data from DB and LocalStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const items = await getAllItems();
        setWardrobe(items.sort((a, b) => b.timestamp - a.timestamp));

        const photos = await getAllUserPhotos();
        setUserPhotos(photos.sort((a, b) => b.timestamp - a.timestamp));

        // Load gender from local storage
        const savedGender = localStorage.getItem('aynna_user_gender');
        if (savedGender) {
          setGender(savedGender as Gender);
        }
      } catch (error) {
        console.error("Failed to load DB data:", error);
      }
    };
    loadData();
  }, []);

  const handleGenderChange = (newGender: Gender) => {
    setGender(newGender);
    localStorage.setItem('aynna_user_gender', newGender);
  };

  const handleGenerationComplete = (image: GeneratedImage) => {
    setHistory((prev) => [image, ...prev]);
  };

  const handleAddToWardrobe = async (item: WardrobeItem) => {
    try {
      await saveItem(item);
      setWardrobe(prev => [item, ...prev]);
    } catch (error) {
      console.error("Failed to save item:", error);
    }
  };

  const handleRemoveFromWardrobe = async (id: string) => {
    try {
      await deleteItem(id);
      setWardrobe(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error("Failed to delete item:", error);
    }
  };

  const handleAddUserPhoto = async (photo: UserPhoto) => {
    try {
      await saveUserPhoto(photo);
      setUserPhotos(prev => [photo, ...prev]);
    } catch (error) {
      console.error("Failed to save user photo:", error);
    }
  };

  const handleRemoveUserPhoto = async (id: string) => {
     try {
       await deleteUserPhoto(id);
       setUserPhotos(prev => prev.filter(p => p.id !== id));
     } catch (error) {
       console.error("Failed to delete user photo:", error);
     }
  };

  const handleOpenAccount = () => {
    if (activeTab !== 'account') {
      setPreviousTab(activeTab);
    }
    setActiveTab('account');
  };

  const handleCloseAccount = () => {
    setActiveTab(previousTab || 'wardrobe');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 selection:bg-indigo-500/30 font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('try-on')}>
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Shirt size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Aynna<span className="text-indigo-500">.AI</span>
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-white/5 text-xs font-medium text-slate-400">
              <Zap size={12} className="text-yellow-400" />
              <span>Gemini 2.5 Flash</span>
            </div>
            <button 
              onClick={handleOpenAccount}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'account' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-white/5'}`}
            >
              <UserCircle size={18} />
              <span className="hidden sm:inline">My Account</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        
        {/* Tab Navigation (only show if not on Account page) */}
        {activeTab !== 'account' && (
          <div className="flex justify-center mb-10 overflow-x-auto pb-2">
            <div className="bg-slate-900/50 p-1 rounded-xl border border-white/5 inline-flex whitespace-nowrap">
              <button
                onClick={() => setActiveTab('try-on')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'try-on' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Wand2 size={16} />
                Instant Try-On
              </button>
              <button
                onClick={() => setActiveTab('wardrobe')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'wardrobe' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutGrid size={16} />
                My Wardrobe
              </button>
              <button
                onClick={() => setActiveTab('trend-me')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'trend-me' 
                    ? 'bg-pink-600 text-white shadow-lg shadow-pink-900/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <ShoppingBag size={16} />
                TrendMe
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'history' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <History size={16} />
                History
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Content */}
        <div className="min-h-[600px]">
          {activeTab === 'try-on' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Instant <span className="text-indigo-400">Virtual Try-On</span>
                  </h1>
                  <p className="text-slate-400">
                    Upload your photo and use AI prompts to instantly change your outfit or try specific styles.
                  </p>
                </div>
                <Editor 
                  userPhoto={userPhoto} 
                  setUserPhoto={setUserPhoto} 
                  onGenerationComplete={handleGenerationComplete} 
                />
             </div>
          )}

          {activeTab === 'wardrobe' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Smart <span className="text-indigo-400">Wardrobe Stylist</span>
                  </h1>
                  <p className="text-slate-400">
                    Digitize your closet and let our AI recommend the perfect outfit for any mood or occasion.
                  </p>
                </div>
                <Wardrobe 
                  userPhoto={userPhoto}
                  setUserPhoto={setUserPhoto}
                  wardrobe={wardrobe}
                  userPhotos={userPhotos}
                  onAddItem={handleAddToWardrobe}
                  onRemoveItem={handleRemoveFromWardrobe}
                  onGenerationComplete={handleGenerationComplete}
                />
             </div>
          )}

          {activeTab === 'trend-me' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Discover <span className="text-pink-500">Trends</span>
                  </h1>
                  <p className="text-slate-400">
                    Browse trending styles from top brands and virtually try them on instantly.
                  </p>
                </div>
                <TrendMe 
                  userPhoto={userPhoto}
                  setUserPhoto={setUserPhoto}
                  userPhotos={userPhotos}
                  userGender={gender}
                  onGenerationComplete={handleGenerationComplete}
                />
             </div>
          )}

          {activeTab === 'history' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="text-center max-w-2xl mx-auto mb-10">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Your <span className="text-indigo-400">Lookbook</span>
                  </h1>
                  <p className="text-slate-400">
                    Browse your previously generated styles and creations.
                  </p>
                </div>
                {history.length > 0 ? (
                  <Gallery 
                    items={history} 
                    onSelect={(item) => console.log(item)} 
                  />
                ) : (
                  <div className="text-center py-20 border border-dashed border-slate-700 rounded-2xl bg-slate-900/50">
                    <History size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-500">No history yet. Start creating in the Try-On or Wardrobe tabs!</p>
                  </div>
                )}
             </div>
          )}

          {activeTab === 'account' && (
            <Account 
              userPhotos={userPhotos}
              wardrobe={wardrobe}
              gender={gender}
              onGenderChange={handleGenderChange}
              onAddPhoto={handleAddUserPhoto}
              onRemovePhoto={handleRemoveUserPhoto}
              onRemoveWardrobeItem={handleRemoveFromWardrobe}
              onClose={handleCloseAccount}
            />
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-white/5 mt-20 text-center text-slate-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles size={14} />
          <span>Aynna AI Experiment</span>
        </div>
        <p>&copy; {new Date().getFullYear()} - Built with React & Gemini 2.5 Flash Image</p>
      </footer>
    </div>
  );
};

export default App;