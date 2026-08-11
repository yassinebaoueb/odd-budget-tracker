/* eslint-disable */
// @ts-nocheck
'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

/* ODD Budget — landing page.
   Dark "Dive Club" design handoff (Fathom) ported to Next.js.
   Design tokens are inlined as scoped CSS variables under #odd-root.
   Assets expected in /public: logo.png, tunisia-map.js
   d3 + topojson are loaded from CDN at runtime for the interactive map.
   Routing: every CTA links to the real app routes (/login, /register). */

// Reusable inline-style fragments (kept close to the DS component styles).
const BTN_BASE =
  "display:inline-flex; align-items:center; justify-content:center; gap:10px; font-family:var(--font-display); font-weight:var(--fw-medium); letter-spacing:var(--ls-label); text-transform:uppercase; border:1px solid transparent; border-radius:var(--radius-sm); cursor:pointer; transition:all var(--dur-base) var(--ease-drift);";
const BTN_LG = BTN_BASE + " height:54px; padding:0 34px; font-size:16px;";
const BTN_SM = BTN_BASE + " height:38px; padding:0 18px; font-size:13px;";
const BTN_PRIMARY = "background:var(--ocean-400); color:var(--foam-000); box-shadow:var(--shadow-sm);";
const BTN_GHOST = "background:transparent; color:var(--foam-200);";
const BTN_SECONDARY =
  "background:var(--surface-raised); color:var(--foam-000); border-color:var(--border-hairline); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass);";
const EYEBROW =
  "font-family:var(--font-body); font-size:11px; letter-spacing:var(--ls-eyebrow); text-transform:uppercase; color:var(--ocean-200);";
const SH_TITLE =
  "margin:0; font-family:var(--font-display); font-weight:var(--fw-medium); font-size:var(--fs-h2); line-height:var(--lh-heading); letter-spacing:var(--ls-heading); color:var(--text-primary);";
const RULE = "display:block; height:var(--rule-thin); width:64px; background:var(--border-strong);";

// Lucide-style icons used by the module badges (stroke 1.7, viewBox 24).
const ICONS = {
  import: '<path d="M12 3v11"/><path d="M8 10l4 4 4-4"/><path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>',
  mapping:
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  analyse: '<path d="M3 20h18"/><path d="M6 20v-6"/><path d="M11 20V7"/><path d="M16 20v-9"/>',
  carto:
    '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="9" r="2.2"/><circle cx="10" cy="18" r="2.2"/><path d="M7.7 8 16 9"/><path d="M7.3 8.6 9 15.8"/>',
  rapports:
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6"/><path d="M9.5 14.5 12 17l2.5-2.5"/>',
  roles: '<path d="M12 3l7 3v5c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3.5-4 3 2.5L20 7"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/>',
};
const svg = (paths, size) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  paths +
  '</svg>';

// Module definitions — the interactive core of the MODULES section.
const MODULES = [
  { icon: 'import', color: '#57a6e8', eyebrow: 'Données', title: 'Import Excel', metric: '1 248', metriclabel: 'lignes budgétaires', short: 'Importer, contrôler et nettoyer les fichiers budgétaires municipaux.', desc: 'Importer, contrôler et nettoyer les fichiers budgétaires municipaux avant analyse.', details: ['Détection des colonnes', 'Contrôle des montants', 'Historique des imports'] },
  { icon: 'mapping', color: '#45e0e6', eyebrow: 'Moteur ODD', title: 'Mapping ODD', metric: '17', metriclabel: 'objectifs suivis', short: 'Relier les codes budgétaires aux 17 objectifs avec justification.', desc: 'Relier les codes budgétaires aux Objectifs de Développement Durable avec justification.', details: ['Poids par ODD', 'Signe positif ou négatif', 'Validation du mapping'] },
  { icon: 'analyse', color: '#7fb4ff', eyebrow: 'Indicateurs', title: 'Analyse', metric: '68%', metriclabel: 'alignement calculé', short: 'Calculer les scores, suivre l’évolution et comparer les priorités.', desc: 'Calculer les scores, suivre l’évolution et comparer les priorités budgétaires.', details: ['Scores automatiques', 'Tendances annuelles', 'Répartition par objectif'] },
  { icon: 'carto', color: '#8a6bff', eyebrow: 'Territoires', title: 'Cartographie', metric: '24', metriclabel: 'gouvernorats', short: 'Visualiser les résultats par municipalité et gouvernorat.', desc: 'Visualiser les résultats par municipalité, gouvernorat et priorité locale.', details: ['Vue territoriale', 'Comparaisons locales', 'Lecture citoyenne'] },
  { icon: 'rapports', color: '#ff7a5c', eyebrow: 'Exports', title: 'Rapports', metric: 'PDF', metriclabel: 'synthèses', short: 'Produire des rapports clairs pour la décision et le suivi.', desc: 'Produire des rapports clairs pour la décision, le suivi et la communication.', details: ['Exports propres', 'Synthèses décideurs', 'Traçabilité'] },
  { icon: 'roles', color: '#c2d6ec', eyebrow: 'Gouvernance', title: 'Rôles', metric: '4', metriclabel: 'espaces utilisateurs', short: 'Adapter l’expérience à chaque type d’utilisateur.', desc: 'Adapter l’expérience aux administrateurs, analystes, décideurs et citoyens.', details: ['Accès séparés', 'Permissions', 'Parcours dédiés'] },
];

const moduleButton = (m, i) =>
  '<button type="button" data-module data-index="' + i + '" data-color="' + m.color +
  '" data-eyebrow="' + m.eyebrow + '" data-title="' + m.title + '" data-desc="' + m.desc +
  '" data-metric="' + m.metric + '" data-metriclabel="' + m.metriclabel +
  '" data-details="' + m.details.join('|') +
  '" style="position:relative; text-align:left; cursor:pointer; border:1px solid var(--border-soft); border-radius:var(--radius-md); background:var(--surface-sunk); padding:18px 20px 18px 22px; transition:all var(--dur-base) var(--ease-drift); display:block; width:100%; color:inherit; font-family:var(--font-body); overflow:hidden;">' +
    '<span data-mod-bar style="position:absolute; left:0; top:14px; bottom:14px; width:3px; border-radius:2px; background:' + m.color + '; box-shadow:0 0 14px ' + m.color + '; opacity:0; transition:opacity var(--dur-base) var(--ease-drift);"></span>' +
    '<div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">' +
      '<div>' +
        '<p style="margin:0; font-family:var(--font-body); font-size:11px; font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); text-transform:uppercase; color:var(--text-muted);">' + m.eyebrow + '</p>' +
        '<h3 style="font-family:var(--font-display); margin:5px 0 0; font-size:19px; font-weight:var(--fw-medium); color:var(--foam-000);">' + m.title + '</h3>' +
      '</div>' +
      '<span style="width:44px; height:44px; border-radius:var(--radius-md); display:grid; place-items:center; color:var(--ocean-950); background:' + m.color + '; flex:none;"><span data-mod-icon>' + svg(ICONS[m.icon], 22) + '</span></span>' +
    '</div>' +
    '<p style="margin:10px 0 0; font-family:var(--font-body); font-size:13px; line-height:1.5; color:var(--text-muted);">' + m.short + '</p>' +
  '</button>';

