# PrimeDev

Site PrimeDev avec la division **PrimeDev Academic Support** (accompagnement rapports de stage et PFE).

Stack : Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Prisma 6 (SQLite en local) · e-mails via Gmail (script Google `docs/google-mail-script.gs`).

## Démarrer en local

```powershell
npm install
copy .env.example .env   # puis remplir SESSION_SECRET et ADMIN_PASSWORD
npm run setup            # crée la base et insère services, formules, tarifs et le compte admin
npm run dev
```

- Site : http://localhost:3000 (redirige vers `/fr`)
- Administration : http://localhost:3000/fr/admin (identifiants `ADMIN_EMAIL` / `ADMIN_PASSWORD` du `.env`)

Sans `MAIL_SCRIPT_URL`, les e-mails ne partent pas : ils sont enregistrés dans `storage/outbox/*.html` pour être relus dans un navigateur.

## Langues (FR par défaut)

- Toutes les pages sont sous `/fr`, `/en` ou `/ar`. `/` et toute URL sans langue redirigent vers `/fr`.
- Le sélecteur FR | EN | AR enregistre le choix dans le cookie `PRIMEDEV_LOCALE` (1 an). Les visites suivantes s'ouvrent dans cette langue.
- La langue du navigateur n'est jamais utilisée. Sans cookie, c'est toujours le français.
- L'arabe active `dir="rtl"` uniquement quand il est choisi.
- Textes : `src/i18n/dictionaries/{fr,en,ar}.ts`. Routage : `src/proxy.ts`.

## Academic Support

| Fonction | Où |
| --- | --- |
| Section page d'accueil | `src/components/AcademicHighlight.tsx` |
| Page services + formules | `/[lang]/academic-support` |
| Formulaire de demande | `/[lang]/academic-support/request` → `POST /api/academic-requests` |
| Devis côté étudiant (accepter / refuser) | `/[lang]/academic-support/quote/[token]` |
| Administration | `/[lang]/admin` (tableau de bord, demandes, tarifs, formules, promotions, spécialistes) |

À la soumission : référence unique (`PDA-AAMMJJ-XXXXX`), enregistrement en base, fichiers stockés hors de `/public` (`storage/uploads`, téléchargeables uniquement par un admin connecté), puis message de confirmation à l'écran. Aucun e-mail n'est envoyé à cette étape : les nouvelles demandes se consultent dans l'admin.

**Aucun prix n'est codé en dur.** Les prix des services (sur devis / prix fixe / par page), des formules, les coefficients de complexité et de délai, le prix minimum, la devise et les promotions sont modifiables dans l'administration. Un devis est calculé ainsi, et chaque valeur peut être corrigée à la main :

```
total = max(prix minimum, prix de base × coef. complexité × coef. délai) − promotion − remise
```

## Production

1. Passer `provider = "postgresql"` dans `prisma/schema.prisma` et mettre une URL Postgres dans `DATABASE_URL`.
2. Définir `APP_URL`, `SESSION_SECRET`, `MAIL_SCRIPT_URL`, `MAIL_SCRIPT_SECRET` (script Google déployé) et `TEAM_EMAIL`.
3. Les fichiers envoyés sont écrits sur disque (`UPLOAD_DIR`) : prévoir un disque persistant.
4. `npm run build` puis `npm start`.
