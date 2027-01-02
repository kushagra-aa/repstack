import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync, getRandomBytesAsync } from "expo-crypto";

import keyDerivation from "../../../../modules/repstack-backup-crypto/src/RepStackBackupCryptoModule";
import type { BackupCrypto } from "./backup.codec";

export const nativeBackupCrypto: BackupCrypto = {
  randomBytes: getRandomBytesAsync,
  async deriveKey(password, salt) {
    if (!keyDerivation) throw new Error("Encrypted backups require the Android development or release build.");
    const key = await keyDerivation.deriveKey(password, salt);
    if (!(key instanceof Uint8Array) || key.length !== 32) throw new Error("Key derivation failed.");
    return key;
  },
  async seal(bytes, plaintext, aad) {
    const key = await AESEncryptionKey.import(bytes);
    const sealed = await aesEncryptAsync(plaintext, key, { nonce: { length: 12 }, tagLength: 16, additionalData: aad });
    return sealed.combined("base64");
  },
  async open(bytes, combined, aad) {
    const key = await AESEncryptionKey.import(bytes);
    const sealed = AESSealedData.fromCombined(combined, { ivLength: 12, tagLength: 16 });
    return aesDecryptAsync(sealed, key, { output: "bytes", additionalData: aad });
  },
};
