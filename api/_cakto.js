// Funções compartilhadas: token da Cakto guardado em memória enquanto vale.
const BASE = "https://api.cakto.com.br";
let cache = { token: null, exp: 0 };

async function token() {
  if (cache.token && Date.now() < cache.exp) return cache.token;
  const r = await fetch(`${BASE}/public_api/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.CAKTO_CLIENT_ID,
      client_secret: process.env.CAKTO_CLIENT_SECRET,
    }),
  });
  if (!r.ok) throw new Error("token " + r.status);
  const j = await r.json();
  cache = { token: j.access_token, exp: Date.now() + (j.expires_in - 300) * 1000 };
  return cache.token;
}

async function cakto(path, opts = {}) {
  const t = await token();
  const r = await fetch(BASE + path, {
    ...opts,
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

module.exports = { cakto };
