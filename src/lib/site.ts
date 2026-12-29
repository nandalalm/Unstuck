/* Change to true when search engines may list the site. Link previews work either way. */
export const allowSearchEngines = false;

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000"),
);
