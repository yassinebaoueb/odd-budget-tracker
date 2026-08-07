/* eslint-disable */
// @ts-nocheck
'use client';
import { useEffect, useRef } from 'react';

/* ODD Budget — landing page (design ported from HTML prototype).
   Assets expected in /public: logo.png, dashboard-map.png, tunisia-map.js
   d3 + topojson are loaded from CDN at runtime for the interactive map. */

const HTML = `<div id="odd-root" style="--accent:#e30613; font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif; color:#0f172a; background:#f6faff; overflow-x:hidden; position:relative;">

  <!-- living network background -->
  <canvas data-bg aria-hidden="true" style="position:fixed; inset:0; width:100%; height:100%; z-index:0; pointer-events:none;"></canvas>

  <!-- scroll progress -->
  <div style="position:fixed; top:0; left:0; right:0; height:3px; z-index:60; pointer-events:none;">
    <div data-progress style="height:100%; width:0%; background:linear-gradient(90deg,#005596,#0e7490 55%,var(--accent,#e30613)); box-shadow:0 0 12px rgba(0,85,150,0.4);"></div>
  </div>

  <!-- HEADER -->
  <header data-header style="position:fixed; top:0; left:0; right:0; z-index:50; height:72px; transition:background 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease; border-bottom:1px solid rgba(226,232,240,0);">
    <div style="max-width:1200px; margin:0 auto; height:100%; padding:0 24px; display:flex; align-items:center; justify-content:space-between; gap:24px;">
      <a href="#accueil" style="display:flex; align-items:center; gap:12px;">
        <img src="/logo.png" alt="ODD Budget" style="height:46px; width:46px; object-fit:contain; display:block;">
        <span style="font-family:'Outfit',sans-serif; font-weight:900; font-size:19px; line-height:0.98; color:#005596; letter-spacing:-0.01em;">ODD<br>Budget</span>
      </a>
      <nav style="display:flex; align-items:center; gap:34px; font-size:14px; font-weight:700; color:#334155;">
        <a href="#accueil" style="color:inherit;">Accueil</a>
        <a href="#modules" style="color:inherit;">Modules</a>
        <a href="#processus" style="color:inherit;">Processus</a>
        <a href="#roles" style="color:inherit;">Rôles</a>
      </nav>
      <div style="display:flex; align-items:center; gap:12px;">
        <span style="display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 12px; border:1px solid #e2e8f0; border-radius:999px; font-size:12px; font-weight:800; color:#475569; background:rgba(255,255,255,0.6);">FR</span>
        <a href="/login" style="display:inline-flex; align-items:center; height:40px; padding:0 18px; border:1px solid #cbd5e1; border-radius:999px; font-size:13px; font-weight:800; color:#0f172a; background:rgba(255,255,255,0.7);">Se connecter</a>
        <a href="/register" data-magnetic style="display:inline-flex; align-items:center; height:40px; padding:0 20px; border-radius:999px; font-size:13px; font-weight:800; color:#ffffff; background:#005596; box-shadow:0 10px 24px rgba(0,85,150,0.28);">Créer un compte</a>
      </div>
    </div>
  </header>

  <!-- HERO -->
  <section id="accueil" style="position:relative; z-index:1; overflow:hidden; padding:116px 24px 72px; scroll-margin-top:80px; min-height:100vh; display:flex; flex-direction:column; justify-content:center;">
    <div style="position:absolute; inset:0; background:linear-gradient(115deg, rgba(246,250,255,0.74) 0%, rgba(240,247,255,0.46) 46%, rgba(232,243,255,0.12) 100%);"></div>
    <div style="position:absolute; top:-120px; left:-80px; width:420px; height:420px; border-radius:999px; background:rgba(199,225,255,0.55); filter:blur(90px);"></div>
    <div style="position:absolute; bottom:-140px; right:-60px; width:460px; height:460px; border-radius:999px; background:rgba(216,235,255,0.5); filter:blur(100px);"></div>

    <div style="position:relative; z-index:2; width:100%; max-width:1200px; margin:0 auto; display:grid; grid-template-columns:minmax(0,1.05fr) minmax(0,0.95fr); gap:clamp(32px,5vw,72px); align-items:center;" data-grid2 x="">
      <div>
        <h1 data-reveal data-reveal-delay="0.08" style="font-family:'Sora',sans-serif; margin:0; font-size:clamp(34px,3.4vw,50px); line-height:1.1; font-weight:800; letter-spacing:-0.035em; color:#0b1b2b; text-wrap:balance;">
          Vos budgets municipaux deviennent lisibles, mesurables et comparables.
        </h1>
        <p data-reveal data-reveal-delay="0.16" style="margin:20px 0 0; max-width:520px; font-size:17px; line-height:1.65; color:#475569;">
          ODD Budget transforme les données budgétaires des municipalités tunisiennes en indicateurs ODD, tableaux de bord, cartes et rapports utiles à la décision locale.
        </p>
        <div data-reveal data-reveal-delay="0.24" style="margin-top:30px; display:flex; flex-wrap:wrap; gap:14px;">
          <a href="/register" data-magnetic style="display:inline-flex; align-items:center; gap:10px; height:54px; padding:0 28px; border-radius:999px; font-size:15px; font-weight:800; color:#ffffff; background:#005596; box-shadow:0 18px 40px rgba(0,85,150,0.32);">
            Commencer l'analyse
            <span style="display:inline-block;">&#8594;</span>
          </a>
          <a href="/login" style="display:inline-flex; align-items:center; height:54px; padding:0 26px; border-radius:999px; font-size:15px; font-weight:800; color:#0f172a; background:rgba(255,255,255,0.75); border:1px solid #cbd5e1; transition:background 0.2s ease, border-color 0.2s ease;">
            Se connecter
          </a>
        </div>
        <div data-reveal data-reveal-delay="0.32" style="margin-top:32px; display:flex; flex-wrap:wrap; align-items:center; gap:18px; color:#64748b; font-size:13px; font-weight:700;">
          <div style="display:flex; align-items:center; gap:9px;"><span style="width:8px;height:8px;border-radius:999px;background:#16a34a;"></span>Données officielles</div>
          <div style="width:1px; height:18px; background:#cbd5e1;"></div>
          <div style="display:flex; align-items:center; gap:9px;"><span style="width:8px;height:8px;border-radius:999px;background:#005596;"></span>17 ODD suivis</div>
          <div style="width:1px; height:18px; background:#cbd5e1;"></div>
          <div style="display:flex; align-items:center; gap:9px;"><span style="width:8px;height:8px;border-radius:999px;background:var(--accent,#e30613);"></span>Accès sécurisé</div>
        </div>
      </div>

      <div data-reveal="scale" data-reveal-delay="0.2" style="position:relative;">
        <tunisia-map style="display:block;width:100%;min-height:460px"></tunisia-map>
        <div style="margin-top:10px; display:flex; align-items:center; justify-content:space-between; gap:16px; font-size:12px; font-weight:700; color:#64748b;">
          <span>Alignement ODD par gouvernorat</span>
          <span style="display:inline-flex; align-items:center; gap:8px;">
            <span>50%</span>
            <span style="width:76px; height:6px; border-radius:999px; background:linear-gradient(90deg,#6482aa,#005596,#0e7490);"></span>
            <span>75%</span>
          </span>
        </div>
      </div>

    </div>

    <div style="position:relative; z-index:2; margin-top:48px; display:flex; justify-content:center;">
      <div style="width:26px; height:42px; border:2px solid rgba(15,23,42,0.28); border-radius:16px; display:flex; justify-content:center; padding-top:8px;">
        <span style="width:4px; height:9px; border-radius:999px; background:#005596; animation:cueDot 1.7s ease-in-out infinite;"></span>
      </div>
    </div>
  </section>

  <!-- STATS -->
  <section style="padding:0 24px; position:relative; z-index:1;">
    <div data-reveal style="max-width:1120px; margin:-36px auto 0; position:relative; z-index:3; display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); border:1px solid #e2e8f0; border-radius:22px; background:#ffffff; box-shadow:0 26px 60px rgba(15,23,42,0.08); overflow:hidden;">
      <div style="padding:30px 26px; border-right:1px solid #eef2f7;">
        <p style="margin:0; font-family:'Outfit',sans-serif; font-size:40px; font-weight:900; color:#005596; letter-spacing:-0.02em;"><span data-count="350" data-suffix="+">350+</span></p>
        <p style="margin:8px 0 0; font-size:13px; font-weight:700; color:#64748b;">Municipalités couvertes</p>
      </div>
      <div style="padding:30px 26px; border-right:1px solid #eef2f7;">
        <p style="margin:0; font-family:'Outfit',sans-serif; font-size:40px; font-weight:900; color:#0e7490; letter-spacing:-0.02em;"><span data-count="17">17</span></p>
        <p style="margin:8px 0 0; font-size:13px; font-weight:700; color:#64748b;">Objectifs de développement durable</p>
      </div>
      <div style="padding:30px 26px; border-right:1px solid #eef2f7;">
        <p style="margin:0; font-family:'Outfit',sans-serif; font-size:40px; font-weight:900; color:#1d4ed8; letter-spacing:-0.02em;"><span data-count="24">24</span></p>
        <p style="margin:8px 0 0; font-size:13px; font-weight:700; color:#64748b;">Gouvernorats analysés</p>
      </div>
      <div style="padding:30px 26px;">
        <p style="margin:0; font-family:'Outfit',sans-serif; font-size:40px; font-weight:900; color:#0b1b2b; letter-spacing:-0.02em;"><span data-count="68" data-suffix="%">68%</span></p>
        <p style="margin:8px 0 0; font-size:13px; font-weight:700; color:#64748b;">Alignement budgétaire moyen</p>
      </div>
    </div>
  </section>

  <!-- ODD GRID (moved up for early SDG context) -->
  <section style="position:relative; z-index:1; padding:clamp(72px,8vw,100px) 24px; background:rgba(244,248,255,0.55);">
    <div style="max-width:1120px; margin:0 auto;">
      <div data-reveal style="text-align:center; max-width:660px; margin:0 auto;">
        <p style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#005596;">Les 17 objectifs</p>
        <h2 style="font-family:'Outfit',sans-serif; margin:14px 0 0; font-size:clamp(30px,3.6vw,44px); line-height:1.06; font-weight:900; letter-spacing:-0.02em; color:#0b1b2b;">Chaque dinar relié à un objectif de développement durable.</h2>
      </div>
      <div data-reveal data-reveal-delay="0.1" data-odd-grid style="margin-top:44px; display:grid; grid-template-columns:repeat(auto-fit,minmax(112px,1fr)); gap:12px;">
      </div>
    </div>
  </section>

  <!-- MODULES -->
  <section id="modules" style="position:relative; z-index:1; padding:clamp(88px,10vw,116px) 24px; scroll-margin-top:80px; overflow:hidden;">
    <img src="/features-bg.png" alt="" aria-hidden="true" style="position:absolute; top:0; right:0; width:640px; max-width:55%; opacity:0.5; pointer-events:none; -webkit-mask-image:linear-gradient(to left, #000, transparent); mask-image:linear-gradient(to left, #000, transparent);">
    <div style="position:relative; max-width:1200px; margin:0 auto;">
      <div data-reveal style="max-width:720px;">
        <p style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#005596;">Modules de la plateforme</p>
        <h2 style="font-family:'Outfit',sans-serif; margin:14px 0 0; font-size:clamp(32px,4vw,46px); line-height:1.05; font-weight:900; letter-spacing:-0.02em; color:#0b1b2b;">Un module par étape du parcours d'analyse.</h2>
        <p style="margin:16px 0 0; font-size:17px; line-height:1.6; color:#475569;">Survolez un module pour faire évoluer l'aperçu : chiffres clés, détails et accent couleur s'ajustent en temps réel.</p>
      </div>

      <div style="margin-top:46px; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,0.94fr); gap:28px; align-items:stretch;" data-grid2 x="">
        <div data-reveal="left" data-module-list style="display:flex; flex-direction:column; gap:10px;">
          <button type="button" data-module data-color="#005596" data-eyebrow="Données" data-title="Import Excel" data-metric="1&#8239;248" data-metriclabel="lignes budgétaires" data-desc="Importer, contrôler et nettoyer les fichiers budgétaires municipaux avant analyse." data-details="Détection des colonnes|Contrôle des montants|Historique des imports" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Données</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Import Excel</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#005596;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M8 10l4 4 4-4"/><path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Importer, contrôler et nettoyer les fichiers budgétaires municipaux.</p>
          </button>

          <button type="button" data-module data-color="#0e7490" data-eyebrow="Moteur ODD" data-title="Mapping ODD" data-metric="17" data-metriclabel="objectifs suivis" data-desc="Relier les codes budgétaires aux Objectifs de Développement Durable avec justification." data-details="Poids par ODD|Signe positif ou négatif|Validation du mapping" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Moteur ODD</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Mapping ODD</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#0e7490;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Relier les codes budgétaires aux 17 objectifs avec justification.</p>
          </button>

          <button type="button" data-module data-color="#1d4ed8" data-eyebrow="Indicateurs" data-title="Analyse" data-metric="68%" data-metriclabel="alignement calculé" data-desc="Calculer les scores, suivre l'évolution et comparer les priorités budgétaires." data-details="Scores automatiques|Tendances annuelles|Répartition par objectif" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Indicateurs</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Analyse</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#1d4ed8;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 20v-6"/><path d="M11 20V7"/><path d="M16 20v-9"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Calculer les scores, suivre l'évolution et comparer les priorités.</p>
          </button>

          <button type="button" data-module data-color="#7c3aed" data-eyebrow="Territoires" data-title="Cartographie" data-metric="24" data-metriclabel="gouvernorats" data-desc="Visualiser les résultats par municipalité, gouvernorat et priorité locale." data-details="Vue territoriale|Comparaisons locales|Lecture citoyenne" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Territoires</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Cartographie</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#7c3aed;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="9" r="2.2"/><circle cx="10" cy="18" r="2.2"/><path d="M7.7 8 16 9"/><path d="M7.3 8.6 9 15.8"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Visualiser les résultats par municipalité et gouvernorat.</p>
          </button>

          <button type="button" data-module data-color="#b91c1c" data-eyebrow="Exports" data-title="Rapports" data-metric="PDF" data-metriclabel="synthèses" data-desc="Produire des rapports clairs pour la décision, le suivi et la communication." data-details="Exports propres|Synthèses décideurs|Traçabilité" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Exports</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Rapports</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#b91c1c;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6"/><path d="M9.5 14.5 12 17l2.5-2.5"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Produire des rapports clairs pour la décision et le suivi.</p>
          </button>

          <button type="button" data-module data-color="#334155" data-eyebrow="Gouvernance" data-title="Rôles" data-metric="4" data-metriclabel="espaces utilisateurs" data-desc="Adapter l'expérience aux administrateurs, analystes, décideurs et citoyens." data-details="Accès séparés|Permissions|Parcours dédiés" style="text-align:left; cursor:pointer; border:1px solid transparent; border-radius:18px; background:transparent; padding:18px 20px; transition:background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
              <div><p style="margin:0; font-size:11px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#005596;">Gouvernance</p><h3 style="font-family:'Outfit',sans-serif; margin:4px 0 0; font-size:19px; font-weight:800; color:#0b1b2b;">Rôles</h3></div>
              <span data-mod-badge style="width:44px; height:44px; border-radius:13px; display:grid; place-items:center; color:#ffffff; background:#334155;"><span data-mod-icon><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span></span>
            </div>
            <p style="margin:10px 0 0; font-size:13px; line-height:1.5; color:#64748b;">Adapter l'expérience à chaque type d'utilisateur.</p>
          </button>
        </div>

        <div data-reveal="right" data-preview style="position:relative; overflow:hidden; border-radius:28px; padding:34px; color:#ffffff; background:linear-gradient(150deg,#005596,#005596e6); box-shadow:0 34px 70px rgba(0,85,150,0.4); min-height:440px; align-self:stretch; transition:background 0.5s ease, box-shadow 0.5s ease;">
          <div style="position:absolute; top:-80px; right:-70px; width:240px; height:240px; border-radius:999px; background:rgba(255,255,255,0.1);"></div>
          <div style="position:absolute; bottom:-70px; left:40px; width:170px; height:170px; border-radius:999px; background:rgba(255,255,255,0.08);"></div>
          <div style="position:relative; z-index:2;">
            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:18px;">
              <div>
                <p data-p-eyebrow style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.75);">Données</p>
                <h3 data-p-title style="font-family:'Outfit',sans-serif; margin:10px 0 0; font-size:34px; font-weight:900; letter-spacing:-0.02em;">Import Excel</h3>
                <p data-p-desc style="margin:16px 0 0; max-width:420px; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.85);">Importer, contrôler et nettoyer les fichiers budgétaires municipaux avant analyse.</p>
              </div>
              <span data-p-icon style="flex-shrink:0; width:52px; height:52px; display:grid; place-items:center; color:#ffffff;"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M8 10l4 4 4-4"/><path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/></svg></span>
            </div>

            <div style="margin-top:36px; display:grid; grid-template-columns:0.5fr 1fr; gap:26px; align-items:center;">
              <div>
                <p data-p-metric style="margin:0; font-family:'Outfit',sans-serif; font-size:48px; font-weight:900; line-height:1;">1&#8239;248</p>
                <p data-p-metriclabel style="margin:8px 0 0; font-size:13px; font-weight:800; color:rgba(255,255,255,0.75);">lignes budgétaires</p>
              </div>
              <div style="display:flex; flex-direction:column; gap:16px;">
                <div data-detail-row>
                  <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; font-weight:800; color:rgba(255,255,255,0.9); margin-bottom:7px;"><span data-d-label>Détection des colonnes</span><span data-d-pct>84%</span></div>
                  <div style="height:8px; border-radius:999px; background:rgba(255,255,255,0.16);"><div data-d-bar style="height:100%; width:84%; border-radius:999px; background:#ffffff; transition:width 0.9s cubic-bezier(0.22,0.68,0.24,1);"></div></div>
                </div>
                <div data-detail-row>
                  <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; font-weight:800; color:rgba(255,255,255,0.9); margin-bottom:7px;"><span data-d-label>Contrôle des montants</span><span data-d-pct>62%</span></div>
                  <div style="height:8px; border-radius:999px; background:rgba(255,255,255,0.16);"><div data-d-bar style="height:100%; width:62%; border-radius:999px; background:#ffffff; transition:width 0.9s cubic-bezier(0.22,0.68,0.24,1);"></div></div>
                </div>
                <div data-detail-row>
                  <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; font-weight:800; color:rgba(255,255,255,0.9); margin-bottom:7px;"><span data-d-label>Historique des imports</span><span data-d-pct>46%</span></div>
                  <div style="height:8px; border-radius:999px; background:rgba(255,255,255,0.16);"><div data-d-bar style="height:100%; width:46%; border-radius:999px; background:#ffffff; transition:width 0.9s cubic-bezier(0.22,0.68,0.24,1);"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- PRODUCT PREVIEW (moved after modules for logical flow) -->
  <section style="position:relative; z-index:1; padding:clamp(88px,10vw,120px) 24px 0;">
    <div style="max-width:1120px; margin:0 auto;">
      <div data-reveal style="text-align:center; max-width:680px; margin:0 auto;">
        <p style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#005596;">Aperçu de la plateforme</p>
        <h2 style="font-family:'Outfit',sans-serif; margin:14px 0 0; font-size:clamp(30px,3.6vw,44px); line-height:1.06; font-weight:900; letter-spacing:-0.02em; color:#0b1b2b;">Toute la lecture budgétaire, en un seul tableau de bord.</h2>
      </div>
      <div data-reveal="scale" data-reveal-delay="0.12" style="margin-top:44px; border-radius:20px; overflow:hidden; border:1px solid #dbe7f4; background:#ffffff; box-shadow:0 40px 90px rgba(15,23,42,0.14);">
        <div style="display:flex; align-items:center; gap:8px; padding:13px 18px; border-bottom:1px solid #eef2f7; background:#f8fbff;">
          <span style="width:12px; height:12px; border-radius:999px; background:#e2e8f0;"></span>
          <span style="width:12px; height:12px; border-radius:999px; background:#e2e8f0;"></span>
          <span style="width:12px; height:12px; border-radius:999px; background:#e2e8f0;"></span>
          <span style="margin-left:16px; flex:1; max-width:420px; height:26px; border-radius:999px; background:#eef4fb; display:flex; align-items:center; padding:0 14px; font-size:12px; font-weight:700; color:#94a3b8;">app.oddbudget.tn/tableau-de-bord</span>
        </div>
        <div style="display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.35fr); gap:0;" data-grid2>
          <div style="padding:clamp(24px,3vw,38px); border-right:1px solid #eef2f7;">
            <p style="margin:0; font-size:12px; font-weight:900; letter-spacing:0.08em; text-transform:uppercase; color:#94a3b8;">Alignement ODD global</p>
            <p style="margin:10px 0 0; font-family:'Outfit',sans-serif; font-size:clamp(40px,5vw,58px); font-weight:900; line-height:1; color:#005596;">68<span style="font-size:0.5em;">%</span></p>
            <p style="margin:8px 0 0; font-size:13px; font-weight:700; color:#16a34a;">▲ +6 pts vs. exercice précédent</p>
            <div style="margin-top:26px; display:flex; flex-direction:column; gap:16px;">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#475569; margin-bottom:7px;"><span>ODD 11 · Villes durables</span><span>81%</span></div>
                <div style="height:8px; border-radius:999px; background:#eef2f7;"><div style="height:100%; width:81%; border-radius:999px; background:#f99d26;"></div></div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#475569; margin-bottom:7px;"><span>ODD 6 · Eau propre</span><span>64%</span></div>
                <div style="height:8px; border-radius:999px; background:#eef2f7;"><div style="height:100%; width:64%; border-radius:999px; background:#26bde2;"></div></div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#475569; margin-bottom:7px;"><span>ODD 4 · Éducation</span><span>52%</span></div>
                <div style="height:8px; border-radius:999px; background:#eef2f7;"><div style="height:100%; width:52%; border-radius:999px; background:#c5192d;"></div></div>
              </div>
            </div>
          </div>
          <div style="position:relative; background:linear-gradient(160deg,#f8fbff,#eef4fb); display:grid; place-items:center; padding:20px; min-height:300px;">
            <img src="/dashboard-map.png" alt="Carte des municipalités tunisiennes" style="max-height:420px; max-width:100%; object-fit:contain; filter:drop-shadow(0 20px 40px rgba(0,85,150,0.18));">
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- PROCESS -->
  <section id="processus" style="position:relative; z-index:1; padding:clamp(88px,10vw,116px) 24px; scroll-margin-top:80px; background:#00305a; color:#ffffff; overflow:hidden;">
    <div aria-hidden="true" style="position:absolute; top:0; left:0; right:0; height:140px; background:linear-gradient(to bottom, #f6faff, rgba(0,48,90,0)); z-index:1; pointer-events:none;"></div>
    <div aria-hidden="true" style="position:absolute; bottom:0; left:0; right:0; height:140px; background:linear-gradient(to top, rgba(244,248,255,0.9), rgba(0,48,90,0)); z-index:1; pointer-events:none;"></div>
    <img src="/process-bg.png" alt="" aria-hidden="true" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0.16; pointer-events:none; mix-blend-mode:screen;">
    <div style="position:absolute; top:-140px; right:-100px; width:480px; height:480px; border-radius:999px; background:rgba(14,116,144,0.35); filter:blur(120px);"></div>
    <div style="position:relative; z-index:2; max-width:1200px; margin:0 auto; display:grid; grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr); gap:clamp(36px,5vw,64px); align-items:start;" data-grid2 x="">
      <div data-reveal="left" style="position:sticky; top:110px;">
        <p style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#7cc4ff;">Processus</p>
        <h2 style="font-family:'Outfit',sans-serif; margin:14px 0 0; font-size:clamp(32px,4vw,46px); line-height:1.05; font-weight:900; letter-spacing:-0.02em;">Une expérience qui accompagne l'analyse.</h2>
        <p style="margin:18px 0 0; font-size:17px; line-height:1.65; color:rgba(255,255,255,0.72);">Le parcours guide les équipes depuis l'import jusqu'aux rapports, avec un suivi clair de chaque étape.</p>
      </div>
      <div style="display:flex; flex-direction:column;">
        <div data-reveal data-reveal-delay="0" style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid rgba(255,255,255,0.14);">
          <span style="width:52px; height:52px; border-radius:15px; background:#ffffff; color:#00305a; display:grid; place-items:center; font-family:'Outfit',sans-serif; font-size:18px; font-weight:900;">01</span>
          <div><h3 style="font-family:'Outfit',sans-serif; margin:6px 0 0; font-size:22px; font-weight:800;">Importer les données</h3><p style="margin:8px 0 0; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.72);">Réception et préparation des fichiers budgétaires municipaux.</p></div>
        </div>
        <div data-reveal data-reveal-delay="0.06" style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid rgba(255,255,255,0.14);">
          <span style="width:52px; height:52px; border-radius:15px; background:#ffffff; color:#00305a; display:grid; place-items:center; font-family:'Outfit',sans-serif; font-size:18px; font-weight:900;">02</span>
          <div><h3 style="font-family:'Outfit',sans-serif; margin:6px 0 0; font-size:22px; font-weight:800;">Vérifier les référentiels</h3><p style="margin:8px 0 0; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.72);">Contrôle des codes, des montants et des référentiels budgétaires.</p></div>
        </div>
        <div data-reveal data-reveal-delay="0.12" style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid rgba(255,255,255,0.14);">
          <span style="width:52px; height:52px; border-radius:15px; background:#ffffff; color:#00305a; display:grid; place-items:center; font-family:'Outfit',sans-serif; font-size:18px; font-weight:900;">03</span>
          <div><h3 style="font-family:'Outfit',sans-serif; margin:6px 0 0; font-size:22px; font-weight:800;">Mapper les codes aux ODD</h3><p style="margin:8px 0 0; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.72);">Association documentée avec les Objectifs de Développement Durable.</p></div>
        </div>
        <div data-reveal data-reveal-delay="0.18" style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid rgba(255,255,255,0.14);">
          <span style="width:52px; height:52px; border-radius:15px; background:#ffffff; color:#00305a; display:grid; place-items:center; font-family:'Outfit',sans-serif; font-size:18px; font-weight:900;">04</span>
          <div><h3 style="font-family:'Outfit',sans-serif; margin:6px 0 0; font-size:22px; font-weight:800;">Calculer les indicateurs</h3><p style="margin:8px 0 0; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.72);">Production des scores, des tendances et des répartitions par objectif.</p></div>
        </div>
        <div data-reveal data-reveal-delay="0.24" style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid rgba(255,255,255,0.14); border-bottom:1px solid rgba(255,255,255,0.14);">
          <span style="width:52px; height:52px; border-radius:15px; color:#00305A; display:grid; place-items:center; font-family:'Outfit',sans-serif; font-size:18px; font-weight:900; background-color:#FFFFFF;">05</span>
          <div><h3 style="font-family:'Outfit',sans-serif; margin:6px 0 0; font-size:22px; font-weight:800;">Partager les résultats</h3><p style="margin:8px 0 0; font-size:15px; line-height:1.6; color:rgba(255,255,255,0.72);">Restitution sous forme de tableaux de bord et de rapports publics.</p></div>
        </div>
      </div>
    </div>
  </section>

  <!-- ROLES -->
  <section id="roles" style="position:relative; z-index:1; padding:clamp(88px,10vw,116px) 24px; scroll-margin-top:80px; background:rgba(244,248,255,0.55);">
    <div style="max-width:1200px; margin:0 auto;">
      <div data-reveal style="max-width:720px;">
        <p style="margin:0; font-size:13px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#005596;">Rôles</p>
        <h2 style="font-family:'Outfit',sans-serif; margin:14px 0 0; font-size:clamp(32px,4vw,46px); line-height:1.05; font-weight:900; letter-spacing:-0.02em; color:#0b1b2b;">Des espaces adaptés aux responsabilités.</h2>
      </div>
      <div style="margin-top:44px; display:grid; grid-template-columns:repeat(auto-fit,minmax(238px,1fr)); gap:20px;">
        <div data-reveal data-reveal-delay="0" data-lift style="display:flex; flex-direction:column; gap:16px; padding:26px; border:1px solid #dbe7f4; border-radius:22px; background:#ffffff; box-shadow:0 14px 34px rgba(15,23,42,0.05); transition:transform 0.35s cubic-bezier(0.22,0.68,0.24,1), box-shadow 0.35s ease, border-color 0.35s ease;">
          <span style="width:48px; height:48px; border-radius:14px; background:#eff6ff; color:#005596; display:grid; place-items:center;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span>
          <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:20px; font-weight:850; color:#0b1b2b;">Administrateur</h3>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#64748b;">Gestion des utilisateurs, des rôles, des référentiels et des validations.</p>
        </div>
        <div data-reveal data-reveal-delay="0.07" data-lift style="display:flex; flex-direction:column; gap:16px; padding:26px; border:1px solid #dbe7f4; border-radius:22px; background:#ffffff; box-shadow:0 14px 34px rgba(15,23,42,0.05); transition:transform 0.35s cubic-bezier(0.22,0.68,0.24,1), box-shadow 0.35s ease, border-color 0.35s ease;">
          <span style="width:48px; height:48px; border-radius:14px; background:#eff6ff; color:#005596; display:grid; place-items:center;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 20v-6"/><path d="M11 20V7"/><path d="M16 20v-9"/></svg></span>
          <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:20px; font-weight:850; color:#0b1b2b;">Analyste</h3>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#64748b;">Imports, nettoyage, mapping ODD, calculs et préparation des rapports.</p>
        </div>
        <div data-reveal data-reveal-delay="0.14" data-lift style="display:flex; flex-direction:column; gap:16px; padding:26px; border:1px solid #dbe7f4; border-radius:22px; background:#ffffff; box-shadow:0 14px 34px rgba(15,23,42,0.05); transition:transform 0.35s cubic-bezier(0.22,0.68,0.24,1), box-shadow 0.35s ease, border-color 0.35s ease;">
          <span style="width:48px; height:48px; border-radius:14px; background:#eff6ff; color:#005596; display:grid; place-items:center;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3.5-4 3 2.5L20 7"/></svg></span>
          <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:20px; font-weight:850; color:#0b1b2b;">Décideur local</h3>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#64748b;">Lecture stratégique des priorités budgétaires et suivi des indicateurs.</p>
        </div>
        <div data-reveal data-reveal-delay="0.21" data-lift style="display:flex; flex-direction:column; gap:16px; padding:26px; border:1px solid #dbe7f4; border-radius:22px; background:#ffffff; box-shadow:0 14px 34px rgba(15,23,42,0.05); transition:transform 0.35s cubic-bezier(0.22,0.68,0.24,1), box-shadow 0.35s ease, border-color 0.35s ease;">
          <span style="width:48px; height:48px; border-radius:14px; background:#eff6ff; color:#005596; display:grid; place-items:center;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/></svg></span>
          <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:20px; font-weight:850; color:#0b1b2b;">Citoyen</h3>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#64748b;">Consultation publique simplifiée des résultats et engagements municipaux.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- TESTIMONIAL + PARTNERS -->
  <section style="position:relative; z-index:1; padding:clamp(88px,10vw,116px) 24px 0;">
    <div style="max-width:1120px; margin:0 auto;">
      <div data-reveal="scale" style="position:relative; overflow:hidden; border-radius:28px; border:1px solid #dbe7f4; background:#ffffff; box-shadow:0 30px 70px rgba(15,23,42,0.08); padding:clamp(32px,5vw,56px);">
        <span aria-hidden="true" style="position:absolute; top:8px; left:36px; font-family:'Sora',sans-serif; font-size:160px; line-height:1; font-weight:800; color:rgba(0,85,150,0.06);">&#8220;</span>
        <div style="position:relative; z-index:2; max-width:820px; margin:0 auto; text-align:center;">
          <p style="margin:0; font-family:'Sora',sans-serif; font-size:clamp(20px,2.4vw,28px); line-height:1.45; font-weight:700; color:#0b1b2b; text-wrap:balance;">Pour la première fois, notre conseil municipal lit son budget à travers les ODD. Les priorités deviennent évidentes, et les débats reposent enfin sur des chiffres partagés.</p>
          <div style="margin-top:28px; display:flex; align-items:center; justify-content:center; gap:14px;">
            <span style="width:52px; height:52px; border-radius:999px; background:linear-gradient(150deg,#005596,#0e7490); display:grid; place-items:center; color:#ffffff; font-family:'Outfit',sans-serif; font-weight:900; font-size:18px;">SM</span>
            <div style="text-align:left;">
              <p style="margin:0; font-size:15px; font-weight:850; color:#0b1b2b;">Salma M.</p>
              <p style="margin:2px 0 0; font-size:13px; font-weight:700; color:#64748b;">Directrice financière · Municipalité de Sousse</p>
            </div>
          </div>
        </div>
      </div>
      <div data-reveal style="margin-top:40px; text-align:center;">
        <p style="margin:0 0 20px; font-size:12px; font-weight:900; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8;">En partenariat avec</p>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:clamp(24px,5vw,56px);">
          <span style="font-family:'Outfit',sans-serif; font-size:19px; font-weight:900; color:#94a3b8; letter-spacing:-0.01em;">Ministère des Finances</span>
          <span style="font-family:'Outfit',sans-serif; font-size:19px; font-weight:900; color:#94a3b8; letter-spacing:-0.01em;">CGLU Afrique</span>
          <span style="font-family:'Outfit',sans-serif; font-size:19px; font-weight:900; color:#94a3b8; letter-spacing:-0.01em;">PNUD Tunisie</span>
          <span style="font-family:'Outfit',sans-serif; font-size:19px; font-weight:900; color:#94a3b8; letter-spacing:-0.01em;">FNVT</span>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section style="padding:clamp(24px,4vw,48px) 24px 96px; position:relative; z-index:1;">
    <div data-reveal="scale" style="position:relative; overflow:hidden; max-width:1120px; margin:0 auto; border-radius:30px; padding:56px; background:linear-gradient(120deg,#005596,#003f73); color:#ffffff; box-shadow:0 34px 80px rgba(0,63,115,0.35);">
      <div style="position:absolute; top:-90px; right:-40px; width:300px; height:300px; border-radius:999px; background:rgba(255,255,255,0.08);"></div>
      <div style="position:absolute; bottom:-120px; left:20%; width:260px; height:260px; border-radius:999px; background:rgba(255,255,255,0.06);"></div>
      <div style="position:relative; z-index:2; display:flex; flex-wrap:wrap; gap:28px; align-items:center; justify-content:space-between;">
        <div>
          <h2 style="font-family:'Outfit',sans-serif; margin:0; font-size:clamp(30px,3.6vw,42px); line-height:1.05; font-weight:900; letter-spacing:-0.02em;">Prêt à analyser vos budgets ?</h2>
          <p style="margin:16px 0 0; max-width:560px; font-size:17px; line-height:1.6; color:rgba(255,255,255,0.8);">Accédez aux imports, mappings, indicateurs, tableaux de bord et rapports de la plateforme.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px;">
          <a href="/register" data-magnetic style="display:inline-flex; align-items:center; gap:10px; height:54px; padding:0 28px; border-radius:999px; font-size:15px; font-weight:800; color:#005596; background:#ffffff; box-shadow:0 18px 40px rgba(0,0,0,0.18);">Créer un compte <span>&#8594;</span></a>
          <a href="/login" style="display:inline-flex; align-items:center; height:54px; padding:0 26px; border-radius:999px; font-size:15px; font-weight:800; color:#ffffff; background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.3); transition:background 0.2s ease;">Se connecter</a>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer style="position:relative; z-index:1; background:#00243f; color:#ffffff; padding:56px 24px 30px;">
    <div style="max-width:1200px; margin:0 auto; display:grid; grid-template-columns:minmax(240px,1.6fr) repeat(3,minmax(140px,1fr)); gap:36px;">
      <div>
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="/logo.png" alt="ODD Budget" style="height:46px; width:46px; object-fit:contain; display:block; background:#ffffff; border-radius:12px; padding:3px;">
          <span style="font-family:'Outfit',sans-serif; font-weight:900; font-size:19px; line-height:0.98;">ODD<br>Budget</span>
        </div>
        <p style="margin:18px 0 0; max-width:340px; font-size:14px; line-height:1.65; color:rgba(255,255,255,0.62);">Plateforme tunisienne d'analyse budgétaire municipale alignée sur les Objectifs de Développement Durable.</p>
      </div>
      <div>
        <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:15px; font-weight:800;">Liens utiles</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-size:14px;">
          <a href="#accueil" style="color:rgba(255,255,255,0.68);">Accueil</a>
          <a href="#modules" style="color:rgba(255,255,255,0.68);">Modules</a>
          <a href="/login" style="color:rgba(255,255,255,0.68);">Se connecter</a>
        </div>
      </div>
      <div>
        <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:15px; font-weight:800;">Légal</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-size:14px;">
          <a href="#" style="color:rgba(255,255,255,0.68);">Confidentialité</a>
          <a href="#" style="color:rgba(255,255,255,0.68);">Conditions d'utilisation</a>
        </div>
      </div>
      <div>
        <h3 style="font-family:'Outfit',sans-serif; margin:0; font-size:15px; font-weight:800;">Contact</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-size:14px;">
          <a href="mailto:contact@oddbudget.tn" style="color:rgba(255,255,255,0.68);">contact@oddbudget.tn</a>
          <span style="color:rgba(255,255,255,0.68);">+216 71 123 456</span>
        </div>
      </div>
    </div>
    <div style="max-width:1200px; margin:36px auto 0; padding-top:22px; border-top:1px solid rgba(255,255,255,0.1); text-align:center; font-size:13px; color:rgba(255,255,255,0.55);">© 2026 ODD Budget — Tunisie. Tous droits réservés.</div>
  </footer>
</div>`;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector('script[data-odd="' + src + '"]')) return resolve();
    const s = document.createElement('script');
    s.src = src; s.async = true; s.dataset.odd = src;
    s.onload = () => resolve(); s.onerror = () => reject();
    document.head.appendChild(s);
  });
}

