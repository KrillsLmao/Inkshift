// Write a portable single-page copy to a new file.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const out = process.argv[2];
if (!out) throw Error('Provide a new output file, e.g. node bundle.js demo.html');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const logo = 'data:image/svg+xml;base64,' + Buffer.from(read('mark.svg')).toString('base64');
const html = read('index.html')
  .replaceAll('mark.svg',logo)
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>'+read('styles.css')+'</style>')
  .replace(/ *<script defer src="[^"]+"><\/script>\s*/g,'')
  .replace('</body>', () => ['contrast.js','landscape.js','app.js'].map(file =>
    '<script>\n'+read(file)+'\n</script>').join('\n')+'\n</body>');
fs.writeFileSync(out,html,{flag:'wx'});
console.log('Created '+out);
