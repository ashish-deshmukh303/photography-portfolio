/**
 * Print a bcrypt hash for ADMIN_PASSWORD.
 * Usage: node scripts/hash-password.cjs yourSecretPassword
 */
const bcrypt = require("bcryptjs");

const plain = process.argv[2];
if (!plain) {
  console.error("Usage: node scripts/hash-password.cjs <password>");
  process.exit(1);
}

bcrypt.hash(plain, 10).then((hash) => {
  console.log("\nPaste this as ADMIN_PASSWORD in .env.local:\n");
  console.log(hash);
  console.log("");
});