export default function Home() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // fonts + keyframes/resets
    if (!document.getElementById('odd-fonts')) {
      const l = document.createElement('link');
      l.id = 'odd-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap';
      document.head.appendChild(l);
    }
    if (!document.getElementById('odd-anim')) {
      const st = document.createElement('style'); st.id = 'odd-anim';
      st.textContent = "#odd-root *{box-sizing:border-box}#odd-root a{color:#005596;text-decoration:none}#odd-root a:hover{color:#003f73}@keyframes cueDot{0%{transform:translateY(0);opacity:0}30%{opacity:1}80%{opacity:0.15}100%{transform:translateY(18px);opacity:0}}@keyframes navGrad{0%{background-position:0% 50%}100%{background-position:220% 50%}}";
      document.head.appendChild(st);
    }

    let cancelled = false;
    Promise.all([
      loadScript('https://unpkg.com/d3@7.9.0/dist/d3.min.js'),
      loadScript('https://unpkg.com/topojson-client@3.1.0/dist/topojson-client.min.js'),
    ]).then(() => loadScript('/tunisia-map.js')).then(() => {
      // The <tunisia-map> element was already in the DOM (via dangerouslySetInnerHTML)
      // before the web component was defined, so connectedCallback never fired.
      // Upgrade existing elements so the browser recognises them.
      document.querySelectorAll('tunisia-map').forEach((el) => {
        customElements.upgrade(el);
        if (typeof el.connectedCallback === 'function') el.connectedCallback();
      });
    }).catch(() => {});

    const setup = () => {
      if (cancelled) return;
      
    const root = document.getElementById('odd-root'); if(!root) return;
    const reduce = false;

    // 17 ODD tiles (official SDG palette)
    const grid = root.querySelector("[data-odd-grid]");
    if (grid && !grid.childElementCount) {
      const odd = [
        ["01","Pauvreté","#e5243b"],["02","Faim","#dda63a"],["03","Santé","#4c9f38"],
        ["04","Éducation","#c5192d"],["05","Égalité","#ff3a21"],["06","Eau propre","#26bde2"],
        ["07","Énergie","#fcc30b"],["08","Travail","#a21942"],["09","Industrie","#fd6925"],
        ["10","Inégalités","#dd1367"],["11","Villes","#fd9d24"],["12","Consommation","#bf8b2e"],
        ["13","Climat","#3f7e44"],["14","Vie aquatique","#0a97d9"],["15","Vie terrestre","#56c02b"],
        ["16","Paix","#00689d"],["17","Partenariats","#19486a"]
      ];
      odd.forEach(([n,label,c],i) => {
        const t = document.createElement("div");
        t.setAttribute("data-odd-tile","");
        t.style.cssText = "aspect-ratio:1/1; border-radius:14px; background:"+c+"; color:#fff; padding:12px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 8px 20px "+c+"33; transition:transform 0.3s cubic-bezier(0.22,0.68,0.24,1), box-shadow 0.3s ease; cursor:default;";
        t.innerHTML = '<span style="font-family:\'Outfit\',sans-serif; font-size:22px; font-weight:900; line-height:1;">'+n+'</span><span style="font-size:11px; font-weight:800; line-height:1.2;">'+label+'</span>';
        if (!reduce) {
          t.addEventListener("mouseenter", () => { t.style.transform = "translateY(-6px) scale(1.03)"; t.style.boxShadow = "0 18px 34px "+c+"55"; });
          t.addEventListener("mouseleave", () => { t.style.transform = "none"; t.style.boxShadow = "0 8px 20px "+c+"33"; });
        }
        grid.appendChild(t);
      });
    }

    const accent = "#e30613";
    if (accent && root.style) root.style.setProperty("--accent", accent);

    // Living network background — palette shifts with scroll to narrate the journey
    const canvas = root.querySelector("[data-bg]");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let W = 0, H = 0;
      const resize = () => {
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);
      self._bgResize = resize;

      const N = Math.max(26, Math.min(66, Math.round((W * H) / 28000)));
      const nodes = Array.from({ length: N }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2,
        r: Math.random() * 1.7 + 1.1,
      }));
      const mouse = { x: -9999, y: -9999 };
      window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

      const stops = [[0, 85, 150], [14, 116, 144], [29, 78, 216]];
      const ah = (accent || "#e30613").replace("#", "");
      stops.push([parseInt(ah.substr(0, 2), 16) || 227, parseInt(ah.substr(2, 2), 16) || 6, parseInt(ah.substr(4, 2), 16) || 19]);
      const lerp = (a, b, t) => a + (b - a) * t;
      const palette = (f) => {
        const seg = f * (stops.length - 1);
        const i = Math.min(stops.length - 2, Math.floor(seg));
        const t = seg - i, a = stops[i], b = stops[i + 1];
        return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
      };

      const frame = () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const f = docH > 0 ? Math.min(1, Math.max(0, (window.scrollY || 0) / docH)) : 0;
        const c = palette(f);
        ctx.clearRect(0, 0, W, H);
        for (const n of nodes) {
          n.x += n.vx; n.y += n.vy;
          const dx = n.x - mouse.x, dy = n.y - mouse.y, dm = dx * dx + dy * dy;
          if (dm < 15000) { const d = Math.sqrt(dm) || 1; n.x += (dx / d) * 0.7; n.y += (dy / d) * 0.7; }
          if (n.x < -20) n.x += W + 40; if (n.x > W + 20) n.x -= W + 40;
          if (n.y < -20) n.y += H + 40; if (n.y > H + 20) n.y -= H + 40;
        }
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 20000) {
              const al = (1 - d2 / 20000) * 0.16;
              ctx.strokeStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al + ")";
              ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
        }
        for (const n of nodes) {
          ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.5)";
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill();
        }
        if (!reduce) self._raf = requestAnimationFrame(frame);
      };
      frame();
      if (!reduce) {
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) { if (self._raf) cancelAnimationFrame(self._raf); }
          else { self._raf = requestAnimationFrame(frame); }
        });
      }
    }

    // Header + scroll progress + hero parallax
    const header = root.querySelector("[data-header]");
    const progress = root.querySelector("[data-progress]");
    const heroVisual = root.querySelector("[data-hero-visual]");
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (docH > 0 ? (y / docH) * 100 : 0) + "%";
      if (header) {
        const solid = y > 24;
        header.style.background = solid ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0)";
        header.style.backdropFilter = solid ? "blur(16px)" : "none";
        header.style.webkitBackdropFilter = solid ? "blur(16px)" : "none";
        header.style.boxShadow = solid ? "0 10px 30px rgba(15,23,42,0.06)" : "none";
        header.style.borderBottomColor = solid ? "rgba(226,232,240,0.9)" : "rgba(226,232,240,0)";
      }
      if (heroVisual && !reduce && y < 760) heroVisual.style.transform = "translateY(" + (y * 0.05) + "px)";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    self._onScroll = onScroll;
    onScroll();

    // Scroll reveals
    const reveals = Array.from(root.querySelectorAll("[data-reveal]"));
    if (reduce) {
      reveals.forEach((el) => { el.style.opacity = "1"; el.style.transform = "none"; });
    } else {
      reveals.forEach((el) => {
        const dir = el.getAttribute("data-reveal");
        const t = dir === "left" ? "translateX(-34px)" : dir === "right" ? "translateX(34px)" : dir === "scale" ? "scale(0.95)" : "translateY(32px)";
        el.style.opacity = "0";
        el.style.transform = t;
        el.style.transition = "opacity 0.85s cubic-bezier(0.22,0.68,0.24,1), transform 0.85s cubic-bezier(0.22,0.68,0.24,1)";
        el.style.willChange = "opacity, transform";
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const d = parseFloat(e.target.getAttribute("data-reveal-delay") || "0");
            e.target.style.transitionDelay = d + "s";
            e.target.style.opacity = "1";
            e.target.style.transform = "none";
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
      reveals.forEach((el) => io.observe(el));
    }

    // Count-up
    const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
    const runCount = (el) => {
      const target = parseFloat(el.getAttribute("data-count"));
      const suffix = el.getAttribute("data-suffix") || "";
      if (reduce || isNaN(target)) { el.textContent = fmt(target) + suffix; return; }
      const dur = 1500, start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const counters = Array.from(root.querySelectorAll("[data-count]"));
    if (reduce) { counters.forEach(runCount); }
    else {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
      }, { threshold: 0.6 });
      counters.forEach((el) => cio.observe(el));
    }

    // Module switcher
    const btns = Array.from(root.querySelectorAll("[data-module]"));
    const panel = root.querySelector("[data-preview]");
    const widths = ["84%", "62%", "46%"];
    self._active = 0;
    const activate = (i) => {
      if (!btns.length) return;
      btns.forEach((b, idx) => {
        const on = idx === i;
        b.style.background = on ? "#ffffff" : "transparent";
        b.style.borderColor = on ? "#c9def2" : "transparent";
        b.style.boxShadow = on ? "0 16px 36px rgba(0,85,150,0.12)" : "none";
      });
      const b = btns[i];
      const color = b.getAttribute("data-color");
      if (panel) {
        panel.style.background = "linear-gradient(150deg," + color + "," + color + "e6)";
        panel.style.boxShadow = "0 34px 70px " + color + "40";
        const set = (sel, val) => { const n = panel.querySelector(sel); if (n) n.textContent = val; };
        set("[data-p-eyebrow]", b.getAttribute("data-eyebrow"));
        set("[data-p-title]", b.getAttribute("data-title"));
        set("[data-p-desc]", b.getAttribute("data-desc"));
        set("[data-p-metric]", b.getAttribute("data-metric"));
        set("[data-p-metriclabel]", b.getAttribute("data-metriclabel"));
        const picon = panel.querySelector("[data-p-icon]"), bicon = b.querySelector("[data-mod-icon]");
        if (picon && bicon) picon.innerHTML = bicon.innerHTML;
        const details = (b.getAttribute("data-details") || "").split("|");
        Array.from(panel.querySelectorAll("[data-detail-row]")).forEach((row, idx) => {
          if (details[idx]) {
            row.style.display = "";
            const l = row.querySelector("[data-d-label]"); if (l) l.textContent = details[idx];
            const p = row.querySelector("[data-d-pct]"); if (p) p.textContent = widths[idx];
            const bar = row.querySelector("[data-d-bar]");
            if (bar) { bar.style.width = "0%"; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = widths[idx]; })); }
          } else row.style.display = "none";
        });
      }
      self._active = i;
    };
    btns.forEach((b, idx) => {
      b.addEventListener("mouseenter", () => { activate(idx); self._pause && self._pause(); });
      b.addEventListener("click", () => activate(idx));
      b.addEventListener("focus", () => activate(idx));
    });
    activate(0);

    const startRotate = () => { self._rot = window.setInterval(() => activate((self._active + 1) % btns.length), 5200); };
    self._pause = () => { if (self._rot) { window.clearInterval(self._rot); self._rot = null; } };
    if (btns.length) startRotate();
    const list = root.querySelector("[data-module-list]");
    if (list) {
      list.addEventListener("mouseenter", () => self._pause());
      list.addEventListener("mouseleave", () => { if (!self._rot && btns.length) startRotate(); });
    }

    // Nav links — animated gradient text + growing underline on hover
    if (!reduce) {
      Array.from(root.querySelectorAll("[data-header] nav a")).forEach((a) => {
        a.style.position = "relative";
        a.style.transition = "color 0.25s ease";
        const u = document.createElement("span");
        u.style.cssText = "position:absolute; left:0; bottom:-7px; height:2px; width:0; border-radius:2px; background:linear-gradient(90deg,#005596,#0e7490,#1d4ed8); transition:width 0.3s cubic-bezier(0.22,0.68,0.24,1);";
        a.appendChild(u);
        a.addEventListener("mouseenter", () => {
          a.style.backgroundImage = "linear-gradient(90deg,#005596,#0e7490,#1d4ed8,#005596)";
          a.style.backgroundSize = "220% auto";
          a.style.webkitBackgroundClip = "text";
          a.style.backgroundClip = "text";
          a.style.color = "transparent";
          a.style.animation = "navGrad 1.6s linear infinite";
          u.style.width = "100%";
        });
        a.addEventListener("mouseleave", () => {
          a.style.animation = "none";
          a.style.backgroundImage = "none";
          a.style.webkitBackgroundClip = "";
          a.style.backgroundClip = "";
          a.style.color = "";
          u.style.width = "0";
        });
      });
    }

    // Magnetic buttons + card lift
    if (!reduce) {
      Array.from(root.querySelectorAll("[data-magnetic]")).forEach((btn) => {
        btn.style.transition = "transform 0.25s cubic-bezier(0.22,0.68,0.24,1), background-color 0.2s ease, box-shadow 0.25s ease";
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          btn.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.14) + "px," + ((e.clientY - r.top - r.height / 2) * 0.2) + "px)";
        });
        btn.addEventListener("mouseleave", () => { btn.style.transform = "translate(0,0)"; });
      });
      Array.from(root.querySelectorAll("[data-lift]")).forEach((card) => {
        card.addEventListener("mouseenter", () => { card.style.transform = "translateY(-8px)"; card.style.boxShadow = "0 30px 60px rgba(0,85,150,0.16)"; card.style.borderColor = "#bfdbfe"; });
        card.addEventListener("mouseleave", () => { card.style.transform = "translateY(0)"; card.style.boxShadow = "0 14px 34px rgba(15,23,42,0.05)"; card.style.borderColor = "#dbe7f4"; });
      });
    }
  
    };
    const t = setTimeout(setup, 0);
    return () => { cancelled = true; clearTimeout(t); };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: HTML }} />;
}
