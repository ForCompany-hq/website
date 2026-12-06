/**
 * Site-wide settings that are not translated copy.
 * Values set to `null` are not decided yet: the page shows a placeholder.
 */
export const site = {
  /** Production URL. Set NEXT_PUBLIC_SITE_URL once the domain is connected. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  // TODO(ceo): contact email, e.g. hello@<domain>.
  email: null as string | null,

  social: {
    // TODO(ceo): channel and account links. Until then the links point to "#".
    youtube: null as string | null,
    instagram: null as string | null,
    linkedin: null as string | null,
  },
} as const;