const step = (n, title, desc) =>
  '<div style="display:grid; grid-template-columns:64px 1fr; gap:22px; padding:22px 0; border-top:1px solid var(--border-soft);">' +
    '<span style="width:52px; height:52px; border-radius:var(--radius-md); background:var(--surface-raised); border:1px solid var(--border-hairline); color:var(--accent); display:grid; place-items:center; font-family:var(--font-display); font-size:18px; font-weight:var(--fw-semibold);">' + n + '</span>' +
    '<div><h3 style="font-family:var(--font-display); margin:6px 0 0; font-size:var(--fs-title); font-weight:var(--fw-medium); color:var(--foam-000);">' + title + '</h3>' +
    '<p style="margin:8px 0 0; font-family:var(--font-body); font-size:15px; line-height:var(--lh-body); color:var(--text-muted);">' + desc + '</p></div>' +
  '</div>';

const role = (icon, title, desc) =>
  '<div data-lift style="display:flex; flex-direction:column; gap:16px; padding:26px; border:1px solid var(--border-hairline); border-radius:var(--radius-md); background:var(--surface-card); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); box-shadow:var(--shadow-md);">' +
    '<span style="width:48px; height:48px; border-radius:var(--radius-md); background:var(--surface-raised); border:1px solid var(--border-hairline); color:var(--accent); display:grid; place-items:center;">' + svg(ICONS[icon], 24) + '</span>' +
    '<h3 style="font-family:var(--font-display); margin:0; font-size:20px; font-weight:var(--fw-medium); color:var(--foam-000);">' + title + '</h3>' +
    '<p style="margin:0; font-family:var(--font-body); font-size:14px; line-height:var(--lh-body); color:var(--text-muted);">' + desc + '</p>' +
  '</div>';

