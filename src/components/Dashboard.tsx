import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Upload, Sparkles, MessageCircle, Crown } from 'lucide-react';
import OutfitUploader from './OutfitUploader';
import ChatBot from './ChatBot';
import PremiumUpgrade from './PremiumUpgrade';

type Tab = 'upload' | 'chat' | 'upgrade';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('upload');

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isPremium = profile?.user_tier === 'premium';
  const remainingTries = isPremium ? Infinity : Math.max(0, 2 - (profile?.try_on_count || 0));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Sparkles className="text-slate-900" size={28} />
              <h1 className="text-2xl font-bold text-slate-900">Unstyled</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">
                  {profile?.full_name || user?.email}
                </p>
                <div className="flex items-center gap-1 justify-end">
                  {isPremium ? (
                    <span className="text-xs font-semibold text-amber-600 flex items-center gap-1">
                      <Crown size={12} />
                      Premium
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600">
                      Free ({remainingTries} tries left)
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                title="Sign out"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-slate-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'upload'
                    ? 'text-slate-900 border-b-2 border-slate-900 bg-slate-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Upload size={18} />
                Try-On Suggestions
              </button>

              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'chat'
                    ? 'text-slate-900 border-b-2 border-slate-900 bg-slate-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                } ${!isPremium ? 'opacity-50' : ''}`}
                disabled={!isPremium}
                title={!isPremium ? 'Premium feature' : ''}
              >
                <MessageCircle size={18} />
                AI Stylist Chat
                {!isPremium && <Crown size={14} className="text-amber-600" />}
              </button>

              {!isPremium && (
                <button
                  onClick={() => setActiveTab('upgrade')}
                  className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    activeTab === 'upgrade'
                      ? 'text-amber-700 border-b-2 border-amber-600 bg-amber-50'
                      : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  <Crown size={18} />
                  Upgrade to Premium
                </button>
              )}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'upload' && <OutfitUploader />}
            {activeTab === 'chat' && isPremium && <ChatBot />}
            {activeTab === 'upgrade' && !isPremium && <PremiumUpgrade />}
          </div>
        </div>
      </div>
    </div>
  );
}
