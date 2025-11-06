import forge from "node-forge";

export function encryptIndex(index: string, publicKeyBase64: string): string | null {
  try {
    const pem = `-----BEGIN PUBLIC KEY-----\n${publicKeyBase64}\n-----END PUBLIC KEY-----`;
    const publicKey = forge.pki.publicKeyFromPem(pem);

    // Encrypt index using RSA-OAEP with SHA-1 (as ABDM expects)
    const encrypted = publicKey.encrypt(index, "RSA-OAEP", {
      md: forge.md.sha1.create(),
      mgf1: {
        md: forge.md.sha1.create(),
      },
    });

    return forge.util.encode64(encrypted); // Base64 string
  } catch (error) {
    console.error("Encryption error:", error);
    return null;
  }
}
