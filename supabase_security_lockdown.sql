-- ============================================================
-- SOTDLE — VERROUILLAGE ET SÉCURISATION INTÉGRALE SUPABASE
-- À exécuter dans : Supabase Dashboard > SQL Editor > New Query > Run
-- ============================================================

-- 1. Nettoyer ABSOLUMENT TOUS les pseudos non conformes ou trop longs dans le classement
-- (Supprime les scripts, les chaînes de plus de 24 caractères injectées lors des tests, et les lignes de test)
DELETE FROM public.leaderboard
WHERE length(trim(pseudo)) < 2 
   OR length(trim(pseudo)) > 24
   OR pseudo !~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$'
   OR pseudo LIKE 'Capitaine Test%'
   OR pseudo = 'cleaned';

-- Nettoyer les éventuelles clés de test dans daily_solvers
DELETE FROM public.daily_solvers WHERE date = 'test_key';

-- Normaliser automatiquement les comptes Google / Discord qui avaient été enregistrés avec le rôle 'guest'
UPDATE public.leaderboard
SET auth_provider = 'google'
WHERE (avatar_url LIKE '%googleusercontent.com%' OR avatar_url LIKE '%google%')
  AND (auth_provider IS NULL OR auth_provider = 'guest');

UPDATE public.leaderboard
SET auth_provider = 'discord'
WHERE (avatar_url LIKE '%discordapp.com%' OR avatar_url LIKE '%discord.com%')
  AND (auth_provider IS NULL OR auth_provider = 'guest');

-- 2. Activer Row Level Security (RLS) sur toutes les tables
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_solvers ENABLE ROW LEVEL SECURITY;

-- 3. Créer un index d'unicité insensible à la casse pour les pseudos
-- Empêche de créer "Sonny SIMONE" si "sonny simone" existe déjà !
CREATE UNIQUE INDEX IF NOT EXISTS leaderboard_pseudo_lower_idx 
ON public.leaderboard (LOWER(TRIM(pseudo)));

-- 4. Contraintes physiques directes (CHECK) sur la table leaderboard
-- Bloque à 100% au niveau du moteur PostgreSQL toute tentative de bypasser le maxlength dans l'inspecteur d'éléments (F12) !
ALTER TABLE public.leaderboard 
DROP CONSTRAINT IF EXISTS leaderboard_pseudo_length_check;

ALTER TABLE public.leaderboard 
ADD CONSTRAINT leaderboard_pseudo_length_check 
CHECK (length(trim(pseudo)) >= 2 AND length(trim(pseudo)) <= 24);

ALTER TABLE public.leaderboard 
DROP CONSTRAINT IF EXISTS leaderboard_pseudo_chars_check;

