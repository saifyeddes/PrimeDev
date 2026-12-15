const TEN_MINUTES = 10 * 60 * 1000;

/**
 * Render puts a free service to sleep after 15 minutes without visitors, and the
 * next visitor then waits about a minute on Render's own loading page. The site
 * therefore visits itself every 10 minutes, day and night.
 *
 * Limit: the 750 free hours per month are shared by every free service of the
 * Render account, and all of them stop once used up. This site alone takes up to
 * 744, so the account's other free services have to stay unused or suspended.
 *
 * Not needed on a paid Render plan: set KEEP_AWAKE=off there.
 */
export function register() {
  const url = process.env.RENDER_EXTERNAL_URL;
  if (process.env.NEXT_RUNTIME !== "nodejs" || !url || process.env.KEEP_AWAKE === "off") return;
  setInterval(() => {
    fetch(`${url}/api/health`, { cache: "no-store" }).catch(() => {});
  }, TEN_MINUTES).unref();
}
