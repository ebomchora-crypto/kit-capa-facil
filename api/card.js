// POST /api/card -> cobra no cartão pela Cakto.
// Recebe só o token de uso único gerado no navegador pelo SDK da Cakto.
// O número do cartão e o CVV nunca chegam aqui.
const { randomUUID } = require("node:crypto");
const { cakto } = require("./_cakto");
const { pick } = require("./_offers");
const { customerFrom, metadataFrom, parse } = require("./_customer");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "método" });
  try {
    const b = parse(req);
    const customer = customerFrom(req, b);
    const offer = pick(b);
    const cardToken = String(b.cardToken || "").slice(0, 300);
    const ref = String(b.antifraud || "").slice(0, 200);
    if (!customer || !cardToken || !ref) return res.status(400).json({ error: "dados" });

    const r = await cakto("/public_api/payments/", {
      method: "POST",
      headers: { "X-Idempotency-Key": String(b.key || randomUUID()).slice(0, 255) },
      body: JSON.stringify({
        paymentMethod: "credit_card",
        customer,
        items: [{ offerId: offer.id() }],
        card: { token: cardToken },
        installments: 1,
        metadata: metadataFrom(b),
        antifraud_profiling_attempt_reference: ref,
      }),
    });
    if (!r.ok) {
      console.error("cakto card", r.status, JSON.stringify(r.body).slice(0, 500));
      return res.status(r.status === 400 ? 400 : 502).json({ error: "card" });
    }
    const status = r.body.status;
    if (r.body.warnings) console.warn("cakto card warnings", JSON.stringify(r.body.warnings).slice(0, 300));
    return res.status(200).json({
      id: r.body.id,
      status,
      download: status === "paid" ? offer.download : undefined,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "erro" });
  }
};
