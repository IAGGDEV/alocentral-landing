export interface WelcomeEmailPayload {
  customerName: string;
  customerEmail: string;
  accessToken: string;
  dashboardUrl: string;
}

export function composeWelcomeEmail(payload: WelcomeEmailPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const { customerName, accessToken, dashboardUrl } = payload;

  const subject = "Acceso activado — Alocentral";

  const text = `
${customerName},

Tu acceso ha sido aprovisionado.

ACCESS TOKEN
${accessToken}

DASHBOARD
${dashboardUrl}

Guarda este token. No será enviado de nuevo.

—
Equipo Alocentral
`.trim();

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Acceso activado</title>
  <style>
    body { background: #0a0a0a; color: #e8e8e8; font-family: 'Courier New', monospace; margin: 0; padding: 0; }
    .wrapper { max-width: 560px; margin: 60px auto; padding: 48px 40px; border: 1px solid #222; }
    h1 { font-size: 13px; font-weight: 400; letter-spacing: 0.15em; text-transform: uppercase; color: #888; margin: 0 0 40px; }
    .label { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #555; margin-bottom: 6px; }
    .value { font-size: 13px; color: #e8e8e8; word-break: break-all; margin-bottom: 28px; }
    .token { background: #111; border: 1px solid #2a2a2a; padding: 14px 18px; font-size: 12px; color: #a8f0a0; letter-spacing: 0.05em; }
    a { color: #e8e8e8; text-decoration: underline; }
    .footer { margin-top: 48px; font-size: 10px; color: #444; letter-spacing: 0.1em; }
    .divider { border: none; border-top: 1px solid #1a1a1a; margin: 32px 0; }
  </style>
</head>
<body>
  <div class="wrapper">
    <h1>Acceso activado</h1>
    <div class="label">Cliente</div>
    <div class="value">${customerName}</div>
    <hr class="divider"/>
    <div class="label">Access Token</div>
    <div class="value token">${accessToken}</div>
    <hr class="divider"/>
    <div class="label">Dashboard</div>
    <div class="value"><a href="${dashboardUrl}">${dashboardUrl}</a></div>
    <hr class="divider"/>
    <div class="footer">
      Guarda este token. No será enviado de nuevo.<br/>
      — Equipo Alocentral
    </div>
  </div>
</body>
</html>`;

  return { subject, html, text };
}
