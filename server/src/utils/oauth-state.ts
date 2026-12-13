
import { randomBytes, timingSafeEqual } from "node:crypto";

export function generateOAuthState(): string {
  return randomBytes(32).toString("hex");
}

export function verifyOAuthState(
  receivedState: string,
  expectedState: string
): boolean {
  const received = Buffer.from(receivedState);
  const expected = Buffer.from(expectedState);

  if (received.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(received, expected);
}
