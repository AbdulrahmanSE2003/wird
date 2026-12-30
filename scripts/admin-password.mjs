import { randomBytes, scryptSync } from "node:crypto"

const args = process.argv.slice(2).filter((arg) => arg !== "--")
const password = args[0] || randomBytes(18).toString("base64url")
const salt = randomBytes(16)
const hash = scryptSync(password, salt, 64)

console.log(`كلمة المرور: ${password}`)
console.log(
  `ADMIN_PASSWORD_HASH=scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`
)
console.log(
  "ضع القيمة السابقة في متغيرات البيئة بجانب ADMIN_EMAIL و ADMIN_SESSION_SECRET."
)
