import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Image as ImageIcon, Sparkles, Lock } from 'lucide-react';

export default function OutfitUploader() {
  const { profile, refreshProfile } = useAuth();
  const [topImage, setTopImage] = useState<string>('');
  const [bottomImage, setBottomImage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState('');

  const isPremium = profile?.user_tier === 'premium';
  const remainingTries = isPremium ? Infinity : Math.max(0, 2 - (profile?.try_on_count || 0));
  const canTry = isPremium || remainingTries > 0;

  const mockSuggestions = [
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1261422/pexels-photo-1261422.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1926771/pexels-photo-1926771.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1280064/pexels-photo-1280064.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=600'
  ];

  const handleGenerateSuggestions = async () => {
    if (!canTry) {
      setError('You have used all your free tries. Upgrade to Premium for unlimited access!');
      return;
    }

    if (!topImage || !bottomImage) {
      setError('Please provide both top and bottom clothing images');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { data: uploadData, error: uploadError } = await supabase
        .from('outfit_uploads')
        .insert({
          user_id: profile?.id,
          top_image_url: topImage,
          bottom_image_url: bottomImage,
        })
        .select()
        .single();

      if (uploadError) throw uploadError;

      await new Promise(resolve => setTimeout(resolve, 2000));

      const suggestionImages = mockSuggestions.slice(0, 5);

      const { error: suggestionError } = await supabase
        .from('outfit_suggestions')
        .insert({
          upload_id: uploadData.id,
          user_id: profile?.id,
          suggestion_images: suggestionImages,
        });

      if (suggestionError) throw suggestionError;

      if (!isPremium) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ try_on_count: (profile?.try_on_count || 0) + 1 })
          .eq('id', profile?.id);

        if (updateError) throw updateError;
        await refreshProfile();
      }

      setSuggestions(suggestionImages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate suggestions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">AI Outfit Suggestions</h2>
        <p className="text-slate-600">
          Upload images of your top and bottom clothing to get AI-powered outfit suggestions
        </p>
      </div>

      {!canTry && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <Lock className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-amber-900 font-medium">Free tries exhausted</p>
            <p className="text-amber-700 text-sm mt-1">
              Upgrade to Premium for unlimited outfit suggestions and access to our AI stylist chatbot
            </p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Top Clothing Image URL
          </label>
          <div className="relative">
            <input
              type="url"
              value={topImage}
              onChange={(e) => setTopImage(e.target.value)}
              placeholder="https://example.com/top-image.jpg"
              className="w-full px-4 py-3 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
              disabled={!canTry}
            />
            <ImageIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          </div>
          {topImage && (
            <div className="mt-2 rounded-lg overflow-hidden border border-slate-200">
              <img src={topImage} alt="Top" className="w-full h-48 object-cover" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Bottom Clothing Image URL
          </label>
          <div className="relative">
            <input
              type="url"
              value={bottomImage}
              onChange={(e) => setBottomImage(e.target.value)}
              placeholder="https://example.com/bottom-image.jpg"
              className="w-full px-4 py-3 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
              disabled={!canTry}
            />
            <ImageIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          </div>
          {bottomImage && (
            <div className="mt-2 rounded-lg overflow-hidden border border-slate-200">
              <img src={bottomImage} alt="Bottom" className="w-full h-48 object-cover" />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleGenerateSuggestions}
        disabled={loading || !canTry}
        className="w-full bg-slate-900 text-white py-3 px-6 rounded-lg font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
            Generating Suggestions...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Generate AI Suggestions
            {!isPremium && ` (${remainingTries} tries left)`}
          </>
        )}
      </button>

      {suggestions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-slate-900 mb-4">Your Outfit Suggestions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {suggestions.map((url, index) => (
              <div key={index} className="relative group">
                <div className="rounded-lg overflow-hidden border-2 border-slate-200 hover:border-slate-400 transition-colors">
                  <img
                    src={url}
                    alt={`Suggestion ${index + 1}`}
                    className="w-full h-64 object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-opacity rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
