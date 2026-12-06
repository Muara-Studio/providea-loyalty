/* Providea Loyalty demo · public config. Nothing secret goes in this file: it is served to every visitor.
   INVITE_API        the invite Worker URL (providea/workers/loyalty-invite), e.g. 'https://providea-loyalty-invite.<account>.workers.dev'.
                     It sends the sign-in link (/invite) and the access request (/access) from hello@providea.com.au, with a copy of
                     each request to hello@. Empty = preview mode: no email is sent, the sign-in form opens the demo straight away
                     (this browser only), and the access form opens the visitor's mail app.
   MODE              'preview' while INVITE_API is empty, 'live' once it is set (the page follows INVITE_API either way).
   TURNSTILE_SITEKEY optional Cloudflare Turnstile site key (public). Set it together with the Worker's TURNSTILE_SECRET. */
window.PL_CONFIG = {
  INVITE_API: 'https://providea-loyalty-invite.providea-loyalty-invite.workers.dev',
  MODE: 'live',
  TURNSTILE_SITEKEY: ''
};
