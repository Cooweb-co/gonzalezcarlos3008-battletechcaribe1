import { useState } from 'react';
import FavoritesList from './components/FavoritesList.jsx';
import Gallery from './components/Gallery.jsx';
import Header from './components/Header.jsx';
import OutfitGenerator from './components/OutfitGenerator.jsx';
import Toast from './components/Toast.jsx';
import UploadForm from './components/UploadForm.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('armario');

  return (
    <div className="min-h-screen bg-slate-50">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="mx-auto max-w-5xl px-4 py-6">
        {activeTab === 'armario' && (
          <div className="grid gap-6">
            <UploadForm />
            <Gallery />
          </div>
        )}

        {activeTab === 'outfit' && <OutfitGenerator />}

        {activeTab === 'favoritos' && <FavoritesList />}
      </main>

      <Toast />
    </div>
  );
}
