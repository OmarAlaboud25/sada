import { randomBytes } from 'node:crypto'
import { chmod, lstat, readFile, realpath, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const projectRoot = await realpath(process.cwd())
const packagePath = resolve(projectRoot, 'package.json')
const envPath = resolve(projectRoot, '.env')

if (dirname(await realpath(packagePath)) !== projectRoot) {
  throw new Error('Run this command from the project root.')
}

const envFile = await lstat(envPath)
if (!envFile.isFile() || envFile.isSymbolicLink()) {
  throw new Error('.env must be a regular file in the project root.')
}

const password = randomBytes(32).toString('base64url')
const original = await readFile(envPath, 'utf8')
const lineEnding = original.includes('\r\n') ? '\r\n' : '\n'
const lines = original.split(/\r?\n/u)
const passwordLine = `ADMIN_PASSWORD=${password}`
const passwordIndex = lines.findIndex((line) => /^\s*ADMIN_PASSWORD\s*=/u.test(line))

if (passwordIndex >= 0) lines[passwordIndex] = passwordLine
else lines.push(passwordLine)

while (lines.length > 0 && lines.at(-1) === '') lines.pop()
await writeFile(envPath, `${lines.join(lineEnding)}${lineEnding}`, 'utf8')

if (process.platform !== 'win32') {
  await chmod(envPath, 0o600)
}

console.log('Generated a 256-bit admin password and stored it in .env without printing it.')
console.log('Read it locally from .env, then restart the Next.js server before signing in.')
