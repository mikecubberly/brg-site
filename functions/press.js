const publishAt = Date.parse("2026-12-01T15:00:00Z");

export async function onRequestGet({ request, env, next }) {
  const release = env.BRG_SCHEDULED_PRESS_RELEASE_HTML;
  if (!release) return next();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("If-None-Match");
  requestHeaders.delete("If-Modified-Since");
  const page = await next(new Request(request, { headers: requestHeaders }));
  if (!page.ok || !page.headers.get("Content-Type")?.includes("text/html")) return page;

  const response = new Response(page.body, page);
  response.headers.set("Cache-Control", "no-store");
  response.headers.delete("ETag");
  response.headers.delete("Last-Modified");
  if (Date.now() < publishAt) return response;

  return new HTMLRewriter()
    .on(".press-layout", {
      element(layout) {
        layout.prepend(release, { html: true });
      },
    })
    .transform(response);
}