const HTML = `<div id="odd-root" data-accent="cyan" style="position:relative; min-height:100vh; width:100%; overflow-x:hidden; color:var(--text-primary); font-family:var(--font-body); --accent:var(--glow-cyan); --accent-glow:0 0 30px rgba(69,224,230,0.45); background:radial-gradient(120% 55% at 78% -8%, rgba(43,127,212,0.5), transparent 55%), linear-gradient(180deg,#0d3a72 0%,#0b3062 12%,#082247 34%,#061834 62%,#04102a 100%);">

  <!-- ambient glow -->
  <div aria-hidden="true" style="position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:0;">
    <div style="position:absolute; top:6%; left:-6%; width:460px; height:460px; border-radius:50%; background:radial-gradient(circle, rgba(69,224,230,0.12), transparent 68%); filter:blur(10px); animation:oddDrift 16s var(--ease-drift) infinite;"></div>
    <div style="position:absolute; top:42%; right:-5%; width:420px; height:420px; border-radius:50%; background:radial-gradient(circle, rgba(43,127,212,0.18), transparent 70%); filter:blur(8px); animation:oddDrift 21s var(--ease-drift) infinite; animation-delay:-7s;"></div>
    <div style="position:absolute; bottom:8%; left:20%; width:320px; height:320px; border-radius:50%; background:radial-gradient(circle, rgba(138,107,255,0.1), transparent 70%); filter:blur(8px); animation:oddDrift 24s var(--ease-drift) infinite; animation-delay:-12s;"></div>
  </div>

  <!-- NAV -->
  <nav style="position:relative; z-index:20; display:flex; align-items:center; gap:40px; max-width:var(--container-max); margin:0 auto; padding:22px var(--gutter);">
    <a href="#accueil" style="display:flex; align-items:center; gap:14px;">
      <img src="/logo.png" alt="ODD Budget" style="height:64px; width:64px; object-fit:contain; display:block; filter:drop-shadow(0 3px 10px rgba(0,0,0,0.35));">
      <span style="font-family:var(--font-display); font-weight:var(--fw-semibold); font-size:21px; line-height:0.98; color:var(--foam-000); letter-spacing:0.01em;">ODD<br>Budget</span>
    </a>
    <div data-nav-links style="display:flex; gap:32px; margin-left:8px;">
      <a data-nav href="#accueil" style="font-family:var(--font-display); font-weight:var(--fw-medium); font-size:14px; letter-spacing:0.03em; color:var(--foam-200);">Accueil</a>
      <a data-nav href="#modules" style="font-family:var(--font-display); font-weight:var(--fw-medium); font-size:14px; letter-spacing:0.03em; color:var(--foam-200);">Modules</a>
      <a data-nav href="#processus" style="font-family:var(--font-display); font-weight:var(--fw-medium); font-size:14px; letter-spacing:0.03em; color:var(--foam-200);">Processus</a>
      <a data-nav href="#roles" style="font-family:var(--font-display); font-weight:var(--fw-medium); font-size:14px; letter-spacing:0.03em; color:var(--foam-200);">Rôles</a>
    </div>
    <div style="margin-left:auto; display:flex; align-items:center; gap:14px;">
      <span style="display:inline-flex; align-items:center; height:32px; padding:0 12px; border:1px solid var(--border-hairline); border-radius:var(--radius-pill); font-family:var(--font-body); font-size:11px; font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); color:var(--foam-200);">FR</span>
      <a data-nav href="/login" style="font-family:var(--font-display); font-weight:var(--fw-medium); font-size:14px; letter-spacing:0.03em; color:var(--foam-200);">Se connecter</a>
      <a href="/register" data-btn="primary" data-magnetic style="${BTN_SM}${BTN_PRIMARY}">Créer un compte</a>
    </div>
  </nav>

  <!-- HERO -->
  <header id="accueil" style="position:relative; z-index:10; max-width:var(--container-max); margin:0 auto; padding:12px var(--gutter) 12px; display:grid; grid-template-columns:1fr 0.82fr; gap:24px; align-items:start; min-height:calc(100vh - 112px); scroll-margin-top:40px;" data-grid2>
    <div style="display:flex; flex-direction:column; align-items:flex-start; gap:18px;">
      <span data-reveal data-reveal-delay="0.04" style="display:inline-flex; align-items:center; gap:6px; font-family:var(--font-body); font-size:11px; font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); text-transform:uppercase; color:var(--glow-cyan); background:rgba(69,224,230,0.10); border:1px solid rgba(69,224,230,0.5); border-radius:var(--radius-pill); padding:4px 12px;">Plateforme d'analyse budgétaire · Tunisie</span>
      <h1 data-reveal data-reveal-delay="0.1" style="margin:0; font-family:var(--font-display); font-weight:var(--fw-medium); font-size:clamp(38px,4vw,54px); line-height:var(--lh-tight); letter-spacing:var(--ls-display); color:var(--text-primary); text-wrap:balance;">Vos budgets municipaux deviennent lisibles, mesurables et comparables.</h1>
      <span data-reveal data-reveal-delay="0.16" aria-hidden="true" style="display:block; height:var(--rule-thin); width:64px; background:var(--glow-cyan); box-shadow:0 0 12px rgba(69,224,230,0.6);"></span>
      <p data-reveal data-reveal-delay="0.2" style="margin:0; max-width:48ch; font-family:var(--font-body); font-size:var(--fs-body-lg); line-height:var(--lh-body); color:var(--text-secondary);">ODD Budget transforme les données budgétaires des municipalités tunisiennes en indicateurs ODD, tableaux de bord, cartes et rapports utiles à la décision locale.</p>
      <div data-reveal data-reveal-delay="0.26" style="display:flex; flex-wrap:wrap; gap:14px; margin-top:4px;">
        <a href="/register" data-btn="primary" data-magnetic style="${BTN_LG}${BTN_PRIMARY}">Commencer l'analyse →</a>
        <a href="/login" data-btn="ghost" style="${BTN_LG}${BTN_GHOST}">Se connecter</a>
      </div>
      <div data-reveal data-reveal-delay="0.32" style="margin-top:12px; display:flex; flex-wrap:wrap; align-items:center; gap:16px; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--text-muted);">
        <span style="display:flex; align-items:center; gap:8px;"><span style="width:8px; height:8px; border-radius:50%; background:var(--status-success);"></span>Données officielles</span>
        <span style="width:1px; height:16px; background:var(--border-hairline);"></span>
        <span style="display:flex; align-items:center; gap:8px;"><span style="width:8px; height:8px; border-radius:50%; background:var(--ocean-300);"></span>17 ODD suivis</span>
        <span style="width:1px; height:16px; background:var(--border-hairline);"></span>
        <span style="display:flex; align-items:center; gap:8px;"><span style="width:8px; height:8px; border-radius:50%; background:var(--glow-coral);"></span>Accès sécurisé</span>
      </div>
    </div>
    <div data-reveal="scale" data-reveal-delay="0.18" data-hero-visual style="position:relative; justify-self:stretch; align-self:stretch; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-start;">
      <!-- ambient glow field: fills the space around/right of the map so the
           composition reads as intentional rather than a map floating in a void -->
      <div aria-hidden="true" style="position:absolute; inset:-4% 0; background:radial-gradient(closest-side at 44% 46%, rgba(69,224,230,0.12), rgba(43,127,212,0.09) 46%, transparent 72%); filter:blur(10px); z-index:0; pointer-events:none;"></div>
      <div style="position:relative; z-index:1; width:100%; max-width:470px;">
        <tunisia-map style="display:block; width:100%; position:relative; z-index:1;"></tunisia-map>
      </div>
    </div>
  </header>

  <div style="position:relative; z-index:10; display:flex; justify-content:center; padding-bottom:16px;">
    <div style="width:24px; height:40px; border:2px solid var(--border-hairline); border-radius:14px; display:flex; justify-content:center; padding-top:8px;">
      <span style="width:4px; height:8px; border-radius:var(--radius-pill); background:var(--accent); animation:oddCue 1.7s var(--ease-drift) infinite;"></span>
    </div>
  </div>

  <!-- STATS -->
  <section style="position:relative; z-index:10; max-width:1120px; margin:0 auto; padding:24px var(--gutter) 0;">
    <div data-reveal style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); border:1px solid var(--border-hairline); border-radius:var(--radius-lg); background:var(--surface-card); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); box-shadow:var(--shadow-md); overflow:hidden;">
      <div style="padding:30px 26px; border-right:1px solid var(--border-soft);">
        <p style="margin:0; font-family:var(--font-display); font-size:40px; font-weight:var(--fw-semibold); color:var(--glow-cyan); letter-spacing:-0.02em; text-shadow:var(--accent-glow);"><span data-count="350" data-suffix="+">350+</span></p>
        <p style="margin:8px 0 0; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--text-muted);">Municipalités couvertes</p>
      </div>
      <div style="padding:30px 26px; border-right:1px solid var(--border-soft);">
        <p style="margin:0; font-family:var(--font-display); font-size:40px; font-weight:var(--fw-semibold); color:var(--ocean-300); letter-spacing:-0.02em;"><span data-count="17">17</span></p>
        <p style="margin:8px 0 0; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--text-muted);">Objectifs de développement durable</p>
      </div>
      <div style="padding:30px 26px; border-right:1px solid var(--border-soft);">
        <p style="margin:0; font-family:var(--font-display); font-size:40px; font-weight:var(--fw-semibold); color:var(--glow-violet); letter-spacing:-0.02em;"><span data-count="24">24</span></p>
        <p style="margin:8px 0 0; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--text-muted);">Gouvernorats analysés</p>
      </div>
      <div style="padding:30px 26px;">
        <p style="margin:0; font-family:var(--font-display); font-size:40px; font-weight:var(--fw-semibold); color:var(--foam-000); letter-spacing:-0.02em;"><span data-count="68" data-suffix="%">68%</span></p>
        <p style="margin:8px 0 0; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--text-muted);">Alignement budgétaire moyen</p>
      </div>
    </div>
  </section>

  <!-- PRODUCT PREVIEW -->
  <section style="position:relative; z-index:10; max-width:1120px; margin:0 auto; padding:var(--section-y) var(--gutter) 0;">
    <div data-reveal style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px;">
      <span style="${EYEBROW}">Aperçu de la plateforme</span>
      <h2 style="${SH_TITLE}">Toute la lecture budgétaire, en un seul tableau de bord.</h2>
      <span aria-hidden="true" style="${RULE}"></span>
    </div>
    <div data-reveal="scale" data-reveal-delay="0.1" style="margin-top:44px; border-radius:var(--radius-lg); overflow:hidden; border:1px solid var(--border-hairline); background:var(--surface-card); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); box-shadow:var(--shadow-lg);">
      <div style="display:flex; align-items:center; gap:8px; padding:13px 18px; border-bottom:1px solid var(--border-soft); background:var(--surface-sunk);">
        <span style="width:11px; height:11px; border-radius:50%; background:var(--glow-coral); opacity:0.7;"></span>
        <span style="width:11px; height:11px; border-radius:50%; background:var(--status-warning); opacity:0.7;"></span>
        <span style="width:11px; height:11px; border-radius:50%; background:var(--status-success); opacity:0.7;"></span>
        <span style="margin-left:16px; flex:1; max-width:420px; height:26px; border-radius:var(--radius-pill); background:var(--surface-raised); display:flex; align-items:center; padding:0 14px; font-family:var(--font-mono); font-size:11px; color:var(--text-muted);">app.oddbudget.tn/tableau-de-bord</span>
      </div>
      <div data-grid2 style="display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);">
        <div style="padding:clamp(24px,3vw,38px); border-right:1px solid var(--border-soft);">
          <p style="margin:0; font-family:var(--font-body); font-size:var(--fs-caption); font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); text-transform:uppercase; color:var(--text-muted);">Alignement ODD global</p>
          <p style="margin:10px 0 0; font-family:var(--font-display); font-size:clamp(42px,5vw,58px); font-weight:var(--fw-semibold); line-height:1; color:var(--glow-cyan); text-shadow:var(--accent-glow);">68<span style="font-size:0.5em;">%</span></p>
          <p style="margin:8px 0 0; font-family:var(--font-body); font-size:var(--fs-small); font-weight:var(--fw-semibold); color:var(--status-success);">▲ +6 pts vs. exercice précédent</p>
          <div style="margin-top:26px; display:flex; flex-direction:column; gap:16px;">
            <div>
              <div style="display:flex; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span>ODD 11 · Villes durables</span><span>81%</span></div>
              <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div style="height:100%; width:81%; border-radius:var(--radius-pill); background:var(--glow-cyan); box-shadow:var(--accent-glow);"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span>ODD 6 · Eau propre</span><span>64%</span></div>
              <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div style="height:100%; width:64%; border-radius:var(--radius-pill); background:var(--ocean-300);"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span>ODD 4 · Éducation</span><span>52%</span></div>
              <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div style="height:100%; width:52%; border-radius:var(--radius-pill); background:var(--glow-violet);"></div></div>
            </div>
          </div>
        </div>
        <div style="position:relative; background:transparent; padding:clamp(24px,3vw,34px); display:flex; flex-direction:column; gap:18px; min-height:320px;">
          <div style="display:flex; align-items:baseline; justify-content:space-between; gap:12px;">
            <p style="margin:0; font-family:var(--font-body); font-size:var(--fs-caption); font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); text-transform:uppercase; color:var(--text-muted);">Trajectoire d'alignement</p>
            <span style="font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--status-success);">2019 → 2024</span>
          </div>
          <svg viewBox="0 0 460 240" preserveAspectRatio="none" style="display:block; width:100%; flex:1; min-height:200px; overflow:visible;">
            <defs>
              <linearGradient id="oddTrendArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--glow-cyan)" stop-opacity="0.34"></stop>
                <stop offset="100%" stop-color="var(--glow-cyan)" stop-opacity="0"></stop>
              </linearGradient>
            </defs>
            <line x1="0" y1="60" x2="460" y2="60" stroke="var(--border-hairline)" stroke-width="1"></line>
            <line x1="0" y1="120" x2="460" y2="120" stroke="var(--border-hairline)" stroke-width="1"></line>
            <line x1="0" y1="180" x2="460" y2="180" stroke="var(--border-hairline)" stroke-width="1"></line>
            <path d="M0,196 L92,168 L184,150 L276,118 L368,96 L460,54 L460,240 L0,240 Z" fill="url(#oddTrendArea)" style="opacity:0; animation:oddArea 0.8s ease 1.6s forwards;"></path>
            <path d="M0,196 L92,168 L184,150 L276,118 L368,96 L460,54" fill="none" stroke="var(--glow-cyan)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 10px rgba(69,224,230,0.55)); stroke-dasharray:640; stroke-dashoffset:640; animation:oddDraw 2s cubic-bezier(0.22,0.68,0.24,1) 0.3s forwards;"></path>
            <circle cx="460" cy="54" r="6" fill="var(--glow-cyan)" stroke="#ffffff" stroke-width="1.5" style="filter:drop-shadow(0 0 12px rgba(69,224,230,0.8)); opacity:0; animation:oddRise 0.5s ease 2s forwards;"></circle>
          </svg>
          <div style="display:flex; justify-content:space-between; font-family:var(--font-body); font-size:11px; font-weight:var(--fw-semibold); color:var(--text-muted);">
            <span>2019</span><span>2020</span><span>2021</span><span>2022</span><span>2023</span><span>2024</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:2px;">
            <div style="opacity:0; animation:oddRise 0.5s ease 2.1s forwards;">
              <p style="margin:0; font-family:var(--font-display); font-size:22px; font-weight:var(--fw-semibold); color:var(--text-primary); line-height:1;">350</p>
              <p style="margin:4px 0 0; font-family:var(--font-body); font-size:11px; color:var(--text-muted);">Municipalités</p>
            </div>
            <div style="opacity:0; animation:oddRise 0.5s ease 2.25s forwards;">
              <p style="margin:0; font-family:var(--font-display); font-size:22px; font-weight:var(--fw-semibold); color:var(--glow-cyan); line-height:1; text-shadow:var(--accent-glow);">17</p>
              <p style="margin:4px 0 0; font-family:var(--font-body); font-size:11px; color:var(--text-muted);">ODD suivis</p>
            </div>
            <div style="opacity:0; animation:oddRise 0.5s ease 2.4s forwards;">
              <p style="margin:0; font-family:var(--font-display); font-size:22px; font-weight:var(--fw-semibold); color:var(--status-success); line-height:1;">+6</p>
              <p style="margin:4px 0 0; font-family:var(--font-body); font-size:11px; color:var(--text-muted);">Pts / an</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- MODULES -->
  <section id="modules" style="position:relative; z-index:10; max-width:var(--container-max); margin:0 auto; padding:var(--section-y) var(--gutter); scroll-margin-top:40px;">
    <div data-reveal style="display:flex; flex-direction:column; align-items:flex-start; text-align:left; gap:16px;">
      <span style="${EYEBROW}">Modules de la plateforme</span>
      <h2 style="${SH_TITLE}">Un module par étape du parcours d'analyse.</h2>
      <span aria-hidden="true" style="${RULE}"></span>
      <p style="margin:0; max-width:560px; font-family:var(--font-body); font-size:15px; line-height:var(--lh-body); color:var(--text-muted);">Survolez un module pour faire évoluer l'aperçu : chiffres clés, détails et accent couleur s'ajustent en temps réel.</p>
    </div>
    <div data-grid2 style="margin-top:46px; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,0.94fr); gap:28px; align-items:stretch;">
      <div data-reveal="left" data-module-list style="display:flex; flex-direction:column; gap:10px;">
        ${MODULES.map(moduleButton).join('')}
      </div>
      <div data-reveal="right" data-preview style="position:relative; overflow:hidden; border-radius:var(--radius-lg); padding:34px; color:var(--foam-000); background:var(--surface-raised); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); border:1px solid var(--border-hairline); box-shadow:var(--shadow-lg); min-height:440px; align-self:stretch;">
        <div data-p-glow style="position:absolute; top:-80px; right:-70px; width:240px; height:240px; border-radius:50%; background:radial-gradient(circle,#57a6e8,transparent 70%); opacity:0.35; pointer-events:none; transition:background var(--dur-slow) var(--ease-drift);"></div>
        <div style="position:relative; z-index:2;">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:18px;">
            <div>
              <p data-p-eyebrow style="margin:0; font-family:var(--font-body); font-size:13px; font-weight:var(--fw-semibold); letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted);">Données</p>
              <h3 data-p-title style="font-family:var(--font-display); margin:10px 0 0; font-size:34px; font-weight:var(--fw-semibold); letter-spacing:-0.02em; color:var(--foam-000);">Import Excel</h3>
              <p data-p-desc style="margin:16px 0 0; max-width:420px; font-family:var(--font-body); font-size:15px; line-height:var(--lh-body); color:var(--text-secondary);">Importer, contrôler et nettoyer les fichiers budgétaires municipaux avant analyse.</p>
            </div>
            <span data-p-icon style="flex:none; width:52px; height:52px; display:grid; place-items:center; color:#57a6e8;">${svg(ICONS.import, 30)}</span>
          </div>
          <div style="margin-top:36px; display:grid; grid-template-columns:0.5fr 1fr; gap:26px; align-items:center;">
            <div>
              <p data-p-metric style="margin:0; font-family:var(--font-display); font-size:46px; font-weight:var(--fw-semibold); line-height:1; color:#57a6e8;">1 248</p>
              <p data-p-metriclabel style="margin:8px 0 0; font-family:var(--font-body); font-size:13px; font-weight:var(--fw-semibold); color:var(--text-muted);">lignes budgétaires</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:16px;">
              <div data-detail-row>
                <div style="display:flex; align-items:center; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span data-d-label>Détection des colonnes</span><span data-d-pct>84%</span></div>
                <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div data-d-bar style="height:100%; width:84%; border-radius:var(--radius-pill); background:#57a6e8; transition:width var(--dur-slow) var(--ease-drift);"></div></div>
              </div>
              <div data-detail-row>
                <div style="display:flex; align-items:center; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span data-d-label>Contrôle des montants</span><span data-d-pct>62%</span></div>
                <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div data-d-bar style="height:100%; width:62%; border-radius:var(--radius-pill); background:#57a6e8; transition:width var(--dur-slow) var(--ease-drift);"></div></div>
              </div>
              <div data-detail-row>
                <div style="display:flex; align-items:center; justify-content:space-between; font-family:var(--font-body); font-size:12px; font-weight:var(--fw-semibold); color:var(--text-secondary); margin-bottom:7px;"><span data-d-label>Historique des imports</span><span data-d-pct>46%</span></div>
                <div style="height:8px; border-radius:var(--radius-pill); background:var(--surface-sunk);"><div data-d-bar style="height:100%; width:46%; border-radius:var(--radius-pill); background:#57a6e8; transition:width var(--dur-slow) var(--ease-drift);"></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- PROCESS -->
  <section id="processus" style="position:relative; z-index:10; padding:var(--section-y) var(--gutter); scroll-margin-top:40px; background:var(--surface-sunk); border-top:1px solid var(--border-soft); border-bottom:1px solid var(--border-soft);">
    <div data-grid2 style="max-width:var(--container-max); margin:0 auto; display:grid; grid-template-columns:minmax(0,0.82fr) minmax(0,1.18fr); gap:clamp(36px,5vw,64px); align-items:start;">
      <div data-reveal="left" data-sticky style="position:sticky; top:40px;">
        <span style="font-family:var(--font-body); font-size:var(--fs-caption); letter-spacing:var(--ls-eyebrow); text-transform:uppercase; color:var(--ocean-200);">Processus</span>
        <h2 style="font-family:var(--font-display); margin:14px 0 0; font-size:var(--fs-h1); line-height:var(--lh-heading); font-weight:var(--fw-medium); letter-spacing:var(--ls-heading); color:var(--text-primary);">Une expérience qui accompagne l'analyse.</h2>
        <span style="display:block; height:1px; width:64px; background:var(--accent); box-shadow:var(--accent-glow); margin:18px 0;"></span>
        <p style="margin:0; max-width:40ch; font-family:var(--font-body); font-size:var(--fs-body-lg); line-height:var(--lh-body); color:var(--text-secondary);">Le parcours guide les équipes depuis l'import jusqu'aux rapports, avec un suivi clair de chaque étape.</p>
      </div>
      <div data-reveal="right" style="display:flex; flex-direction:column;">
        ${step('01', 'Importer les données', 'Réception et préparation des fichiers budgétaires municipaux.')}
        ${step('02', 'Vérifier les référentiels', 'Contrôle des codes, des montants et des référentiels budgétaires.')}
        ${step('03', 'Mapper les codes aux ODD', 'Association documentée avec les Objectifs de Développement Durable.')}
        ${step('04', 'Calculer les indicateurs', 'Production des scores, des tendances et des répartitions par objectif.')}
        ${step('05', 'Partager les résultats', 'Restitution sous forme de tableaux de bord et de rapports publics.')}
      </div>
    </div>
  </section>

  <!-- ROLES -->
  <section id="roles" style="position:relative; z-index:10; max-width:var(--container-max); margin:0 auto; padding:var(--section-y) var(--gutter); scroll-margin-top:40px;">
    <div data-reveal style="display:flex; flex-direction:column; align-items:flex-start; text-align:left; gap:16px;">
      <span style="${EYEBROW}">Rôles</span>
      <h2 style="${SH_TITLE}">Des espaces adaptés aux responsabilités.</h2>
      <span aria-hidden="true" style="${RULE}"></span>
    </div>
    <div data-reveal data-reveal-delay="0.08" style="margin-top:44px; display:grid; grid-template-columns:repeat(auto-fit,minmax(238px,1fr)); gap:20px;">
      ${role('roles', 'Administrateur', 'Gestion des utilisateurs, des rôles, des référentiels et des validations.')}
      ${role('analyse', 'Analyste', 'Imports, nettoyage, mapping ODD, calculs et préparation des rapports.')}
      ${role('chart', 'Décideur local', 'Lecture stratégique des priorités budgétaires et suivi des indicateurs.')}
      ${role('eye', 'Citoyen', 'Consultation publique simplifiée des résultats et engagements municipaux.')}
    </div>
  </section>

  <!-- ODD GRID -->
  <section style="position:relative; z-index:10; padding:var(--section-y) var(--gutter); background:var(--surface-sunk); border-top:1px solid var(--border-soft); border-bottom:1px solid var(--border-soft);">
    <div style="max-width:1120px; margin:0 auto;">
      <div data-reveal style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px;">
        <span style="${EYEBROW}">Les 17 objectifs</span>
        <h2 style="${SH_TITLE}">Chaque dinar relié à un objectif de développement durable.</h2>
        <span aria-hidden="true" style="${RULE}"></span>
      </div>
      <div data-reveal data-reveal-delay="0.08" data-odd-grid style="margin-top:44px; display:grid; grid-template-columns:repeat(auto-fit,minmax(112px,1fr)); gap:12px;"></div>
    </div>
  </section>

  <!-- TESTIMONIAL + PARTNERS -->
  <section style="position:relative; z-index:10; max-width:1120px; margin:0 auto; padding:var(--section-y) var(--gutter) 0;">
    <div data-reveal="scale" style="position:relative; overflow:hidden; border-radius:var(--radius-lg); border:1px solid var(--border-hairline); background:var(--surface-card); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); box-shadow:var(--shadow-lg); padding:clamp(32px,5vw,56px);">
      <span aria-hidden="true" style="position:absolute; top:4px; left:36px; font-family:var(--font-display); font-size:160px; line-height:1; font-weight:var(--fw-semibold); color:rgba(255,255,255,0.06);">“</span>
      <div style="position:relative; z-index:2; max-width:820px; margin:0 auto; text-align:center;">
        <p style="margin:0; font-family:var(--font-display); font-size:clamp(20px,2.4vw,28px); line-height:1.45; font-weight:var(--fw-light); color:var(--foam-000); text-wrap:balance;">Pour la première fois, notre conseil municipal lit son budget à travers les ODD. Les priorités deviennent évidentes, et les débats reposent enfin sur des chiffres partagés.</p>
        <span style="display:block; height:1px; width:64px; background:var(--accent); box-shadow:var(--accent-glow); margin:26px auto 22px;"></span>
        <div style="display:flex; align-items:center; justify-content:center; gap:14px;">
          <span style="width:52px; height:52px; border-radius:50%; background:linear-gradient(150deg,var(--ocean-400),var(--glow-cyan)); display:grid; place-items:center; color:var(--ocean-950); font-family:var(--font-display); font-weight:var(--fw-semibold); font-size:18px;">SM</span>
          <div style="text-align:left;">
            <p style="margin:0; font-family:var(--font-display); font-size:15px; font-weight:var(--fw-medium); color:var(--foam-000);">Salma M.</p>
            <p style="margin:2px 0 0; font-family:var(--font-body); font-size:13px; font-weight:var(--fw-semibold); color:var(--text-muted);">Directrice financière · Municipalité de Sousse</p>
          </div>
        </div>
      </div>
    </div>
    <div data-reveal style="margin-top:40px; text-align:center;">
      <p style="margin:0 0 20px; font-family:var(--font-body); font-size:var(--fs-caption); font-weight:var(--fw-semibold); letter-spacing:var(--ls-label); text-transform:uppercase; color:var(--foam-400);">En partenariat avec</p>
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:clamp(24px,5vw,56px);">
        <span style="font-family:var(--font-display); font-size:19px; font-weight:var(--fw-semibold); color:var(--foam-400); letter-spacing:-0.01em;">Ministère des Finances</span>
        <span style="font-family:var(--font-display); font-size:19px; font-weight:var(--fw-semibold); color:var(--foam-400); letter-spacing:-0.01em;">CGLU Afrique</span>
        <span style="font-family:var(--font-display); font-size:19px; font-weight:var(--fw-semibold); color:var(--foam-400); letter-spacing:-0.01em;">PNUD Tunisie</span>
        <span style="font-family:var(--font-display); font-size:19px; font-weight:var(--fw-semibold); color:var(--foam-400); letter-spacing:-0.01em;">FNVT</span>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section style="position:relative; z-index:10; max-width:1120px; margin:0 auto; padding:var(--section-y) var(--gutter);">
    <div data-reveal="scale" style="position:relative; overflow:hidden; border-radius:var(--radius-lg); padding:56px; background:radial-gradient(120% 140% at 15% 0%, var(--ocean-500), var(--ocean-800) 70%); border:1px solid var(--border-hairline); box-shadow:var(--shadow-lg);">
      <div aria-hidden="true" style="position:absolute; top:-90px; right:-40px; width:300px; height:300px; border-radius:50%; background:radial-gradient(circle, rgba(69,224,230,0.22), transparent 70%);"></div>
      <div style="position:relative; z-index:2; display:flex; flex-wrap:wrap; gap:28px; align-items:center; justify-content:space-between;">
        <div>
          <h2 style="font-family:var(--font-display); margin:0; font-size:var(--fs-h1); line-height:var(--lh-heading); font-weight:var(--fw-medium); letter-spacing:var(--ls-heading); color:var(--foam-000);">Prêt à analyser vos budgets ?</h2>
          <p style="margin:16px 0 0; max-width:560px; font-family:var(--font-body); font-size:var(--fs-body-lg); line-height:var(--lh-body); color:var(--text-secondary);">Accédez aux imports, mappings, indicateurs, tableaux de bord et rapports de la plateforme.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px;">
          <a href="/register" data-btn="primary" data-magnetic style="${BTN_LG}${BTN_PRIMARY}">Créer un compte →</a>
          <a href="/login" data-btn="secondary" style="${BTN_LG}${BTN_SECONDARY}">Se connecter</a>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer style="position:relative; z-index:10; background:var(--ocean-950); border-top:1px solid var(--border-soft); padding:56px var(--gutter) 30px;">
    <div data-grid2-footer style="max-width:var(--container-max); margin:0 auto; display:grid; grid-template-columns:minmax(240px,1.6fr) repeat(3,minmax(140px,1fr)); gap:36px;">
      <div>
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="/logo.png" alt="ODD Budget" style="height:46px; width:46px; object-fit:contain; display:block; background:var(--foam-000); border-radius:var(--radius-md); padding:3px;">
          <span style="font-family:var(--font-display); font-weight:var(--fw-semibold); font-size:18px; line-height:0.98; color:var(--foam-000);">ODD<br>Budget</span>
        </div>
        <p style="margin:18px 0 0; max-width:340px; font-family:var(--font-body); font-size:14px; line-height:var(--lh-body); color:var(--text-muted);">Plateforme tunisienne d'analyse budgétaire municipale alignée sur les Objectifs de Développement Durable.</p>
      </div>
      <div>
        <h3 style="font-family:var(--font-display); margin:0; font-size:15px; font-weight:var(--fw-medium); color:var(--foam-000);">Liens utiles</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-family:var(--font-body); font-size:14px;">
          <a data-foot href="#accueil" style="color:var(--text-muted);">Accueil</a>
          <a data-foot href="#modules" style="color:var(--text-muted);">Modules</a>
          <a data-foot href="/login" style="color:var(--text-muted);">Se connecter</a>
        </div>
      </div>
      <div>
        <h3 style="font-family:var(--font-display); margin:0; font-size:15px; font-weight:var(--fw-medium); color:var(--foam-000);">Légal</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-family:var(--font-body); font-size:14px;">
          <a data-foot href="#" style="color:var(--text-muted);">Confidentialité</a>
          <a data-foot href="#" style="color:var(--text-muted);">Conditions d'utilisation</a>
        </div>
      </div>
      <div>
        <h3 style="font-family:var(--font-display); margin:0; font-size:15px; font-weight:var(--fw-medium); color:var(--foam-000);">Contact</h3>
        <div style="margin-top:16px; display:flex; flex-direction:column; gap:11px; font-family:var(--font-body); font-size:14px;">
          <a data-foot href="mailto:contact@oddbudget.tn" style="color:var(--text-muted);">contact@oddbudget.tn</a>
          <span style="color:var(--text-muted);">+216 71 123 456</span>
        </div>
      </div>
    </div>
    <div style="max-width:var(--container-max); margin:36px auto 0; padding-top:22px; border-top:1px solid var(--border-soft); text-align:center; font-family:var(--font-body); font-size:13px; color:var(--foam-400);">© 2026 ODD Budget — Tunisie. Tous droits réservés.</div>
  </footer>
</div>`;

