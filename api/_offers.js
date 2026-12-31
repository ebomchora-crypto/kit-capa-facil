// Ofertas da Cakto por combinação de order bumps.
// A API de cobrança da Cakto aceita um item só, então cada combinação é um produto
// com a sua própria página de entrega.
const BASE = "/arquivos/";
const OFFERS = {
  kit: { id: () => process.env.CAKTO_OFFER_ID || "tn2x9d2", price: 12.9, download: BASE + "22beeb6638e49efd/" },
  ke:  { id: () => "qxzdsnu", price: 19.8, download: BASE + "00309891f08a7b13/" },
  ka:  { id: () => "tddw8qc", price: 20.8, download: BASE + "b9bc5600f2aa4f64/" },
  kea: { id: () => "3fwqgtb", price: 27.7, download: BASE + "0d91e36c0515ce9c/" },
};

function pick(b) {
  const e = !!(b.bumps && b.bumps.etq), a = !!(b.bumps && b.bumps.atv);
  return OFFERS[e && a ? "kea" : e ? "ke" : a ? "ka" : "kit"];
}

function downloadFor(order) {
  const oid = order && order.offer && order.offer.id;
  for (const k in OFFERS) if (OFFERS[k].id() === oid) return OFFERS[k].download;
  const link = order && order.product && order.product.emailAccessLink;
  if (link && link.startsWith("https://kit-capa-facil.vercel.app/arquivos/")) return link.replace("https://kit-capa-facil.vercel.app", "");
  return OFFERS.kit.download;
}

module.exports = { OFFERS, pick, downloadFor };
