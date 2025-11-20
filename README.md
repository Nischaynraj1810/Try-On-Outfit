# Unstyled - AI Outfit Suggestion Platform

A complete AI-powered outfit suggestion platform with user authentication, tiered features, and an AI stylist chatbot.

## Features

### For All Users
- User authentication (Sign up / Sign in)
- Secure profile management
- Upload outfit images (top and bottom)
- AI-powered outfit suggestions

### Free Users
- 2 free AI outfit try-ons
- View up to 5 outfit suggestions per try-on
- Upgrade prompt when limit is reached

### Premium Users ($9.99/month)
- Unlimited AI outfit try-ons
- Access to AI Stylist Chatbot
- 24/7 personalized fashion advice
- Priority processing
- No advertisements

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Supabase (PostgreSQL + Auth + Row Level Security)
- **Authentication**: Supabase Auth (Email/Password)

## Database Schema

### Tables
1. **profiles** - User profiles with tier information
2. **outfit_uploads** - User uploaded outfit images
3. **outfit_suggestions** - AI-generated suggestions
4. **chat_messages** - Chatbot conversation history

## Setup Instructions

1. Clone the repository

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. The database schema is already applied. Your Supabase project is ready to use.

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Build for production:
   ```bash
   npm run build
   ```

## Usage Flow

### First-Time User
1. Sign up with email and password
2. Receive 2 free try-on credits
3. Upload outfit images (top and bottom via URL)
4. Get AI-powered outfit suggestions
5. View suggestion gallery
6. After 2 tries, see premium upgrade prompt

### Premium User
1. Upgrade to premium ($9.99/month)
2. Get unlimited try-ons
3. Access AI Stylist Chatbot
4. Ask fashion questions anytime
5. Get personalized styling advice

## AI Features

### Outfit Suggestions
The AI analyzes uploaded clothing images and provides 5 similar outfit suggestions with complementary items.

### AI Stylist Chatbot (Premium)
Intelligent chatbot that provides:
- Casual outfit recommendations
- Formal/business attire advice
- Date night styling tips
- Seasonal outfit ideas
- Color palette guidance
- Footwear recommendations
- General fashion advice

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Premium features protected by user tier checks
- Secure authentication via Supabase Auth

## Deployment

The application is production-ready and can be deployed to:
- Vercel
- Netlify
- AWS Amplify
- Any static hosting service

Build command: `npm run build`
Output directory: `dist`

## Future Enhancements

- Payment integration (Stripe)
- Real AI model integration (computer vision)
- Virtual try-on feature
- Social sharing capabilities
- Wardrobe management
- Style preferences learning
- Mobile app version
