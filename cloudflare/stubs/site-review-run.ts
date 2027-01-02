// The review opens a browser on this machine, which Workers cannot do. With VERCEL_ENV=production
// (wrangler.jsonc) the route only refuses or forwards to SITE_REVIEW_WORKER_URL and never gets here.
export async function reviewSite(): Promise<never> {
  throw new Error('site review does not run on Workers')
}
