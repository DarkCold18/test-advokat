export default async (request, context) => {
  const fetchDest = request.headers.get("sec-fetch-dest");
  const accept = request.headers.get("accept") || "";

  if (fetchDest === "document" || accept.includes("text/html")) {
    return new Response("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }

  return context.next();
};

export const config = {
  path: ["/data/*", "/admin/config.yml"]
};