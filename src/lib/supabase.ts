import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  user_tier: 'free' | 'premium';
  try_on_count: number;
  created_at: string;
  updated_at: string;
};

export type OutfitUpload = {
  id: string;
  user_id: string;
  top_image_url: string;
  bottom_image_url: string;
  created_at: string;
};

export type OutfitSuggestion = {
  id: string;
  upload_id: string;
  user_id: string;
  suggestion_images: string[];
  created_at: string;
};

export type ChatMessage = {
  id: string;
  user_id: string;
  message: string;
  sender: 'user' | 'ai';
  image_url?: string; // Added for image messages
  created_at: string;
};
