# Carpoli — Persian Carpet Gallery

A Next.js App Router project with an editorial storefront, full-carpet photography, and an animated exhibition room.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production, run `npm run build` followed by `npm start`.

## Features

- Responsive gallery with filtering, search, price sorting, and saved pieces.
- Exhibition viewer with an animated reveal, full-rug/detail viewing, previous/next navigation, stories, and specifications.
- Add-carpet form with photograph upload, preview, story, origin, material, dimensions, and price.
- Browser-local persistence for uploaded carpets, favorites, inquiries, and newsletter preview registration.
- Accessible dialogs, keyboard focus containment, Escape dismissal, and reduced-motion support.
- English / فارسی language tabs with persistent selection, full Persian interface and sample-story translations, right-to-left layout, Persian typography, and localized numbers and dollar prices.

## Languages

Use the EN / فارسی control in the header to switch languages. Translations live in `lib/i18n.ts`; the language provider is in `components/language-provider.tsx`, and RTL styles are in `app/localization.css`. Your language choice is saved in this browser. Category and material values retain stable internal identifiers, so filters and saved carpets continue to work across language changes. User-uploaded names and stories remain in the language entered by their author.

## Sample content

The starter collection uses real historical carpet photographs from Wikimedia Commons. Each piece links to its source and licensing/provenance information. Prices are illustrative; the museum pieces pictured are not for sale. Replace the entries in `lib/carpets.ts` with your actual inventory and licensed photographs before selling.

Uploads and inquiries are saved in localStorage on the current device. The sample does not send email, process payments, or share inventory between visitors. Connect a database, object storage, email provider, and payment service for a live shop. Carpet photographs are bundled locally under `public/carpets`; `npm run fetch-assets` refreshes them from the attributed Wikimedia sources. The interface provides an explicit fallback if a photograph cannot load.

## Checks

```sh
npm run typecheck
npm run build
```
