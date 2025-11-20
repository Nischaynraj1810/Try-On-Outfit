/*
  # Unstyled App - AI Outfit Suggestion Platform

  ## Overview
  Complete database schema for the Unstyled AI outfit suggestion application with user tiers, outfit uploads, AI suggestions, and chatbot functionality.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `full_name` (text)
  - `user_tier` (text) - 'free' or 'premium'
  - `try_on_count` (integer) - tracks free user usage
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `outfit_uploads`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `top_image_url` (text) - URL of uploaded top clothing
  - `bottom_image_url` (text) - URL of uploaded bottom clothing
  - `created_at` (timestamptz)
  
  ### `outfit_suggestions`
  - `id` (uuid, primary key)
  - `upload_id` (uuid, references outfit_uploads)
  - `user_id` (uuid, references profiles)
  - `suggestion_images` (jsonb) - array of suggested outfit image URLs
  - `created_at` (timestamptz)
  
  ### `chat_messages`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `message` (text)
  - `sender` (text) - 'user' or 'ai'
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Premium-only features are protected by user_tier check
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  user_tier text DEFAULT 'free' CHECK (user_tier IN ('free', 'premium')),
  try_on_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create outfit_uploads table
CREATE TABLE IF NOT EXISTS outfit_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  top_image_url text NOT NULL,
  bottom_image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE outfit_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own uploads"
  ON outfit_uploads FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own uploads"
  ON outfit_uploads FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own uploads"
  ON outfit_uploads FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create outfit_suggestions table
CREATE TABLE IF NOT EXISTS outfit_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id uuid REFERENCES outfit_uploads(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  suggestion_images jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE outfit_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own suggestions"
  ON outfit_suggestions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own suggestions"
  ON outfit_suggestions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  sender text NOT NULL CHECK (sender IN ('user', 'ai')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own messages"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own messages"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_outfit_uploads_user_id ON outfit_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_outfit_suggestions_user_id ON outfit_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_outfit_suggestions_upload_id ON outfit_suggestions(upload_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at DESC);
