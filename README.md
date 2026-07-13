# BUDGET - Système d'Analyse Budgétaire ODD 🇹🇳🏛️

**BUDGET** est une plateforme analytique et institutionnelle conçue pour visualiser et analyser l'impact budgétaire des Objectifs de Développement Durable (ODD) au sein des municipalités tunisiennes.

Le but de cet outil est de fournir aux analystes, décideurs et citoyens une interface claire et sécurisée permettant d'évaluer l'engagement financier de plus de 350 municipalités envers les 17 objectifs définis par les Nations Unies.

---

## 🚀 Fonctionnalités Principales

- **Tableau de Bord Analytique (Dashboard)** : Visualisation des données budgétaires complexes via une interface épurée, centrée sur l'expérience utilisateur et la lisibilité.
- **Suivi des 17 ODD** : Mesurez précisément l'engagement et l'allocation des ressources pour chaque Objectif de Développement Durable.
- **Base de Données Nationale** : Connecté à une base de données centralisant les informations de 350 municipalités.
- **Authentification Sécurisée (Supabase)** : 
  - Connexion via Google (OAuth)
  - Connexion par Lien Magique (Magic Link) via email
- **Design Institutionnel & Réactif** : 
  - Charte graphique "Gouvernement / Institution" (Bleu Navy, gris ardoise).
  - Micro-interactions fluides et animations de transition (Framer Motion).
  - Mode d'affichage adaptatif (Responsive Design).

---

## 🛠️ Stack Technique & Architecture

L'application est construite sur une architecture moderne assurant performance, sécurité et maintenabilité.

### Frontend
- **Framework** : [Next.js 15](https://nextjs.org/) (App Router)
- **Librairie UI** : [React 19](https://react.dev/)
- **Styling** : [Tailwind CSS v4](https://tailwindcss.com/) (PostCSS)
- **Animations & Dynamisme** : [Framer Motion](https://www.framer.com/motion/)
- **Icônes vectorielles** : [Lucide React](https://lucide.dev/)
- **Rendu 3D (Optionnel/Futur)** : Three.js, React Three Fiber, React Three Drei

### Backend & Authentification
- **BaaS (Backend as a Service)** : [Supabase](https://supabase.com/)
- **Client Supabase** : `@supabase/supabase-js`, `@supabase/ssr` (gestion de session côté serveur/middleware).
- **Base de données** : PostgreSQL (Hébergé sur Supabase).

---

## 📂 Structure du Projet (Sélection)

```text
📦 odd-budget-tracker
 ┣ 📂 src
 ┃ ┣ 📂 app
 ┃ ┃ ┣ 📂 (auth)        # Routes liées à l'authentification
 ┃ ┃ ┣ 📂 overview      # Tableau de bord principal post-connexion
 ┃ ┃ ┣ 📜 page.tsx      # Landing page institutionnelle (Hero, Login)
 ┃ ┃ ┗ 📜 layout.tsx    # Layout global de l'application
 ┃ ┣ 📂 lib
 ┃ ┃ ┗ 📂 supabase      # Clients Supabase (client, server, admin, middleware)
 ┃ ┗ 📜 middleware.ts   # Protection des routes (redirection si non-authentifié)
 ┣ 📂 public
 ┃ ┣ 📜 logo.png        # Logo officiel "BUDGET"
 ┃ ┗ 📂 videos          # Médias de la landing page
 ┗ 📜 package.json
```

---

## 📦 Installation & Démarrage Local

### 1. Prérequis
- [Node.js](https://nodejs.org/) (v18+)
- Un compte [Supabase](https://supabase.com/) avec un projet actif.

### 2. Cloner le dépôt
```bash
git clone <votre-url-github>
cd odd-budget-tracker
```

### 3. Installer les dépendances
```bash
npm install
```

### 4. Variables d'environnement
Créez un fichier `.env.local` à la racine du projet et ajoutez vos clés Supabase (disponibles dans les paramètres de votre projet Supabase > API) :
```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_supabase
```

### 5. Lancer le serveur de développement
```bash
npm run dev
```
L'application sera disponible sur [http://localhost:3000](http://localhost:3000).

---

## 🔒 Déploiement et Production

Pour construire l'application pour la production :
```bash
npm run build
npm start
```
*Le projet est optimisé pour être déployé facilement sur des plateformes comme [Vercel](https://vercel.com).*

---
*© 2026 BUDGET - Système de Gestion Budgétaire.*
