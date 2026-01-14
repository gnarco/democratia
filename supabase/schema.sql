-- =====================================================
-- DEMOCRAT-IA Database Schema
-- Exécuter ce script dans le SQL Editor de Supabase
-- =====================================================

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- Table: user_profiles (étend auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    nom TEXT,
    prenom TEXT,
    onboarding_complete BOOLEAN DEFAULT FALSE,
    questionnaire_level TEXT,
    gdpr_consent_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- =====================================================
-- Table: fundamental_values (les 7 valeurs)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.fundamental_values (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    titre TEXT NOT NULL,
    description TEXT NOT NULL,
    ordre INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- Table: user_values (valeurs acceptées par utilisateur)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.user_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    value_id INTEGER NOT NULL REFERENCES public.fundamental_values(id),
    accepted BOOLEAN NOT NULL DEFAULT FALSE,
    accepted_at TIMESTAMPTZ,
    UNIQUE(user_id, value_id)
);

CREATE INDEX IF NOT EXISTS idx_user_values_user ON public.user_values(user_id);

-- =====================================================
-- Table: budget_simulations
-- =====================================================
CREATE TABLE IF NOT EXISTS public.budget_simulations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,

    revenus JSONB NOT NULL DEFAULT '{
        "tva": 0,
        "impot_revenu": 0,
        "impot_societes": 0,
        "ticpe": 0,
        "autres_recettes": 0
    }',

    depenses JSONB NOT NULL DEFAULT '{
        "charge_dette": 0,
        "regalien": 0,
        "social": 0,
        "education": 0,
        "sante": 0,
        "ecologie": 0,
        "autres": 0
    }',

    total_revenus DECIMAL(12,2),
    total_depenses DECIMAL(12,2),
    solde DECIMAL(12,2),

    profil_ideologique JSONB,
    is_final BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_simulations_user ON public.budget_simulations(user_id);

-- =====================================================
-- Row Level Security (RLS)
-- =====================================================

-- Activer RLS sur toutes les tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fundamental_values ENABLE ROW LEVEL SECURITY;

-- Policies pour user_profiles
CREATE POLICY "Users can view own profile"
    ON public.user_profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.user_profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON public.user_profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Policies pour user_values
CREATE POLICY "Users can view own values"
    ON public.user_values FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own values"
    ON public.user_values FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own values"
    ON public.user_values FOR UPDATE
    USING (auth.uid() = user_id);

-- Policies pour budget_simulations
CREATE POLICY "Users can view own simulations"
    ON public.budget_simulations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own simulations"
    ON public.budget_simulations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own simulations"
    ON public.budget_simulations FOR UPDATE
    USING (auth.uid() = user_id);

-- Policies pour fundamental_values (lecture publique)
CREATE POLICY "Anyone can read values"
    ON public.fundamental_values FOR SELECT
    USING (TRUE);

-- =====================================================
-- Trigger pour créer le profil automatiquement
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Créer le trigger (supprimer s'il existe déjà)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- Données initiales: Les 7 valeurs fondamentales
-- =====================================================
INSERT INTO public.fundamental_values (code, titre, description, ordre) VALUES
('democratie', 'Principes démocratiques', 'Respecter les principes de la démocratie (participation, liberté, égalité, droits fondamentaux) et de l''application de la loi.', 1),
('republique', 'Valeurs républicaines', 'Reconnaître les valeurs de la République Française (laïque, indivisible et représentative), exiger son respect, son exemplarité et l''efficience de ses représentants.', 2),
('droits_humains', 'Droits de l''Homme et de la Femme', 'Reconnaître la Déclaration des Droits de l''Homme et de la Femme comme fondement de notre société.', 3),
('budget_equilibre', 'Budget équilibré', 'Accepter le principe obligatoire d''un Budget équilibré (hors investissements structurels).', 4),
('environnement', 'Responsabilité environnementale', 'Reconnaître la pression humaine sur l''environnement et la nécessité d''agir.', 5),
('europe', 'Construction européenne', 'Reconnaître la participation de la France dans la construction européenne.', 6),
('travail', 'Valeur du travail', 'Reconnaître le travail comme valeur fondamentale de vie et de constitution personnelle, de richesse et de retraite.', 7)
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- Fin du script
-- =====================================================
