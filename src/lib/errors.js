// An error whose message is written for visitors, so it's safe to show them.
export class SiteError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Turns a SiteError into a response. Anything unexpected is thrown again.
export function errorResponse(error) {
  if (error instanceof SiteError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  throw error;
}
