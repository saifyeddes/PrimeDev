// Envoie les e-mails du site PrimeDev avec votre Gmail.
// Remplacez le texte entre guillemets par un mot de passe que vous inventez (pas celui de Gmail).
const SECRET = "CHANGEZ-MOI";

function doPost(e) {
  let result;
  try {
    const m = JSON.parse(e.postData.contents);
    if (SECRET === "CHANGEZ-MOI" || m.secret !== SECRET) throw new Error("bad secret");
    MailApp.sendEmail({
      to: m.to,
      subject: m.subject,
      body: m.text,
      htmlBody: m.html,
      name: "PrimeDev Academic Support",
      ...(m.replyTo ? { replyTo: m.replyTo } : {}),
    });
    result = { ok: true };
  } catch (err) {
    result = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
