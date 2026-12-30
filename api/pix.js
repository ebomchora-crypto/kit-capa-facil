// POST /api/pix  -> cria a cobrança Pix na Cakto e devolve o copia-e-cola
const { randomUUID } = require("node:crypto");
const { cakto } = require("./_cakto");

const digits = (s) => String(s || "").replace(/\D/g, "");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "método" });
  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = String(b.name || "").trim().slice(0, 120);
    const email = String(b.email || "").trim().slice(0, 160);
    let phone = digits(b.phone);
    const cpf = digits(b.cpf);
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 10 || cpf.length !== 11)
      return res.status(400).json({ error: "dados" });
    if (!phone.startsWith("55")) phone = "55" + phone;

    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || undefined;
    const utm = b.utm || {};
    const metadata = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "sck"])
      if (utm[k]) metadata[k] = String(utm[k]).slice(0, 200);

    const r = await cakto("/public_api/payments/", {
      method: "POST",
      headers: { "X-Idempotency-Key": String(b.key || randomUUID()).slice(0, 255) },
      body: JSON.stringify({
        paymentMethod: "pix",
        customer: {
          name, email, phone,
          fingerprint: String(b.fingerprint || randomUUID()).slice(0, 120),
          docType: "cpf", docNumber: cpf, ip,
        },
        items: [{ offerId: process.env.CAKTO_OFFER_ID }],
        metadata,
      }),
    });
    if (!r.ok || !r.body?.pix?.qrCode) {
      console.error("cakto pix", r.status, JSON.stringify(r.body).slice(0, 500));
      return res.status(502).json({ error: "pix" });
    }
    return res.status(200).json({
      id: r.body.id,
      amount: r.body.amount,
      qrCode: r.body.pix.qrCode,
      expires: r.body.pix.expirationDate,
      checkoutUrl: r.body.checkoutUrl,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "erro" });
  }
};
