# DJ UCH Website Handoff

## Production status

- Production site: [djuch.com](https://djuch.com)
- Netlify site: `djuch` (`a98e3bef-688a-4472-a9e2-afa8c95924cf`)
- Latest verified production deploy: `6a6f8280b31e9649f7960965`
- Netlify build configuration uses `npm run build`, publishes `out`, bundles `netlify/functions`, and runs on Node 20.
- The latest production build passed and prerendered all public routes.

## DNS and hosting

- The custom apex domain `https://djuch.com` serves the Netlify site over HTTPS.
- `https://www.djuch.com` redirects to `https://djuch.com/`.
- GoDaddy remains the DNS provider in the owner’s workflow; exact GoDaddy record values were not changed or recorded in this repository. Verify them in GoDaddy/Netlify if DNS ownership or renewal details are needed.

## Booking flow

- `netlify/functions/booking-lead.js` uses an origin-aware allowlist for:
  - `https://djuch.com`
  - `https://www.djuch.com`
  - `https://djuch.netlify.app`
- No wildcard CORS origin is used. OPTIONS preflight was verified for the approved origins.
- One live, clearly labeled test inquiry using non-personal test data was submitted successfully; the form displayed `Inquiry Received` with no browser error.
- The website/function acceptance was confirmed, but downstream GoHighLevel receipt was not independently confirmed from available read-only access.

## Live image updates

- Homepage hero: `IMG_4100.jpg`
- Homepage CTA/footer photo: `IMG_1999.JPG`
- Clients → Corporate Events card: `IMG_4098_2.jpg`

The other Clients cards, layout, responsive image behavior, accessibility alt text, and image configuration were preserved.

## Verified routes

The following public routes build and prerender successfully:

`/`, `/about`, `/booking`, `/clients`, `/experiences`, `/experiences/corporate`, `/experiences/mr-martin-piano`, `/experiences/private`, `/media`, `/music`, `/privacy-policy`, `/terms`

## Future notes

- Several visible calls to action and media/press cards still use placeholder `#` links; replace them when the final destinations are available.
- Audio and video playback depends on `NEXT_PUBLIC_MIX_AUDIO_BASE_URL` and `NEXT_PUBLIC_MEDIA_ASSET_BASE_URL` being configured in Netlify production.
- The repository’s broad `npm run lint` can scan generated `.netlify` artifacts; source/function lint was verified separately with `npx eslint src netlify`.
