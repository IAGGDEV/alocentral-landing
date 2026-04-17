import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { composeWelcomeEmail } from "@/lib/email-composer";
import { sendMail } from "@/lib/mailer";

const execAsync = promisify(exec);

const DASHBOARD_URL =
  process.env.DASHBOARD_URL ?? "https://app.alocentral.com/dashboard";

// ─── 1. Validation ───────────────────────────────────────────────────────────

interface OnboardingPayload {
  customer_name: string;
  customer_email: string;
}

function validate(body: unknown): OnboardingPayload {
  if (!body || typeof body !== "object") {
    throw new ValidationError("Payload must be a JSON object.");
  }
  const b = body as Record<string, unknown>;
  const missing: string[] = [];
  if (!b.customer_name || typeof b.customer_name !== "string") missing.push("customer_name");
  if (!b.customer_email || typeof b.customer_email !== "string") missing.push("customer_email");
  if (missing.length) throw new ValidationError(`Missing fields: ${missing.join(", ")}`);
  return {
    customer_name: (b.customer_name as string).trim(),
    customer_email: (b.customer_email as string).trim().toLowerCase(),
  };
}

class ValidationError extends Error {}

// ─── 2. Token provisioning via Anti-Gravity script ───────────────────────────

async function provisionToken(customerEmail: string): Promise<string> {
  const scriptPath = path.join(process.cwd(), "scripts", "generate_token.py");
  const { stdout, stderr } = await execAsync(
    `python3 "${scriptPath}" "${customerEmail}"`
  );
  if (stderr) throw new Error(`Token generation error: ${stderr}`);
  const token = stdout.trim();
  if (!token) throw new Error("Token generation returned empty output.");
  return token;
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const startedAt = new Date().toISOString();

  // Step 1 — Parse & validate
  let payload: OnboardingPayload;
  try {
    const body = await req.json();
    payload = validate(body);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid payload.";
    return NextResponse.json(
      {
        status: "error",
        stage: "validation",
        error: message,
        timestamp: startedAt,
      },
      { status: 400 }
    );
  }

  const { customer_name, customer_email } = payload;

  // Step 2 — Provision token
  let accessToken: string;
  try {
    accessToken = await provisionToken(customer_email);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Provisioning failed.";
    return NextResponse.json(
      {
        status: "error",
        stage: "provisioning",
        error: message,
        timestamp: startedAt,
      },
      { status: 500 }
    );
  }

  // Step 3 — Compose email
  const { subject, html, text } = composeWelcomeEmail({
    customerName: customer_name,
    customerEmail: customer_email,
    accessToken,
    dashboardUrl: DASHBOARD_URL,
  });

  // Step 4 — Send email
  let messageId: string;
  try {
    const result = await sendMail({ to: customer_email, subject, html, text });
    messageId = result.messageId;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email dispatch failed.";
    return NextResponse.json(
      {
        status: "error",
        stage: "email_dispatch",
        error: message,
        timestamp: startedAt,
      },
      { status: 500 }
    );
  }

  // Step 5 — Log & return
  const log = {
    status: "success",
    timestamp: startedAt,
    customer: {
      name: customer_name,
      email: customer_email,
    },
    provisioning: {
      access_token_issued: true,
      token_prefix: accessToken.split("-").slice(0, 2).join("-") + "-***",
    },
    email: {
      sent: true,
      message_id: messageId,
      recipient: customer_email,
    },
  };

  console.log(JSON.stringify(log, null, 2));
  return NextResponse.json(log, { status: 200 });
}
