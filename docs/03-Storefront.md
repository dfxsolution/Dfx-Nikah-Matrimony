# 03-Storefront

## Layout Structure
The storefront utilizes Next.js App Router route groups to isolate public marketing pages (`/about`, `/how-it-works`) from the authenticated user portal (`/home`, `/matches`, `/chat`).

## SEO & Accessibility
- Title tags and meta descriptions are configured in layout metadata.
- Images utilize lazy loading.
- Semantic HTML tags are strictly applied for screen readers.
- H1 heading hierarchy is enforced per page.
