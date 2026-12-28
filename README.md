This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Moduł dla szkół

Ekrany `/szkola/*` i `/admin` (statystyki, szkoły i administratorzy) korzystają z API EduBackend (opis: `docs/modul-szkolny.md` w tamtym repozytorium).

- Tokeny są w ciasteczkach `httpOnly`. Przeglądarka woła `/api/backend/*` i `/api/session/*`, a serwer Next.js dokłada token. Quiz na żywo łączy się z API bezpośrednio, jednorazowym biletem.
- Uczniowie dołączają do quizu w aplikacji. Kod QR na tablicy to `https://app.do-mat.pl/?quiz=<kod pokoju>&klasa=<kod klasy>`. Ekran `/szkola/gra` zostaje jako zapasowy.
- `proxy.ts` wpuszcza na ekrany tylko właściwą rolę. O dostępie do danych decyduje i tak API.
- `DOMAT_API_URL` (opcjonalnie) zmienia adres API. Domyślnie `https://api.do-mat.pl`. Lokalnie: `DOMAT_API_URL=http://localhost:5117 npm run dev`.

## Test braków

Strona główna i `/test`: wybór klasy, 10 zadań bez konta i diagnoza: wynik, paski dziedzin i braki. Przeglądarka pyta API bezpośrednio (`/api/gap-test`), bo limit prób liczy się po adresie IP. Klasy są w `lib/school/curriculum.ts`. Link do aplikacji ma `?test=<losowy numer testu>&poziom=<klasa>`, a aplikacja po zalogowaniu przenosi wynik na konto.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
