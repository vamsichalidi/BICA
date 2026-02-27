Deno.serve(async (_req) => {
  const content = `User-agent: *
Allow: /

Sitemap: https://bica.co.in/sitemap.xml
`;

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
});