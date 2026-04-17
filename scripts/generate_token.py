#!/usr/bin/env python3
"""
Anti-Gravity API — One-shot token provisioning script.
Generates a cryptographically secure access token for a customer.
Outputs ONLY the raw token string to stdout.
"""
import secrets
import sys
import json
import hmac
import hashlib
import time

def generate_access_token(customer_email: str) -> str:
    raw = secrets.token_bytes(32)
    ts = str(int(time.time())).encode()
    sig = hmac.new(raw, ts + customer_email.encode(), hashlib.sha256).hexdigest()
    token_body = secrets.token_urlsafe(40)
    return f"AGT-{token_body}-{sig[:12].upper()}"

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "customer_email required"}), file=sys.stderr)
        sys.exit(1)

    customer_email = sys.argv[1]
    token = generate_access_token(customer_email)
    print(token, end="")
