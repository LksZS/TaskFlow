import { Injectable } from "@nestjs/common";
import { createHmac, randomBytes } from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/**
 * TOTP (RFC 6238) em 30s / 6 dígitos, janela ±1 passo.
 * Em produção o segredo é cifrado com a chave do Azure Key Vault.
 */
@Injectable()
export class MfaService {
  generateSecret(bytes = 20): string {
    return this.base32Encode(randomBytes(bytes));
  }

  verify(secret: string, code: string, at = Date.now()): boolean {
    const step = 30_000;
    const counter = Math.floor(at / step);
    return [-1, 0, 1].some((drift) => this.totp(secret, counter + drift) === code);
  }

  private totp(secret: string, counter: number): string {
    const key = this.base32Decode(secret);
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const hmac = createHmac("sha1", key).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const binary =
      ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
    return String(binary % 1_000_000).padStart(6, "0");
  }

  private base32Encode(buffer: Buffer): string {
    let bits = 0;
    let value = 0;
    let output = "";
    for (const byte of buffer) {
      value = (value << 8) | byte;
      bits += 8;
      while (bits >= 5) {
        output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    return output;
  }

  private base32Decode(input: string): Buffer {
    const clean = input.replace(/=+$/, "").toUpperCase();
    let bits = 0;
    let value = 0;
    const bytes: number[] = [];
    for (const char of clean) {
      const idx = BASE32_ALPHABET.indexOf(char);
      if (idx === -1) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        bytes.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }
    return Buffer.from(bytes);
  }
}
