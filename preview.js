import fs from 'node:fs'
const read=x=>fs.readFileSync('dist/'+x,'utf8')
const files=Object.fromEntries(fs.readdirSync('dist').filter(x=>!/-[47]\d\d\.webp$/.test(x)&&/\.(webp|svg)$/.test(x)).map(x=>[x,'data:image/'+(x.endsWith('svg')?'svg+xml':'webp')+';base64,'+fs.readFileSync('dist/'+x).toString('base64')]))
if(process.env.SUPABASE_URL||!read('index.html').includes('"url":""'))throw Error('Only use with local demo')
const html=read('index.html').replace(/<link rel="preload"[^>]+>/,'').replace('/Monogram.svg',files['Monogram.svg']).replace('<link rel="stylesheet" href="/style.css">',()=>'<style>'+read('style.css').replaceAll('bench.webp',files['bench.webp'])+'</style>').replace('<script src="/app.js"></script>',()=>'<script>window.assets='+JSON.stringify(files)+';\n'+read('app.js')+'</script>')
fs.writeFileSync(process.argv[2]||'dist/preview.html',html)
