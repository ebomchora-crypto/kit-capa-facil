// GET /api/config -> o client_id que o SDK da Cakto usa no navegador.
// É um identificador público (sem o secret ele não autentica nada no servidor).
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  const id = process.env.CAKTO_SDK_CLIENT_ID || process.env.CAKTO_CLIENT_ID || "";
  return res.status(200).json({ sdkClientId: id });
};