ALTER TABLE public.leaderboard 
ADD CONSTRAINT leaderboard_pseudo_chars_check 
CHECK (pseudo ~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$');

-- 5. Supprimer DYNAMIQUEMENT toutes les anciennes politiques sur public.leaderboard
-- (Garantit qu'aucune ancienne règle permissive cachée avec USING (true) ne persiste sous un autre nom !)
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN 
    SELECT policyname 
    FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'leaderboard'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.leaderboard', pol.policyname);
  END LOOP;
END $$;

ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable read access for all users" ON public.daily_solvers;
DROP POLICY IF EXISTS "Enable all access for all users" ON public.daily_solvers;
DROP POLICY IF EXISTS "Allow public read daily_solvers" ON public.daily_solvers;
DROP POLICY IF EXISTS "Allow update daily_solvers" ON public.daily_solvers;
DROP POLICY IF EXISTS "Allow insert daily_solvers" ON public.daily_solvers;

-- ------------------------------------------------------------
-- TABLE "daily_solvers" (Compteurs journaliers et globaux)
-- ------------------------------------------------------------

-- A. Tout le monde peut LIRE les stats (pour afficher les compteurs sur le site)
CREATE POLICY "Allow public read daily_solvers"
ON public.daily_solvers
FOR SELECT
TO anon, authenticated
USING (true);

-- B. Fonction stockée sécurisée (RPC) pour incrémenter de +1
-- Empêche quiconque d'écraser un compteur avec une fausse valeur ou de tout supprimer
CREATE OR REPLACE FUNCTION public.increment_daily_solver(target_date TEXT)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_count integer;
BEGIN
  -- Validation stricte : max 50 car, uniquement alphanumérique et tirets
  IF length(target_date) > 50 OR target_date ~ '[^a-zA-Z0-9_\-]' THEN
    RAISE EXCEPTION 'Format de date ou de clé invalide';
  END IF;

  INSERT INTO public.daily_solvers (date, solvers_count)
  VALUES (target_date, 1)
  ON CONFLICT (date)
  DO UPDATE SET solvers_count = public.daily_solvers.solvers_count + 1
  RETURNING solvers_count INTO new_count;

  RETURN new_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_daily_solver(TEXT) TO anon, authenticated;

-- ------------------------------------------------------------
-- TABLE "leaderboard" (Classement des joueurs)
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- VUE PUBLIQUE SÉCURISÉE "leaderboard_public"
-- Expose uniquement les données de jeu publiques.
-- La colonne sensible "user_id" (UUID interne) est TOTALEMENT EXCLUE de cette vue.
-- Même si un utilisateur exécute select('*') dans la console F12, aucun user_id n'est renvoyé !
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW public.leaderboard_public AS
SELECT 
  id,
  pseudo,
  score,
  parties,
  victoires,
  streak,
  avatar_url,
  auth_provider,
  updated_at,
  (user_id = '5bfbf445-5f28-4a07-8c2e-6868dd3196c6') AS is_admin,
  (user_id IS NOT NULL AND auth_provider != 'guest') AS is_verified,
  (auth.uid() IS NOT NULL AND auth.uid() = user_id) AS is_you
FROM public.leaderboard;

-- Donner l'accès en lecture à la vue publique pour tout le monde (visiteurs + connectés)
GRANT SELECT ON public.leaderboard_public TO anon, authenticated;

-- ------------------------------------------------------------
-- TABLE "leaderboard" (Classement des joueurs - Table Brute)
-- ------------------------------------------------------------

-- A. VERROUILLAGE STRICT DU SELECT SUR LA TABLE BRUTE :
-- Empêche le dump des user_id sensibles dans la console F12 !
-- - Un utilisateur connecté ne peut SELECT QUE sa propre ligne (auth.uid() = user_id).
-- - Pour les invités (anon), seules les lignes invitées (où user_id est NULL) sont visibles.
-- Ainsi, AUCUN user_id de compte connecté n'est jamais divulgué à des tiers !
DROP POLICY IF EXISTS "Allow public read leaderboard" ON public.leaderboard;
DROP POLICY IF EXISTS "Allow read safe leaderboard rows" ON public.leaderboard;
DROP POLICY IF EXISTS "Allow authenticated read own leaderboard row" ON public.leaderboard;

CREATE POLICY "Allow read safe leaderboard rows"
ON public.leaderboard
FOR SELECT
TO anon, authenticated
USING (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR
  (user_id IS NULL)
);

-- B. AUCUNE politique DELETE :
-- La suppression par l'API Web est STRICTEMENT BLOQUÉE (erreur 403).
-- Seul l'administrateur dans le Dashboard Supabase peut supprimer des données.

-- C. Fonction SQL pour vérifier instantanément la disponibilité d'un pseudo
CREATE OR REPLACE FUNCTION public.is_pseudo_available(candidate_pseudo TEXT, requesting_user_id UUID DEFAULT NULL)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  existing_user_id UUID;
  caller_id UUID;
BEGIN
  -- Récupérer l'identifiant du demandeur (argument ou session active Supabase Auth)
  caller_id := COALESCE(requesting_user_id, auth.uid());

  SELECT user_id INTO existing_user_id
  FROM public.leaderboard
  WHERE LOWER(TRIM(pseudo)) = LOWER(TRIM(candidate_pseudo))
  LIMIT 1;

  -- Si non trouvé, le pseudo est 100% disponible
  IF NOT FOUND THEN
    RETURN TRUE;
  END IF;

  -- Si le pseudo appartient déjà au demandeur connecté, il a le droit de le garder
  IF caller_id IS NOT NULL AND existing_user_id = caller_id THEN
    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$;
GRANT EXECUTE ON FUNCTION public.is_pseudo_available(TEXT, UUID) TO anon, authenticated;

-- D. Joueurs connectés (Discord / Google) :
-- Ne peuvent insérer ou modifier QUE leur propre ligne (auth.uid() = user_id)
CREATE POLICY "Allow authenticated user insert own score"
ON public.leaderboard
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND length(trim(pseudo)) BETWEEN 2 AND 24
  AND pseudo ~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$'
  AND score >= 0 AND score <= 500000
);

CREATE POLICY "Allow authenticated user update own score"
ON public.leaderboard
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  OR (user_id IS NULL AND auth_provider = 'guest')
)
WITH CHECK (
  auth.uid() = user_id
  AND length(trim(pseudo)) BETWEEN 2 AND 24
  AND pseudo ~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$'
  AND score >= 0 AND score <= 500000
);

-- E. Joueurs Invités (Guest non connectés) :
-- 1. INSERTION : uniquement si user_id est null, pas de code bizarre, format strict
CREATE POLICY "Allow guest insert score"
ON public.leaderboard
FOR INSERT
TO anon
WITH CHECK (
  user_id IS NULL
  AND auth_provider = 'guest'
  AND length(trim(pseudo)) BETWEEN 2 AND 24
  AND pseudo ~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$'
  AND score >= 0 AND score <= 500000
  AND victoires <= parties
);

-- 2. MODIFICATION : un invité ne peut JAMAIS modifier la ligne d'un compte vérifié (user_id IS NOT NULL) !
CREATE POLICY "Allow guest update own score"
ON public.leaderboard
FOR UPDATE
TO anon
USING (
  user_id IS NULL
  AND auth_provider = 'guest'
)
WITH CHECK (
  user_id IS NULL
  AND auth_provider = 'guest'
  AND length(trim(pseudo)) BETWEEN 2 AND 24
  AND pseudo ~ '^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ\.]{2,24}$'
  AND score >= 0 AND score <= 500000
  AND victoires <= parties
);
