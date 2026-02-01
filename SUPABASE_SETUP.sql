-- =====================================================
-- SUPABASE SQL SETUP FOR PORTFOLIO WEBSITE
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- 1. Profiles Table (extends auth.users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    location TEXT,
    website TEXT,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Portfolio Settings (for admin to manage)
CREATE TABLE portfolio_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_name TEXT DEFAULT 'Dipesh Baral',
    owner_title TEXT DEFAULT 'Web Developer & UI/UX Designer',
    owner_bio TEXT DEFAULT 'Passionate developer creating beautiful web applications',
    owner_email TEXT DEFAULT 'anupbaral.new@gmail.com',
    owner_location TEXT DEFAULT 'Arjundhara, Jhapa, Nepal',
    owner_avatar TEXT,
    years_experience INTEGER DEFAULT 2,
    projects_completed INTEGER DEFAULT 5,
    github_url TEXT,
    linkedin_url TEXT,
    twitter_url TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Products Table
CREATE TABLE products (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    price DECIMAL(10,2),
    original_price DECIMAL(10,2),
    features JSONB DEFAULT '[]',
    tech_stack JSONB DEFAULT '[]',
    image_url TEXT,
    gallery_images JSONB DEFAULT '[]',
    demo_url TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT TRUE,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Messages Table (Contact messages)
CREATE TABLE messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    replied BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Chat Rooms Table
CREATE TABLE chat_rooms (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user1_id UUID REFERENCES auth.users(id),
    user2_id UUID REFERENCES auth.users(id),
    last_message TEXT,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user1_id, user2_id)
);

-- 6. Chat Messages Table
CREATE TABLE chat_messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_featured ON products(is_featured);
CREATE INDEX idx_messages_user ON messages(user_id);
CREATE INDEX idx_messages_read ON messages(is_read);
CREATE INDEX idx_chat_rooms_users ON chat_rooms(user1_id, user2_id);
CREATE INDEX idx_chat_messages_room ON chat_messages(room_id);
CREATE INDEX idx_chat_messages_created ON chat_messages(created_at);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Portfolio Settings Policies
CREATE POLICY "Portfolio settings viewable by everyone"
    ON portfolio_settings FOR SELECT
    USING (true);

CREATE POLICY "Only admin can update portfolio settings"
    ON portfolio_settings FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.is_admin = true
        )
    );

-- Products Policies
CREATE POLICY "Published products viewable by everyone"
    ON products FOR SELECT
    USING (is_published = true OR EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    ));

CREATE POLICY "Admin can insert products"
    ON products FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.is_admin = true
        )
    );

CREATE POLICY "Admin can update products"
    ON products FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.is_admin = true
        )
    );

CREATE POLICY "Admin can delete products"
    ON products FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.is_admin = true
        )
    );

-- Messages Policies
CREATE POLICY "Users can view own messages"
    ON messages FOR SELECT
    USING (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    ));

CREATE POLICY "Authenticated users can insert messages"
    ON messages FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admin can update messages"
    ON messages FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.is_admin = true
        )
    );

-- Chat Rooms Policies
CREATE POLICY "Users can view their chat rooms"
    ON chat_rooms FOR SELECT
    USING (user1_id = auth.uid() OR user2_id = auth.uid());

CREATE POLICY "Users can create chat rooms"
    ON chat_rooms FOR INSERT
    WITH CHECK (user1_id = auth.uid() OR user2_id = auth.uid());

-- Chat Messages Policies
CREATE POLICY "Users can view messages in their rooms"
    ON chat_messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM chat_rooms
            WHERE chat_rooms.id = room_id
            AND (chat_rooms.user1_id = auth.uid() OR chat_rooms.user2_id = auth.uid())
        )
    );

CREATE POLICY "Users can send messages in their rooms"
    ON chat_messages FOR INSERT
    WITH CHECK (
        sender_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM chat_rooms
            WHERE chat_rooms.id = room_id
            AND (chat_rooms.user1_id = auth.uid() OR chat_rooms.user2_id = auth.uid())
        )
    );

CREATE POLICY "Users can update their own messages"
    ON chat_messages FOR UPDATE
    USING (sender_id = auth.uid());

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portfolio_settings_updated_at
    BEFORE UPDATE ON portfolio_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INITIAL DATA
-- =====================================================

-- Insert initial portfolio settings
INSERT INTO portfolio_settings (
    owner_name,
    owner_title,
    owner_bio,
    owner_email,
    owner_location,
    years_experience,
    projects_completed
) VALUES (
    'Dipesh Baral',
    'Web Developer & UI/UX Designer',
    'Passionate developer with 2 years of experience creating beautiful, functional web applications. Specializing in React, modern UI/UX design, and full-stack development.',
    'anupbaral.new@gmail.com',
    'Arjundhara, Jhapa, Nepal',
    2,
    5
);

-- Insert sample product (HealthSync)
INSERT INTO products (
    title,
    slug,
    description,
    short_description,
    price,
    original_price,
    features,
    tech_stack,
    demo_url,
    is_featured,
    is_published
) VALUES (
    'HealthSync - Healthcare Template',
    'healthsync-healthcare-template',
    'A comprehensive, production-ready healthcare website template built with React, Tailwind CSS, and Vite. Perfect for hospitals, clinics, telemedicine platforms, and healthcare startups. Includes 15 complete pages, hospital dashboard, and modern UI/UX.',
    'Complete healthcare platform template with admin dashboard and 15 pages',
    60.00,
    200.00,
    '[
        "15 Complete Pages",
        "Hospital Admin Dashboard",
        "100% Mobile Responsive",
        "Working Notifications System",
        "Health Calculators (BMI, Blood Pressure)",
        "Chat Widget & Newsletter",
        "Beautiful Scroll Animations",
        "Comprehensive Documentation",
        "Easy Customization",
        "Production Ready"
    ]'::jsonb,
    '[
        "React 18",
        "Vite",
        "Tailwind CSS",
        "Lucide Icons",
        "JavaScript"
    ]'::jsonb,
    '#',
    true,
    true
);

-- =====================================================
-- REALTIME SUBSCRIPTIONS
-- =====================================================

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_rooms;

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create storage buckets (run in Supabase Dashboard > Storage)
-- 1. avatars - for profile pictures
-- 2. products - for product images
-- 3. portfolio - for portfolio images

-- Note: Set up storage policies in Supabase Dashboard:
-- - avatars: Allow authenticated users to upload/update their own avatar
-- - products: Allow admin to upload product images
-- - portfolio: Allow admin to upload portfolio images

-- =====================================================
-- ADMIN USER SETUP
-- =====================================================

-- After creating your account, run this to make yourself admin:
-- Replace 'your-user-id' with your actual user ID from auth.users table

-- UPDATE profiles 
-- SET is_admin = true 
-- WHERE email = 'anupbaral.new@gmail.com';

-- =====================================================
-- COMPLETED!
-- =====================================================
-- Next steps:
-- 1. Copy your Supabase URL and anon key to .env file
-- 2. Sign up with your email (anupbaral.new@gmail.com)
-- 3. Run the admin user update query above
-- 4. Start using your portfolio!
-- =====================================================
