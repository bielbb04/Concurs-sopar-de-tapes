# Mangos — Sopar de Tapes de Nadal

Aplicació web en català per al concurs secret de tapes de Nadal del grup **Mangos**, construïda amb **Next.js (App Router)**, **Neon (Lakebase Postgres + Managed Auth)** i **Drizzle ORM**, preparada per desplegar a **Vercel**.

## Funcionalitats

- **Comptes d'usuari (Neon Auth):** Registre i inici de sessió amb correu i contrasenya. El primer compte registrat es converteix automàticament en **Administrador** (o bé es pot definir `ADMIN_EMAIL`).
- **Tapes anònimes (1 per participant):** Cada Mango inscriu una tapa (nom, tipus *Freda / Calenta / Dolça / Altres*, descripció, al·lèrgens i notes de servei). La carta mostra números aleatoris (`Tapa #1`, `Tapa #2`, ...) i oculta els autors fins a la revelació final.
- **Votacions multicriteri (1–10):** Quan s'obre la fase de votacions, cada participant puntua totes les altres tapes en **Sabor**, **Presentació** i **Originalitat** (més un comentari anònim opcional). No es pot votar la pròpia tapa.
- **Resultats i revelació:** Podi oficial, premis per categories (*Millor Sabor*, *Millor Presentació*, *Més Original*) i revelació completa dels xefs.
- **Panell d'administració (`/admin`):** Control de fases (*Inscripcions* → *Votacions* → *Resultats*), edició de dades/normes de l'esdeveniment, gestió de participants (nom, rol d'admin, bloqueig, eliminació), moderació/edició de tapes i gestió/reinici de vots.

## Desenvolupament local

1. Assegura't que `.env.local` conté les variables de Neon (generades amb `neon env pull` o `neon deploy`) i `NEON_AUTH_COOKIE_SECRET`.
2. Sincronitza l'esquema amb Lakebase Postgres:
   ```bash
   npm run db:push
   ```
3. Inicia el servidor de desenvolupament:
   ```bash
   npm run dev
   ```

## Desplegament a Vercel

1. Puja el projecte a un repositori de GitHub/GitLab/Bitbucket i importa'l a **Vercel**.
2. Afegeix aquestes variables d'entorn a Vercel (**Project Settings → Environment Variables**):
   - `DATABASE_URL`
   - `DATABASE_URL_UNPOOLED`
   - `NEON_AUTH_BASE_URL`
   - `NEON_AUTH_JWKS_URL`
   - `NEON_AUTH_COOKIE_SECRET`
   - *(Opcional)* `ADMIN_EMAIL`
3. Un cop desplegat, registra el domini de producció (i qualsevol domini de preview) a la llista de dominis confiats de Neon Auth:
   ```bash
   neon neon-auth domain add https://el-teu-domini.vercel.app
   ```
