// GET /api/status?id=...  -> diz se o Pix já foi pago
const { cakto } = require("./_cakto");
const { downloadFor } = require("./_offers");

module.exports = async (req, res) => {
  const id = String(req.query.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "id" });
  try {
    const r = await cakto(`/public_api/orders/${id}/`);
    if (!r.ok) {
      console.error("cakto status", r.status, JSON.stringify(r.body).slice(0, 300));
      return res.status(r.status === 404 ? 404 : 502).json({ error: "status" });
    }
    res.setHeader("Cache-Control", "no-store");
    const paid = r.body.status === "paid";
    return res.status(200).json({
      status: r.body.status,
      amount: r.body.amount,
      download: paid ? downloadFor(r.body) : undefined,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "erro" });
  }
};
