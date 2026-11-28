/* Providea Loyalty demo · public config. Nothing secret goes in this file: it is served to every visitor.
   INVITE_API        the invite Worker URL (providea/workers/loyalty-invite), e.g. 'https://providea-loyalty-invite.<account>.workers.dev'.
                     Empty = preview mode: no email is sent; the page shows the email it would send, and its link works in this browser only.
   MODE              'preview' while INVITE_API is empty, 'live' once it is set (the page follows INVITE_API either way).
   TURNSTILE_SITEKEY optional Cloudflare Turnstile site key (public). Set it together with the Worker's TURNSTILE_SECRET. */
window.PL_CONFIG = {
  INVITE_API: '',
  MODE: 'preview',
  TURNSTILE_SITEKEY: ''
};
