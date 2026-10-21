/* SevaCoin site configuration (public values only: nothing here is secret).
   This static site has no server-side environment, so the IDs that SEO-LAUNCH.md expects in env vars live here.
   The GTM loader in index.html does nothing until gtmId looks like a real container ID. */
window.SEVA_CONFIG = {
  gtmId: "",            /* [[TODO: GTM container ID, e.g. "GTM-XXXXXXX"]]  GA4 is configured inside the container */
  siteUrl: "https://sevacoin.com"   /* [[TODO: confirm the final live domain]] */
};
