// Redirige www.ezevallejo.com → ezevallejo.com y sirve los archivos estáticos de /public.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.ezevallejo.com') {
      url.hostname = 'ezevallejo.com';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