// Design tokens (from the Dive Club design system) scoped to #odd-root,
// plus keyframes and hover rules that plain inline styles can't express.
const TOKENS = `
#odd-root{
  --ocean-950:#04102a; --ocean-900:#061834; --ocean-800:#082247; --ocean-700:#0b3062; --ocean-600:#103f83; --ocean-500:#1856a6; --ocean-400:#2b7fd4; --ocean-300:#57a6e8; --ocean-200:#9ccbf3; --ocean-100:#d6e8f8;
  --foam-000:#ffffff; --foam-100:#e7f0fa; --foam-200:#c2d6ec; --foam-300:#92aecf; --foam-400:#6a8bb4;
  --glow-cyan:#45e0e6; --glow-magenta:#e15fd6; --glow-violet:#8a6bff; --glow-coral:#ff7a5c;
  --status-success:#3fd6a0; --status-warning:#ffc24d; --status-danger:#ff6a6a;
  --surface-card:rgba(9,32,68,0.72); --surface-raised:rgba(16,48,96,0.85); --surface-sunk:rgba(4,16,42,0.6);
  --text-primary:var(--foam-000); --text-secondary:var(--foam-200); --text-muted:var(--foam-300);
  --accent-strong:var(--ocean-400); --link:var(--ocean-200); --link-hover:var(--foam-000);
  --border-hairline:rgba(255,255,255,0.22); --border-soft:rgba(255,255,255,0.10); --border-strong:rgba(255,255,255,0.42);
  --font-display:'Poppins','Segoe UI',system-ui,sans-serif; --font-body:'Mulish',system-ui,-apple-system,sans-serif; --font-mono:'Space Mono','SFMono-Regular',ui-monospace,monospace;
  --fw-light:300; --fw-regular:400; --fw-medium:500; --fw-semibold:600; --fw-bold:700;
  --fs-display-1:84px; --fs-display-2:60px; --fs-h1:44px; --fs-h2:32px; --fs-h3:24px; --fs-title:20px; --fs-body-lg:17px; --fs-body:15px; --fs-small:13px; --fs-caption:11px;
  --lh-tight:1.04; --lh-heading:1.16; --lh-body:1.7;
  --ls-display:-0.02em; --ls-heading:-0.01em; --ls-eyebrow:0.28em; --ls-label:0.12em;
  --container-max:1200px; --gutter:32px; --section-y:96px;
  --radius-xs:2px; --radius-sm:4px; --radius-md:8px; --radius-lg:14px; --radius-pill:999px;
  --shadow-sm:0 2px 8px rgba(2,10,28,0.45); --shadow-md:0 12px 32px rgba(2,10,28,0.55); --shadow-lg:0 28px 64px rgba(2,10,28,0.65); --shadow-glow-cyan:0 0 28px rgba(69,224,230,0.45);
  --blur-glass:blur(14px) saturate(120%);
  --ease-drift:cubic-bezier(0.22,0.61,0.36,1); --ease-out:cubic-bezier(0.16,1,0.3,1); --dur-fast:160ms; --dur-base:280ms; --dur-slow:520ms;
  --rule-thin:1px; --rule-accent-w:64px;
}
#odd-root *{ box-sizing:border-box; }
#odd-root a{ text-decoration:none; }
#odd-root a[data-nav]{ transition:color var(--dur-base) var(--ease-drift); }
#odd-root a[data-nav]:hover, #odd-root a[data-foot]:hover{ color:var(--foam-000) !important; }
#odd-root [data-btn="primary"]:hover{ background:var(--ocean-300) !important; box-shadow:var(--shadow-glow-cyan) !important; }
#odd-root [data-btn="ghost"]:hover{ color:var(--foam-000) !important; border-color:var(--border-hairline) !important; }
#odd-root [data-btn="secondary"]:hover{ border-color:var(--border-strong) !important; }
#odd-root [data-module]:hover{ border-color:var(--border-hairline); background:var(--surface-card); }
/* Keep the whole Tunisia map inside the first viewport (no scroll needed). */
#odd-root tunisia-map{ display:block; width:100%; }
#odd-root tunisia-map svg{ display:block; width:auto; height:auto; max-width:100%; max-height:calc(100vh - 150px); margin-inline:0; }
@keyframes oddDrift{ 0%,100%{ transform:translateY(0) rotate(0deg); } 50%{ transform:translateY(-22px) rotate(2deg); } }
@keyframes oddCue{ 0%{ transform:translateY(0); opacity:0; } 30%{ opacity:1; } 80%{ opacity:0.15; } 100%{ transform:translateY(16px); opacity:0; } }
@keyframes oddDraw{ to{ stroke-dashoffset:0; } }
@keyframes oddRise{ from{ opacity:0; transform:translateY(10px); } to{ opacity:1; transform:translateY(0); } }
@keyframes oddArea{ to{ opacity:1; } }
@media (max-width:960px){
  #odd-root [data-grid2]{ grid-template-columns:1fr !important; }
  #odd-root [data-sticky]{ position:static !important; }
}
@media (max-width:640px){
  #odd-root [data-nav-links]{ display:none !important; }
  #odd-root [data-grid2-footer]{ grid-template-columns:1fr 1fr !important; }
}
@media (prefers-reduced-motion: reduce){
  #odd-root *{ animation:none !important; }
}
`;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector('script[data-odd="' + src + '"]')) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.dataset.odd = src;
    s.onload = () => resolve();
    s.onerror = () => reject();
    document.head.appendChild(s);
  });
}

