const fs = require('fs');
const path = require('path');
const [,, targetPath, base64Content] = process.argv;
if (!targetPath || !base64Content) {
  console.error('Usage: node write-file.js <path> <base64>');
  process.exit(1);
}
fs.mkdirSync(path.dirname(targetPath), { recursive: true });
fs.writeFileSync(targetPath, Buffer.from(base64Content, 'base64').toString('utf8'), 'utf8');
console.log('Successfully wrote:', targetPath);
