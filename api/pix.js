// POST /api/pix -> cria a cobrança Pix na Cakto e devolve o copia-e-cola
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
    if (!customer) return res.status(400).json({ error: "dados" });

    const r = await cakto("/public_api/payments/", {
      method: "POST",
      headers: { "X-Idempotency-Key": String(b.key || randomUUID()).slice(0, 255) },
      body: JSON.stringify({
        paymentMethod: "pix",
        customer,
        items: [{ offerId: offer.id() }],
        metadata: metadataFrom(b),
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
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "erro" });
  }
};
