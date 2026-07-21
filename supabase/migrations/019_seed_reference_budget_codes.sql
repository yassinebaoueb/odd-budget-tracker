-- Migration: 019_seed_reference_budget_codes
-- Description: Ensure the mapping module has baseline budget codes available in Supabase.
-- Module: M4 (Budget Code Management)

INSERT INTO budget_codes (code, title_fr, description, category, line_type, is_active)
VALUES
  ('231', 'Amenagement des espaces verts', 'Depenses liees aux jardins, parcs urbains et espaces publics verts.', 'Environnement', 'investment', TRUE),
  ('245', 'Gestion des dechets', 'Collecte, transport et traitement des dechets municipaux.', 'Proprete', 'expense', TRUE),
  ('310', 'Depenses energetiques', 'Consommation energetique des equipements et batiments communaux.', 'Energie', 'expense', FALSE),
  ('220', 'Entretien des etablissements educatifs', 'Maintenance des ecoles, clubs et espaces educatifs municipaux.', 'Education', 'investment', TRUE),
  ('120', 'Taxes et recettes locales', 'Recettes fiscales et revenus directs de la commune.', 'Fiscalite', 'revenue', TRUE)
ON CONFLICT (code) DO UPDATE SET
  title_fr = EXCLUDED.title_fr,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  line_type = EXCLUDED.line_type,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();
