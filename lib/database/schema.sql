-- Genomecraft Premium System Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Subscription plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
    id SERIAL PRIMARY KEY,
    plan_id VARCHAR(50) UNIQUE NOT NULL, -- 'basic', 'premium', 'pro'
    name VARCHAR(100) NOT NULL,
    price_monthly DECIMAL(10,2) NOT NULL,
    stripe_price_id VARCHAR(255),
    features JSONB NOT NULL, -- Store plan features and limits as JSON
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User subscriptions table
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(50) REFERENCES subscription_plans(plan_id),
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    status VARCHAR(50) NOT NULL, -- 'active', 'canceled', 'past_due', 'unpaid'
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    trial_start TIMESTAMP,
    trial_end TIMESTAMP,
    canceled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API keys for Pro users
CREATE TABLE IF NOT EXISTS api_keys (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    key_hash VARCHAR(255) NOT NULL, -- Store hashed API key
    key_prefix VARCHAR(20) NOT NULL, -- First few characters for identification
    name VARCHAR(100), -- User-defined name for the key
    scopes JSONB DEFAULT '[]', -- Array of allowed scopes
    usage_count INTEGER DEFAULT 0,
    monthly_usage INTEGER DEFAULT 0,
    usage_limit INTEGER DEFAULT 10000, -- Monthly limit
    last_used TIMESTAMP,
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usage tracking for premium features
CREATE TABLE IF NOT EXISTS usage_tracking (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    feature VARCHAR(100) NOT NULL, -- 'simulation', 'save', 'template', 'export', 'api_call'
    usage_date DATE NOT NULL,
    count INTEGER DEFAULT 1,
    metadata JSONB, -- Additional data like export format, template id, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Saved lives/simulations
CREATE TABLE IF NOT EXISTS saved_simulations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    simulation_data JSONB NOT NULL, -- Complete life data
    character_data JSONB, -- Character customizations
    tags VARCHAR(255)[], -- User-defined tags
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Custom traits for Pro users
CREATE TABLE IF NOT EXISTS custom_traits (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    trait_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL, -- 'genetic', 'environment', 'psychological'
    trait_data JSONB NOT NULL, -- Trait configuration and effects
    is_public BOOLEAN DEFAULT false, -- Allow sharing with community
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User preferences and settings
CREATE TABLE IF NOT EXISTS user_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    preferences JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_usage_tracking_user_date ON usage_tracking(user_id, usage_date);
CREATE INDEX IF NOT EXISTS idx_saved_simulations_user_id ON saved_simulations(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_traits_user_id ON custom_traits(user_id);

-- Insert default subscription plans
INSERT INTO subscription_plans (plan_id, name, price_monthly, features) VALUES 
('basic', 'Basic', 0.00, '{
    "dailySimulations": 5,
    "templates": 3,
    "traits": 25,
    "saveSlots": 0,
    "exportFormats": [],
    "premiumTraits": false,
    "customNames": false,
    "analytics": false,
    "prioritySupport": false,
    "apiAccess": false,
    "aiQuestions": false,
    "characterEdit": false
}'),
('premium', 'Premium', 9.99, '{
    "dailySimulations": -1,
    "templates": 15,
    "traits": 100,
    "saveSlots": 10,
    "exportFormats": ["json", "pdf"],
    "premiumTraits": true,
    "customNames": true,
    "analytics": true,
    "prioritySupport": true,
    "apiAccess": false,
    "aiQuestions": true,
    "characterEdit": true,
    "bulkGeneration": false,
    "customTraits": false,
    "scientificMode": false,
    "whiteLabel": false,
    "betaAccess": false
}'),
('pro', 'Pro', 19.99, '{
    "dailySimulations": -1,
    "templates": 50,
    "traits": -1,
    "saveSlots": -1,
    "exportFormats": ["json", "pdf", "csv", "xml"],
    "premiumTraits": true,
    "customNames": true,
    "analytics": true,
    "prioritySupport": true,
    "apiAccess": true,
    "aiQuestions": true,
    "characterEdit": true,
    "bulkGeneration": true,
    "customTraits": true,
    "scientificMode": true,
    "whiteLabel": true,
    "betaAccess": true,
    "apiCallLimit": 10000
}') ON CONFLICT (plan_id) DO NOTHING;