export default function Home() {
  const hostRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Route the landing's internal links (/login, /register) through Next's client
  // router instead of full-document navigation. This turns a hard white reload
  // into an instant SPA transition. Hash links (#modules) and external links
  // keep their default behaviour. Prefetch the auth routes so the push is warm.
  useEffect(() => {
    router.prefetch('/login');
    router.prefetch('/register');
    const host = hostRef.current;
    if (!host) return;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement)?.closest?.('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      // Only intercept same-origin path navigations (start with a single "/").
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;
      e.preventDefault();
      router.push(href);
    };
    host.addEventListener('click', onClick);
    return () => host.removeEventListener('click', onClick);
  }, [router]);

  useEffect(() => {
    // Fonts (Poppins / Mulish / Space Mono) — nearest-match to the handoff.
    if (!document.getElementById('odd-fonts')) {
      const l = document.createElement('link');
      l.id = 'odd-fonts';
      l.rel = 'stylesheet';
      l.href =
        'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Mulish:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap';
      document.head.appendChild(l);
    }
    // Design tokens + keyframes + responsive/hover rules.
    if (!document.getElementById('odd-tokens')) {
      const st = document.createElement('style');
      st.id = 'odd-tokens';
      st.textContent = TOKENS;
      document.head.appendChild(st);
    }

    let cancelled = false;

    // Interactive Tunisia map — d3 + topojson from CDN, then the web component.
    Promise.all([
      loadScript('https://unpkg.com/d3@7.9.0/dist/d3.min.js'),
      loadScript('https://unpkg.com/topojson-client@3.1.0/dist/topojson-client.min.js'),
    ])
      .then(() => loadScript('/tunisia-map.js'))
      .then(() => {
        // The <tunisia-map> element is already in the DOM (via innerHTML) before
        // the web component is defined, so connectedCallback never fired. Upgrade
        // existing elements so the browser recognises them.
        document.querySelectorAll('tunisia-map').forEach((el: any) => {
          customElements.upgrade(el);
          if (typeof el.connectedCallback === 'function') el.connectedCallback();
        });
      })
      .catch(() => {});

    const setup = () => {
      if (cancelled) return;
      const root = document.getElementById('odd-root');
      if (!root) return;
      const reduce =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 17 ODD tiles (official SDG palette on frosted-glass cards).
      const grid = root.querySelector('[data-odd-grid]');
      if (grid && !grid.childElementCount) {
        const odd = [
          ['01', 'Pauvreté', '#e5243b'], ['02', 'Faim', '#dda63a'], ['03', 'Santé', '#4c9f38'],
          ['04', 'Éducation', '#c5192d'], ['05', 'Égalité', '#ff3a21'], ['06', 'Eau propre', '#26bde2'],
          ['07', 'Énergie', '#fcc30b'], ['08', 'Travail', '#a21942'], ['09', 'Industrie', '#fd6925'],
          ['10', 'Inégalités', '#dd1367'], ['11', 'Villes', '#fd9d24'], ['12', 'Consommation', '#bf8b2e'],
          ['13', 'Climat', '#3f7e44'], ['14', 'Vie aquatique', '#0a97d9'], ['15', 'Vie terrestre', '#56c02b'],
          ['16', 'Paix', '#00689d'], ['17', 'Partenariats', '#19486a'],
        ];
        odd.forEach(([n, label, c]) => {
          const t = document.createElement('div');
          t.setAttribute('data-lift', '');
          t.style.cssText =
            'aspect-ratio:1/1; border-radius:var(--radius-md); background:var(--surface-card); backdrop-filter:var(--blur-glass); -webkit-backdrop-filter:var(--blur-glass); border:1px solid var(--border-hairline); padding:14px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:var(--shadow-sm);';
          t.innerHTML =
            '<span style="font-family:var(--font-display); font-size:22px; font-weight:var(--fw-semibold); line-height:1; color:' + c + ';">' + n + '</span>' +
            '<span style="display:block; height:3px; width:24px; border-radius:2px; background:' + c + ';"></span>' +
            '<span style="font-family:var(--font-body); font-size:11px; font-weight:var(--fw-semibold); line-height:1.2; color:var(--text-secondary);">' + label + '</span>';
          grid.appendChild(t);
        });
      }

      // Scroll reveals (progressive enhancement; skipped when reduced-motion).
      const reveals = Array.from(root.querySelectorAll('[data-reveal]'));
      if (!reduce) {
        reveals.forEach((el: any) => {
          const dir = el.getAttribute('data-reveal');
          const tf =
            dir === 'left' ? 'translateX(-34px)' : dir === 'right' ? 'translateX(34px)' : dir === 'scale' ? 'scale(0.96)' : 'translateY(30px)';
          el.style.opacity = '0';
          el.style.transform = tf;
          el.style.transition =
            'opacity 0.8s cubic-bezier(0.22,0.68,0.24,1), transform 0.8s cubic-bezier(0.22,0.68,0.24,1)';
          el.style.willChange = 'opacity, transform';
        });
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((e: any) => {
              if (e.isIntersecting) {
                const d = parseFloat(e.target.getAttribute('data-reveal-delay') || '0');
                e.target.style.transitionDelay = d + 's';
                e.target.style.opacity = '1';
                e.target.style.transform = 'none';
                io.unobserve(e.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
        );
        reveals.forEach((el) => io.observe(el));
      }

      // Count-up on the KPI numbers.
      const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      const runCount = (el) => {
        const target = parseFloat(el.getAttribute('data-count'));
        const suffix = el.getAttribute('data-suffix') || '';
        if (isNaN(target)) return;
        if (reduce) {
          el.textContent = fmt(target) + suffix;
          return;
        }
        const dur = 1400,
          start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = fmt(target * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      const counters = Array.from(root.querySelectorAll('[data-count]'));
      if (reduce) {
        counters.forEach(runCount);
      } else {
        const cio = new IntersectionObserver(
          (entries) => {
            entries.forEach((e: any) => {
              if (e.isIntersecting) {
                runCount(e.target);
                cio.unobserve(e.target);
              }
            });
          },
          { threshold: 0.6 }
        );
        counters.forEach((el) => cio.observe(el));
      }

      // Module switcher — hover/focus a module to drive the preview panel.
      const btns = Array.from(root.querySelectorAll('[data-module]'));
      const panel = root.querySelector('[data-preview]');
      const widths = ['84%', '62%', '46%'];
      (self as any)._active = 0;
      const activate = (i) => {
        if (!btns.length) return;
        btns.forEach((b: any, idx) => {
          const on = idx === i;
          b.style.background = on ? 'var(--surface-card)' : 'var(--surface-sunk)';
          b.style.borderColor = on ? 'var(--border-hairline)' : 'var(--border-soft)';
          b.style.boxShadow = on ? 'var(--shadow-md)' : 'none';
          const bar = b.querySelector('[data-mod-bar]');
          if (bar) bar.style.opacity = on ? '1' : '0';
        });
        const b: any = btns[i];
        const color = b.getAttribute('data-color');
        if (panel) {
          const glow: any = panel.querySelector('[data-p-glow]');
          if (glow) glow.style.background = 'radial-gradient(circle,' + color + ',transparent 70%)';
          const set = (sel, val) => {
            const n = panel.querySelector(sel);
            if (n) n.textContent = val;
          };
          set('[data-p-eyebrow]', b.getAttribute('data-eyebrow'));
          set('[data-p-title]', b.getAttribute('data-title'));
          set('[data-p-desc]', b.getAttribute('data-desc'));
          set('[data-p-metric]', b.getAttribute('data-metric'));
          set('[data-p-metriclabel]', b.getAttribute('data-metriclabel'));
          const pmetric: any = panel.querySelector('[data-p-metric]');
          if (pmetric) pmetric.style.color = color;
          const picon: any = panel.querySelector('[data-p-icon]');
          const bicon = b.querySelector('[data-mod-icon]');
          if (picon && bicon) {
            picon.innerHTML = bicon.innerHTML;
            picon.style.color = color;
          }
          const details = (b.getAttribute('data-details') || '').split('|');
          Array.from(panel.querySelectorAll('[data-detail-row]')).forEach((row: any, idx) => {
            if (details[idx]) {
              row.style.display = '';
              const l = row.querySelector('[data-d-label]');
              if (l) l.textContent = details[idx];
              const p = row.querySelector('[data-d-pct]');
              if (p) p.textContent = widths[idx];
              const bar: any = row.querySelector('[data-d-bar]');
              if (bar) {
                bar.style.background = color;
                if (!reduce) {
                  bar.style.width = '0%';
                  requestAnimationFrame(() =>
                    requestAnimationFrame(() => {
                      bar.style.width = widths[idx];
                    })
                  );
                } else {
                  bar.style.width = widths[idx];
                }
              }
            } else row.style.display = 'none';
          });
        }
        (self as any)._active = i;
      };
      btns.forEach((b, idx) => {
        b.addEventListener('mouseenter', () => {
          activate(idx);
          (self as any)._pause && (self as any)._pause();
        });
        b.addEventListener('click', () => activate(idx));
        b.addEventListener('focus', () => activate(idx));
      });
      activate(0);

      // Gentle auto-rotate through modules; pauses on interaction.
      const startRotate = () => {
        if (reduce) return;
        (self as any)._rot = window.setInterval(
          () => activate(((self as any)._active + 1) % btns.length),
          5200
        );
      };
      (self as any)._pause = () => {
        if ((self as any)._rot) {
          window.clearInterval((self as any)._rot);
          (self as any)._rot = null;
        }
      };
      if (btns.length) startRotate();
      const list = root.querySelector('[data-module-list]');
      if (list) {
        list.addEventListener('mouseenter', () => (self as any)._pause());
        list.addEventListener('mouseleave', () => {
          if (!(self as any)._rot && btns.length) startRotate();
        });
      }

      // Magnetic buttons — subtle cursor-follow on the primary CTAs.
      if (!reduce) {
        Array.from(root.querySelectorAll('[data-magnetic]')).forEach((btn: any) => {
          btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            btn.style.transform =
              'translate(' +
              (e.clientX - r.left - r.width / 2) * 0.14 +
              'px,' +
              (e.clientY - r.top - r.height / 2) * 0.2 +
              'px)';
          });
          btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0,0)';
          });
        });
      }
    };

    const t = setTimeout(setup, 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
      if ((self as any)._rot) {
        window.clearInterval((self as any)._rot);
        (self as any)._rot = null;
      }
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: HTML }} />;
}
