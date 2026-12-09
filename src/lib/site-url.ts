/* oxlint-disable no-restricted-properties -- Single env boundary for this static docs site (no packages/env). */

export const siteUrl = (): string => {
  const env = process.env.VERCEL_ENV;

  if (env === "production") {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

    if (host === undefined || host === "") {
      throw new Error(
        "VERCEL_PROJECT_PRODUCTION_URL must be set when VERCEL_ENV=production."
      );
    }

    return `https://${host}`;
  }

  if (env === "preview") {
    const host = process.env.VERCEL_URL;

    if (host === undefined || host === "") {
      throw new Error("VERCEL_URL must be set when VERCEL_ENV=preview.");
    }

    return `https://${host}`;
  }

  return "http://localhost:3000";
};
