// Calls one of the site's own API routes from the browser. If it doesn't work,
// the error it throws has a message that's fit to show.
export async function callApi(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("We couldn't reach the site. Please check your connection and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
  return data;
}
