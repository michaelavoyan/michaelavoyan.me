const APEX = 'https://michaelavoyan.me';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // Build the target from the fixed apex origin and assign the path/search,
    // so a path like //evil.example (or a backslash variant) can never turn
    // into a scheme-relative redirect off the site.
    const target = new URL(APEX);
    target.pathname = url.pathname;
    target.search = url.search;
    return Response.redirect(target.toString(), 301);
  },
};
