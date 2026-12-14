// Run with Node.js. Keep the extracted master out of version control.
const fs = require('node:fs')
const path = require('node:path')
const { gunzipSync } = require('node:zlib')
const { createHash } = require('node:crypto')
const name = path.join(__dirname, 'Hotel-v5.glb')
const expected = '1597b922823505ac28105f91cdd3cea4049c89cf966570dc69e178f821a1b21c'
function master() {
  const bytes = gunzipSync(fs.readFileSync(name + '.gz'))
  if (createHash('sha256').update(bytes).digest('hex') !== expected)
    throw Error('Hotel V5 checksum mismatch')
  return bytes
}
if (require.main === module) {
  const bytes = master()
  if (fs.existsSync(name)) {
    if (!fs.readFileSync(name).equals(bytes)) throw Error('Refusing to overwrite a different GLB')
  } else fs.writeFileSync(name, bytes, {flag:'wx'})
  console.log(name, bytes.length, 'bytes verified')
}
module.exports = master
