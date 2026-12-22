import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
if(existsSync('dist/thank-you.html'))throw Error('Remove public receipt')
writeFileSync('shared.mjs',read('dist/config.js')+'\n'+read('dist/pricing.js')+'\nconst html='+JSON.stringify(read('receipt.html'))+';\nexport {SCRIPT_URL,bill,html}\n')
