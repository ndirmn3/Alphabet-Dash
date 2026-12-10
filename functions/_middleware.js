/*
export function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === "alphabetdash.pages.dev") {
    url.hostname = "alphabetdash.party";
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
*/
