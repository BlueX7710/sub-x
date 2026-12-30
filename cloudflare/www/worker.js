export default {
  fetch(req) {
    const u = new URL(req.url);
    return Response.redirect('https://subxcubing.com' + u.pathname + u.search, 308);
  }
};
