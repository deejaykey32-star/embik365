export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();

  // 1. Kanonizacja domen głównych: www -> apex (301)
  if (hostname === 'www.widokinaraj.pl') {
    const targetUrl = new URL(context.request.url);
    targetUrl.hostname = 'widokinaraj.pl';
    targetUrl.protocol = 'https:';
    targetUrl.port = '';
    return Response.redirect(targetUrl.toString(), 301);
  }
  if (hostname === 'www.viewsofparadise.pl') {
    const targetUrl = new URL(context.request.url);
    targetUrl.hostname = 'viewsofparadise.pl';
    targetUrl.protocol = 'https:';
    targetUrl.port = '';
    return Response.redirect(targetUrl.toString(), 301);
  }

  // 2. Obsługa zapytań CORS preflight
  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  // 3. Wykonanie dalszych funkcji / pobranie zasobu statycznego
  const response = await context.next();
  const newHeaders = new Headers(response.headers);

  newHeaders.set('Access-Control-Allow-Origin', '*');
  newHeaders.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, PATCH, DELETE, OPTIONS');

  // 4. Ochrona przed duplikacją treści (SEO/GEO):
  //    Subdomeny techniczne *.pages.dev ZAWSZE otrzymują X-Robots-Tag: noindex, nofollow,
  //    aby wyszukiwarki i boty AI indeksowały wyłącznie widokinaraj.pl i viewsofparadise.pl.
  if (hostname.endsWith('.pages.dev')) {
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
};
