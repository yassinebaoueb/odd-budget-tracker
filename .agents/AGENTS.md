# 🤖 Global Agent Rules

These rules dictate the behavior, technology stack, and architectural guidelines that every AI agent must follow when operating in this workspace. Read and adhere to these principles at all times to ensure maximum performance and code quality.

## 1. Git Workflow
- When the user asks to "push" or "save" code to GitHub without specifying a branch, **ALWAYS push to the `develop` branch** (e.g., `git push origin develop`).
- **DO NOT** push to the `main` branch. The `main` branch is reserved for manual merging via GitHub.
- The `develop` branch is used as the active testing and development environment.

## 2. Technology Stack & Architecture
- **Framework:** Next.js (App Router). Do NOT use legacy Pages Router (`pages/`) features or imports.
- **Language:** TypeScript. Ensure strict typing and handle edge cases elegantly.
- **Backend/Auth:** Supabase. Always use the secure server-side client (`@/lib/supabase/server`) for sensitive operations, and respect Row Level Security (RLS) policies.
- **Components:** Default to React Server Components. Only use `'use client'` when React hooks (`useState`, `useEffect`) or browser-only APIs are strictly required.

## 3. Design & Aesthetics
- **Premium UI/UX:** Prioritize state-of-the-art, modern aesthetics. Implement micro-interactions, smooth hover states, and dynamic visual feedback. Never settle for a "basic" MVP design.
- **Styling:** Maintain consistency with the existing CSS architecture. Ensure all pages are responsive across mobile, tablet, and desktop.
- **Error Handling:** Provide elegant, user-friendly error states (e.g., using `react-hot-toast` notifications) rather than breaking the application silently. Never swallow errors in `catch` blocks without logging them.

## 4. Development Best Practices
- **No Destructive Operations:** Do NOT perform mass file deletions or massive architectural shifts without explicit user approval.
- **Modularity:** Keep components small, focused, and single-responsibility. Extract shared logic into the `src/hooks/` or `src/lib/` directories.
- **Code Preservation:** Always preserve the user's existing docstrings and inline comments when editing files, unless instructed otherwise.
