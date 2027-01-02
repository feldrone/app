/**
 * Vercel serverless function — GET /api/my-requests (phase 9)
 *
 * A signed-in client reads their own requests. Authentication is the visitor's
 * Supabase access token, verified by Supabase itself; the filter is the user id
 * that token carries. All logic lives in lib/quote-core.mjs (`myRequests`) and
 * lib/supabase-auth.mjs, so the local dev server exercises the same code.
 */
import { allowedOrigin, json, myRequests } from "../lib/quote-core.mjs";

export const method = "GET";

export default async function handler(req, res) {
  const origin = allowedOrigin(process.env, req.headers.origin);

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    /* The client sends its access token, so `Authorization` is part of the
       preflight contract — without it the browser never sends the real request. */
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Max-Age", "86400");
    if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return json(res, 405, { ok: false, error: "Méthode non permise.", allow: "GET" }, { origin });
  }

  const result = await myRequests(req, process.env);
  return json(res, result.status, result.body, { origin });
}
