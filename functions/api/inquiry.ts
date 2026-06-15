export async function onRequestPost(): Promise<Response> {
  return new Response(JSON.stringify({
    ok: false,
    error: "Inquiry API scaffold. Implement after the site scope is approved."
  }), {
    status: 501,
    headers: {
      "content-type": "application/json; charset=utf-8"
    }
  });
}
