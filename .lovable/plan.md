# Daoud Building Showcase Website

## Scope
Build the French-language, frontend-only company website described in the supplied brief, using the existing TanStack Start project structure. Keep business and product facts in typed modules; do not add a database, backend, prices, or invented company claims.

## Pages and shared experience
- Replace `/` with the complete home page and add `/entreprise`, `/produits`, `/produits/$categorie`, `/produits/$categorie/$slug`, `/galerie`, and `/contact`.
- Build the responsive branded header, product navigation, footer, WhatsApp shortcut, and back-to-top control.
- Present the four product ranges and eleven supplied references with specs, use cases, and quote links; include category filtering and paving-thickness selection.
- Create brand-consistent product and manufacturing illustrations as SVGs, a gallery with keyboard-friendly lightbox, and a three-step quote form that prepares WhatsApp and email messages without transmitting or storing submissions.

## Visual direction
Use the supplied Daoud Building marks, the brief's industrial-premium blue/navy/red palette, sharp geometry, technical dimension lines, and the block-and-orbit logo motif. Establish design tokens centrally, add motion with reduced-motion support, and make all pages usable from 360px to wide desktop.

## Technical approach
- Follow the existing TanStack file-based routing and shared root layout; provide unique French page metadata and LocalBusiness structured data.
- Keep company details and product specifications in typed source modules; keep the quote-message formatter isolated for a future integration.
- Use existing form dependencies where available, and add only dependencies required for the specified motion or form interactions.
- Update project architecture guidance for the new route/data organization; update the favicon from the provided pictogram.

## Verification
Exercise navigation, product filtering/details, gallery lightbox, and quote form outcomes in the live preview; run relevant tests and check build/runtime logs and mobile layout before completion.
