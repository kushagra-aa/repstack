import { requireOptionalNativeModule } from "expo";

type BackupCryptoModule = {
  deriveKey(password: string, salt: Uint8Array): Promise<Uint8Array>;
};

export default requireOptionalNativeModule<BackupCryptoModule>("RepStackBackupCrypto");
