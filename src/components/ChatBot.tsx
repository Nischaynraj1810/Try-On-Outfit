import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, ChatMessage } from '../lib/supabase';
import { Send, Bot, User, Image as ImageIcon } from 'lucide-react';

export default function ChatBot() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', profile?.id)
      .order('created_at', { ascending: true })
      .limit(50);

    if (error) {
      console.error('Error loading messages:', error);
      return;
    }

    setMessages(data || []);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getAIResponse = (userMessage: string, imageUrl?: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (imageUrl) {
      if (lowerMessage.includes('formal wear')) {
        return `Based on your uploaded image, for formal wear, I recommend a tailored blazer and trousers in a dark color like navy or charcoal. Pair it with a light-colored dress shirt and polished leather shoes. Here's an example: https://images.pexels.com/photos/1036082/pexels-photo-1036082.jpeg?auto=compress&cs=tinysrgb&w=600`;
      }
      if (lowerMessage.includes('casual wear')) {
        return `Considering your uploaded image, for casual wear, you could opt for a comfortable graphic tee with distressed jeans and trendy sneakers. A denim jacket would complete the look. Check this out: https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=600`;
      }
      return `Thanks for uploading an image! How would you like me to style it? You can ask about "formal wear", "casual wear", or "date night outfit".`;
    }

    if (lowerMessage.includes('casual') || lowerMessage.includes('everyday')) {
      return "For a casual everyday look, I'd recommend pairing a classic white t-shirt with well-fitted jeans and sneakers. You can layer with a denim jacket or bomber jacket for added style. Accessories like a simple watch or sunglasses can complete the look!";
    }

    if (lowerMessage.includes('formal') || lowerMessage.includes('business') || lowerMessage.includes('office')) {
      return "For formal business attire, go with a tailored suit in navy or charcoal gray. Pair it with a crisp white or light blue dress shirt, and finish with leather oxford shoes. A silk tie and leather belt will add a polished touch to your professional appearance.";
    }

    if (lowerMessage.includes('date') || lowerMessage.includes('romantic')) {
      return "For a date night, try a smart-casual approach. A fitted button-down shirt paired with chinos or dark jeans works great. Add leather loafers or Chelsea boots. Consider earth tones or jewel colors to make a strong impression while staying comfortable and confident!";
    }

    if (lowerMessage.includes('summer') || lowerMessage.includes('hot')) {
      return "For summer, opt for lightweight, breathable fabrics like cotton and linen. Try short-sleeve shirts in light colors, paired with shorts or lightweight chinos. Canvas sneakers or loafers without socks complete the breezy summer vibe. Don't forget sunglasses!";
    }

    if (lowerMessage.includes('winter') || lowerMessage.includes('cold')) {
      return "For winter styling, layering is key! Start with thermal underlayers, add a sweater or hoodie, then top with a quality coat or parka. Pair with darker jeans or wool trousers. Boots are essential for warmth and style. Add a scarf and beanie for extra warmth and fashion points.";
    }

    if (lowerMessage.includes('color') || lowerMessage.includes('palette')) {
      return "Great question about colors! Start with neutrals as your base: navy, gray, black, and white. These are versatile and easy to mix. Then add accent colors based on your skin tone. Cool tones (pink, blue undertones) look great in blues and purples. Warm tones (yellow, golden undertones) shine in earth tones and warm reds.";
    }

    if (lowerMessage.includes('shoe') || lowerMessage.includes('footwear')) {
      return "Essential shoes every wardrobe needs: 1) White sneakers for casual looks, 2) Brown leather dress shoes for formal occasions, 3) Chelsea or chukka boots for versatility, 4) Loafers for smart-casual. Quality over quantity - invest in well-made shoes that will last!";
    }

    return "I'm your AI stylist assistant! I can help you with outfit suggestions, color combinations, seasonal styling, and wardrobe advice. Try asking me about specific occasions like 'casual outfits', 'formal wear', or 'date night looks'. What would you like to know about fashion and styling?";
  };

  const handleSend = async () => {
    if ((!input.trim() && !imageFile) || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);
    setError(''); // Clear any previous errors

    let imageUrl: string | undefined;

    try {
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${profile?.id}/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('outfit_images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('outfit_images')
          .getPublicUrl(filePath);

        imageUrl = publicUrlData?.publicUrl;

        if (!imageUrl) throw new Error('Failed to get public URL for image');

        // Insert user message with image
        const { error: userMsgError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: profile?.id,
            message: userMessage || 'Image uploaded',
            sender: 'user',
            image_url: imageUrl,
          });
        if (userMsgError) throw userMsgError;

      } else {
        // Insert user message without image
        const { error: userMsgError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: profile?.id,
            message: userMessage,
            sender: 'user',
          });
        if (userMsgError) throw userMsgError;
      }

      setImageFile(null);
      setImagePreview(null);

      await new Promise(resolve => setTimeout(resolve, 1000));

      const aiResponse = getAIResponse(userMessage, imageUrl);

      // Insert AI response
      const { error: aiMsgError } = await supabase
        .from('chat_messages')
        .insert({
          user_id: profile?.id,
          message: aiResponse,
          sender: 'ai',
        });
      if (aiMsgError) throw aiMsgError;

      await loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error instanceof Error ? error.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[600px]">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">AI Stylist Chat</h2>
        <p className="text-slate-600">
          Get personalized fashion advice and outfit recommendations from our AI stylist. You can also upload images!
        </p>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-50 rounded-lg p-4 mb-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Bot className="mx-auto text-slate-400 mb-4" size={48} />
            <p className="text-slate-600">
              Start a conversation with your AI stylist! You can also upload an image to get styling advice.
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Ask about outfit ideas, color combinations, styling tips, or upload a photo of your clothing.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="flex-shrink-0 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center">
                <Bot size={18} className="text-white" />
              </div>
            )}

            <div
              className={`max-w-[70%] rounded-lg px-4 py-3 ${
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-900 border border-slate-200'
              }`}
            >
              {msg.image_url && (
                <img
                  src={msg.image_url}
                  alt="Uploaded"
                  className="w-full h-48 object-cover rounded-md mb-2"
                />
              )}
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
            </div>

            {msg.sender === 'user' && (
              <div className="flex-shrink-0 w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                <User size={18} className="text-slate-700" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center">
              <Bot size={18} className="text-white" />
            </div>
            <div className="bg-white border border-slate-200 rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {imagePreview && (
        <div className="relative mb-2">
          <img src={imagePreview} alt="Preview" className="h-24 object-cover rounded-lg border border-slate-200" />
          <button
            onClick={() => {
              setImageFile(null);
              setImagePreview(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
          >
            &times;
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageChange}
          className="hidden"
          disabled={loading}
        />
        <button
          onClick={triggerFileInput}
          disabled={loading}
          className="p-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title="Upload image"
        >
          <ImageIcon size={20} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me anything about fashion and styling..."
          className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || (!input.trim() && !imageFile)}
          className="px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
