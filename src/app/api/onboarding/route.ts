import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import nodemailer from 'nodemailer';

// ─── Types ───────────────────────────────────────────────────────────────────

interface OnboardingPayload {
  customer_name: string;
  customer_email: string;
  [key: string]: unknown;
}

interface ProvisionResult {
  access_token: string;
  status: string;
}

interface OperationLog {
  status: 'success' | 'error';
  timestamp: string;
  customer_name?: string;
  customer_email?: string;
  access_token?: string;
  email_sent?: boolean;
  error?: string;
  stage?: string;
}

// ─── 1. PARSEO DE DATOS ──────────────────────────────────────────────────────

function parsePayload(body: unknown): OnboardingPayload {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Payload inválido: se esperaba un objeto JSON.');
  }
  const payload = body as Record<string, unknown>;
  if (!payload.customer_name || typeof payload.customer_name !== 'string') {
    throw new ValidationError('Campo requerido ausente: customer_name');
  }
  if (!payload.customer_email || typeof payload.customer_email !== 'string') {
    throw new ValidationError('Campo requerido ausente: customer_email');
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.customer_email as string)) {
    throw new ValidationError('customer_email no tiene formato válido.');
  }
  return {
    customer_name: payload.customer_name as string,
    customer_email: payload.customer_email as string,
  };
}

class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// ─── 2. APROVISIONAMIENTO (ANTI-GRAVITY) ─────────────────────────────────────

function provisionAntiGravityToken(customerEmail: string): ProvisionResult {
  const scriptPath = join(tmpdir(), `provision_${Date.now()}.py`);
  const script = `
import secrets, hashlib, time, json, sys

email = sys.argv[1]
entropy = secrets.token_hex(32)
timestamp = str(int(time.time() * 1000))
raw = f"{email}:{entropy}:{timestamp}"
digest = hashlib.sha256(raw.encode()).hexdigest()
token = f"AGT-{digest[:8].upper()}-{digest[8:16].upper()}-{digest[16:24].upper()}-{digest[24:32].upper()}"
print(json.dumps({"access_token": token, "status": "provisioned"}))
`.trimStart();

  try {
    writeFileSync(scriptPath, script, { mode: 0o600 });
    const output = execSync(`python3 "${scriptPath}" "${customerEmail}"`, {
      timeout: 10_000,
      encoding: 'utf-8',
    }).trim();
    return JSON.parse(output) as ProvisionResult;
  } finally {
    try { unlinkSync(scriptPath); } catch { /* already cleaned up */ }
  }
}

// ─── 3. REDACCIÓN SOBERBIA ───────────────────────────────────────────────────

function composeEmail(
  customerName: string,
  customerEmail: string,
  accessToken: string,
): { subject: string; html: string; text: string } {
  const dashboard = process.env.DASHBOARD_URL ?? 'https://app.nirvania.ai/dashboard';

  const subject = 'Acceso Activado — Nirvania.ai';

  const text = `
${customerName},

Tu acceso está activo.

ACCESS TOKEN
${accessToken}

DASHBOARD
${dashboard}

Guarda estas credenciales. No las compartas.

— Nirvania.ai
`.trim();

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${subject}</title>
  <style>
    body { margin: 0; padding: 0; background: #0a0a0a; color: #e5e5e5;
           font-family: 'Courier New', Courier, monospace; }
    .wrap { max-width: 560px; margin: 48px auto; padding: 40px; }
    h1 { font-size: 13px; font-weight: 400; color: #888; letter-spacing: .15em;
         text-transform: uppercase; margin: 0 0 40px; }
    .greeting { font-size: 15px; color: #e5e5e5; margin-bottom: 32px; }
    .label { font-size: 11px; color: #555; text-transform: uppercase;
             letter-spacing: .12em; margin-bottom: 6px; }
    .value { font-size: 13px; color: #c8ff00; word-break: break-all;
             margin-bottom: 28px; background: #111; padding: 12px 14px;
             border-left: 2px solid #c8ff00; }
    .link { font-size: 13px; color: #fff; text-decoration: none;
            border-bottom: 1px solid #444; padding-bottom: 2px; }
    .footer { margin-top: 48px; font-size: 11px; color: #444; border-top: 1px solid #1a1a1a;
              padding-top: 20px; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Nirvania.ai — Acceso Activado</h1>
    <p class="greeting">${customerName},<br><br>Tu acceso está activo.</p>

    <div class="label">Access Token</div>
    <div class="value">${accessToken}</div>

    <div class="label">Dashboard</div>
    <div class="value">
      <a href="${dashboard}" class="link">${dashboard}</a>
    </div>

    <p style="font-size:13px;color:#888;">
      Guarda estas credenciales.<br>No las compartas.
    </p>

    <div class="footer">
      — Nirvania.ai &nbsp;·&nbsp; ${customerEmail}
    </div>
  </div>
</body>
</html>`;

  return { subject, html, text };
}

// ─── 4. DESPLIEGUE (EMAIL) ────────────────────────────────────────────────────

async function sendEmail(
  to: string,
  email: { subject: string; html: string; text: string },
): Promise<void> {
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? '"Nirvania.ai" <no-reply@nirvania.ai>',
    to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  });
}

// ─── HANDLER ─────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startedAt = new Date().toISOString();
  let log: OperationLog = { status: 'error', timestamp: startedAt };

  try {
    // 1. Parse
    const body = await request.json();
    const { customer_name, customer_email } = parsePayload(body);
    log = { ...log, customer_name, customer_email };

    // 2. Provision
    const { access_token } = provisionAntiGravityToken(customer_email);
    log = { ...log, access_token };

    // 3. Compose
    const email = composeEmail(customer_name, customer_email, access_token);

    // 4. Deploy
    await sendEmail(customer_email, email);
    log = { ...log, email_sent: true };

    // 5. Log
    log = { ...log, status: 'success' };
    console.log(JSON.stringify(log, null, 2));

    return NextResponse.json(log, { status: 200 });

  } catch (err: unknown) {
    const isValidation = err instanceof ValidationError;
    log = {
      ...log,
      status: 'error',
      error: err instanceof Error ? err.message : 'Error desconocido',
      stage: isValidation ? 'PARSEO' : log.access_token ? 'DESPLIEGUE' : 'APROVISIONAMIENTO',
    };
    console.log(JSON.stringify(log, null, 2));
    return NextResponse.json(log, { status: isValidation ? 400 : 500 });
  }
}
