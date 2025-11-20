import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Crown, Check, Sparkles, MessageCircle, Infinity } from 'lucide-react';

export default function PremiumUpgrade() {
  const { profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const { error } = await supabase
        .from('profiles')
        .update({ user_tier: 'premium' })
        .eq('id', profile?.id);

      if (error) throw error;

      await refreshProfile();
      setSuccess(true);

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Error upgrading:', error);
      alert('Failed to upgrade. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Infinity,
      title: 'Unlimited Try-Ons',
      description: 'Get unlimited AI outfit suggestions without any restrictions'
    },
    {
      icon: MessageCircle,
      title: 'AI Stylist Chatbot',
      description: 'Chat with our AI stylist for personalized fashion advice anytime'
    },
    {
      icon: Sparkles,
      title: 'Priority Processing',
      description: 'Get faster AI processing and early access to new features'
    }
  ];

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check size={40} className="text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Welcome to Premium!</h3>
        <p className="text-slate-600">Your account has been upgraded successfully</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-block p-3 bg-amber-100 rounded-full mb-4">
          <Crown size={48} className="text-amber-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Upgrade to Premium</h2>
        <p className="text-slate-600 text-lg">
          Unlock unlimited AI outfit suggestions and exclusive features
        </p>
      </div>

      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-8 mb-8">
        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-slate-900 mb-2">
            $9.99
            <span className="text-xl font-normal text-slate-600">/month</span>
          </div>
          <p className="text-slate-600">Cancel anytime, no commitments</p>
        </div>

        <div className="space-y-4 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start gap-4 bg-white rounded-lg p-4">
              <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <feature.icon size={20} className="text-amber-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-1">{feature.title}</h4>
                <p className="text-sm text-slate-600">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleUpgrade}
          disabled={loading}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-xl font-bold text-lg hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent" />
              Processing...
            </>
          ) : (
            <>
              <Crown size={24} />
              Upgrade Now
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-500 mt-4">
          This is a demo upgrade button. In production, this would integrate with a payment processor.
        </p>
      </div>

      <div className="bg-slate-50 rounded-lg p-6">
        <h3 className="font-semibold text-slate-900 mb-4">What you get with Premium:</h3>
        <ul className="space-y-2">
          <li className="flex items-center gap-2 text-slate-700">
            <Check size={18} className="text-green-600 flex-shrink-0" />
            Unlimited AI outfit try-ons and suggestions
          </li>
          <li className="flex items-center gap-2 text-slate-700">
            <Check size={18} className="text-green-600 flex-shrink-0" />
            24/7 access to AI stylist chatbot for personalized advice
          </li>
          <li className="flex items-center gap-2 text-slate-700">
            <Check size={18} className="text-green-600 flex-shrink-0" />
            Priority processing for faster results
          </li>
          <li className="flex items-center gap-2 text-slate-700">
            <Check size={18} className="text-green-600 flex-shrink-0" />
            Early access to new features and AI models
          </li>
          <li className="flex items-center gap-2 text-slate-700">
            <Check size={18} className="text-green-600 flex-shrink-0" />
            No ads or limitations
          </li>
        </ul>
      </div>
    </div>
  );
}
