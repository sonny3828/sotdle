-- SOTDLE - REFONTE ARCHITECTURALE : STATISTIQUES GLOBALES ANONYMES
-- ==============================================================================
-- Suppression integrale des tables utilisateurs, sessions et leaderboards.
-- Creation de la table unique "global_stats" et des fonctions d'incrementation.
-- Strictement aucun emoji dans ce fichier SQL.
-- ==============================================================================

-- 1. SUPPRESSION DES ANCIENNES TABLES ET VUES (AUTH / SESSIONS / LEADERBOARD)
DROP VIEW IF EXISTS public.leaderboard_ranks CASCADE;
DROP TABLE IF EXISTS public.leaderboard CASCADE;
DROP TABLE IF EXISTS public.user_sessions CASCADE;
DROP TABLE IF EXISTS public.sessions CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.daily_solvers CASCADE;

-- 2. CREATION DE LA TABLE UNIQUE "global_stats"
CREATE TABLE IF NOT EXISTS public.global_stats (
    mode VARCHAR(50) PRIMARY KEY,
    games_played INTEGER NOT NULL DEFAULT 0,
    games_won INTEGER NOT NULL DEFAULT 0,
    total_completed BIGINT NOT NULL DEFAULT 0,
    games_today INTEGER NOT NULL DEFAULT 0,
    last_reset_date DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 3. INSERTION DES VALEURS INITIALES PAR MODE DE JEU
INSERT INTO public.global_stats (mode, games_played, games_won, total_completed, games_today, last_reset_date)
VALUES 
    ('classic', 0, 0, 0, 0, CURRENT_DATE),
    ('silhouette', 0, 0, 0, 0, CURRENT_DATE),
    ('sails', 0, 0, 0, 0, CURRENT_DATE),
    ('shanty', 0, 0, 0, 0, CURRENT_DATE)
ON CONFLICT (mode) DO NOTHING;

-- 4. SECURITE (ROW LEVEL SECURITY)
ALTER TABLE public.global_stats ENABLE ROW LEVEL SECURITY;

-- Politique de lecture publique ouverte a tous (anonyme et sans authentification)
DROP POLICY IF EXISTS "Public read global_stats" ON public.global_stats;
CREATE POLICY "Public read global_stats"
ON public.global_stats
FOR SELECT
TO anon, authenticated
USING (true);

-- 5. FONCTIONS RPC ATOMIQUES D'INCREMENTATION ANONYME

-- Incremente les parties commencees / jouees aujourd'hui
CREATE OR REPLACE FUNCTION public.increment_mode_start(target_mode TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    rec RECORD;
BEGIN
    IF target_mode NOT IN ('classic', 'silhouette', 'sails', 'shanty') THEN
        RETURN json_build_object('success', false, 'error', 'Mode invalide');
    END IF;

    -- Reinitialisation de minuit si la date a change
    UPDATE public.global_stats
    SET games_played = 0,
        games_won = 0,
        games_today = 0,
        last_reset_date = CURRENT_DATE
    WHERE mode = target_mode 
      AND last_reset_date < CURRENT_DATE;

    UPDATE public.global_stats
    SET games_played = games_played + 1,
        games_today = games_today + 1
    WHERE mode = target_mode
    RETURNING games_played, games_won, games_today, total_completed INTO rec;

    RETURN json_build_object(
        'success', true,
        'mode', target_mode,
        'games_played', rec.games_played,
        'games_won', rec.games_won
    );
END;
$$;

-- Incremente les parties gagnees / terminees
CREATE OR REPLACE FUNCTION public.increment_mode_finish(target_mode TEXT, is_won BOOLEAN DEFAULT TRUE)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    rec RECORD;
BEGIN
    IF target_mode NOT IN ('classic', 'silhouette', 'sails', 'shanty') THEN
        RETURN json_build_object('success', false, 'error', 'Mode invalide');
    END IF;

    -- Reinitialisation de minuit si la date a change
    UPDATE public.global_stats
    SET games_played = 0,
        games_won = 0,
        games_today = 0,
        last_reset_date = CURRENT_DATE
    WHERE mode = target_mode 
      AND last_reset_date < CURRENT_DATE;

    UPDATE public.global_stats
    SET games_won = CASE WHEN is_won THEN games_won + 1 ELSE games_won END,
        total_completed = CASE WHEN is_won THEN total_completed + 1 ELSE total_completed END
    WHERE mode = target_mode
    RETURNING games_played, games_won, games_today, total_completed INTO rec;

    RETURN json_build_object(
        'success', true,
        'mode', target_mode,
        'games_played', rec.games_played,
        'games_won', rec.games_won
    );
END;
$$;

-- Compatibilite retroactive avec l'ancien nom de fonction RPC
CREATE OR REPLACE FUNCTION public.increment_mode_stats(target_mode TEXT, is_completed BOOLEAN DEFAULT TRUE)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN public.increment_mode_finish(target_mode, is_completed);
END;
$$;
