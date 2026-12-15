const TEN_MINUTES = 10 * 60 * 1000;

/**
 * Render puts a free service to sleep after 15 minutes without visitors, and the
 * next visitor then waits about a minute on Render's own loading page. During the
 * day the site therefore visits itself every 10 minutes.
 *
 * It is left to sleep from 1:00 to 7:00 (Tunis): the 750 free hours per month are
 * shared by every free service of the account, and all of them stop once used up.
 * .github/workflows/wake-site.yml wakes it in the morning.
 *
 * Not needed on a paid Render plan: set KEEP_AWAKE=off there.
 */
export function register() {
  const url = process.env.RENDER_EXTERNAL_URL;
  if (process.env.NEXT_RUNTIME !== "nodejs" || !url || process.env.KEEP_AWAKE === "off") return;
  setInterval(() => {
    const tunisHour = (new Date().getUTCHours() + 1) % 24;
    if (tunisHour >= 1 && tunisHour < 7) return;
    fetch(`${url}/api/health`, { cache: "no-store" }).catch(() => {});
  }, TEN_MINUTES).unref();
}
