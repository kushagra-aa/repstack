package expo.modules.repstackbackupcrypto

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

class RepStackBackupCryptoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("RepStackBackupCrypto")

    AsyncFunction("deriveKey") { password: String, salt: ByteArray ->
      require(password.isNotEmpty() && password.length <= 256 && salt.size == 16) {
        "Invalid backup key parameters."
      }
      val characters = password.toCharArray()
      val spec = PBEKeySpec(characters, salt, 600_000, 256)
      try {
        SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
      } finally {
        spec.clearPassword()
        characters.fill('\u0000')
      }
    }
  }
}
