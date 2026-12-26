-- Kahan Chalein - Phase 1 Schema (PostgreSQL)
-- Run: psql -d kahan_chalein -f database/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  home_area TEXT,
  avatar_url TEXT,
  privacy_plans_created BOOLEAN DEFAULT true,
  privacy_outings_count BOOLEAN DEFAULT true,
  privacy_places_explored BOOLEAN DEFAULT true,
  privacy_home_area BOOLEAN DEFAULT true,
  plans_created INT DEFAULT 0,
  outings_count INT DEFAULT 0,
  places_explored INT DEFAULT 0,
  fav_categories JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date_time TIMESTAMP,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'decided', 'completed', 'cancelled')),
  chosen_venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plan_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'invited' CHECK (status IN ('invited', 'joined', 'declined')),
  joined_at TIMESTAMP,
  UNIQUE (plan_id, user_id)
);

CREATE TABLE IF NOT EXISTS preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category TEXT CHECK (category IN ('dining', 'movie', 'event', 'activity', 'play')),
  price_range TEXT CHECK (price_range IN ('low', 'medium', 'high')),
  time_slots TEXT[],
  preferred_areas TEXT[],
  UNIQUE (plan_id, user_id)
);

CREATE TABLE IF NOT EXISTS venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT CHECK (category IN ('dining', 'movie', 'event', 'activity', 'play', 'court')),
  area TEXT,
  lat DECIMAL,
  lng DECIMAL,
  price_range TEXT,
  rating DECIMAL,
  booking_url TEXT,
  booking_provider TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  price TEXT,
  booking_url TEXT
);

CREATE TABLE IF NOT EXISTS past_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  category TEXT,
  date TIMESTAMP DEFAULT NOW(),
  liked BOOLEAN DEFAULT true
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_friendships_user ON friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend ON friendships(friend_id);
CREATE INDEX IF NOT EXISTS idx_plans_creator ON plans(creator_id);
CREATE INDEX IF NOT EXISTS idx_plan_participants_plan ON plan_participants(plan_id);
CREATE INDEX IF NOT EXISTS idx_preferences_plan ON preferences(plan_id);
CREATE INDEX IF NOT EXISTS idx_venues_category ON venues(category);
CREATE INDEX IF NOT EXISTS idx_venues_area ON venues(area);
CREATE INDEX IF NOT EXISTS idx_past_activities_user ON past_activities(user_id);
