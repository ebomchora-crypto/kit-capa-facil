// Validação dos dados do comprador, igual para Pix e cartão.
const digits = (s) => String(s || "").replace(/\D/g, "");

function customerFrom(req, b) {
  const name = String(b.name || "").trim().slice(0, 120);
  const email = String(b.email || "").trim().slice(0, 160);
  let phone = digits(b.phone);
  const cpf = digits(b.cpf);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 10 || cpf.length !== 11) return null;
  if (!phone.startsWith("55")) phone = "55" + phone;
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || undefined;
  return {
    name, email, phone,
    fingerprint: String(b.fingerprint || "").slice(0, 120) || "fp_" + Date.now(),
    docType: "cpf", docNumber: cpf, ip,
  };
}

function metadataFrom(b) {
  const utm = b.utm || {}, metadata = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "sck"])
    if (utm[k]) metadata[k] = String(utm[k]).slice(0, 200);
  return metadata;
}

const parse = (req) => (typeof req.body === "string" ? JSON.parse(req.body) : req.body || {});
const downloadUrl = () => process.env.DOWNLOAD_URL || "/arquivos/22beeb6638e49efd/";

module.exports = { customerFrom, metadataFrom, parse, downloadUrl };
