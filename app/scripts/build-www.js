// ブラウザ版（リポジトリ直下の index.html）から、広告入りのアプリ版（app/www/index.html）を作る。
// npm run build-www で実行。GitHub Actions でも自動で呼ばれる。
const fs = require('fs');
const path = require('path');
const app = path.join(__dirname, '..');
let s = fs.readFileSync(path.join(app, '..', 'index.html'), 'utf8');
const ads = fs.readFileSync(path.join(__dirname, 'ads-module.js'), 'utf8');
function rep(a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`置換対象が${n}件見つかりました: ${a.slice(0, 80)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
rep('content="width=device-width,initial-scale=1,maximum-scale=1">', 'content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">');
rep('.bar{display:flex;', '.bar{padding-top:max(10px,env(safe-area-inset-top)) !important;display:flex;');
rep('</style>', 'body.adpad main{padding-bottom:calc(90px + env(safe-area-inset-bottom))}\n</style>');
rep('<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>',
  '<script src="vendor/capacitor.js"></script>\n<script src="vendor/admob.js"></script>\n<script src="vendor/peerjs.min.js"></script>\n<script src="ads-config.js"></script>');
rep("if(id!=='game'&&typeof setScene==='function')setScene('title')}", "if(id!=='game'&&typeof setScene==='function')setScene('title');if(typeof Ads!=='undefined')Ads.banner(id==='title'||id==='end')}");
rep('function later(fn,ms){', ads + '\nfunction later(fn,ms){');
rep("$('#b-home').onclick=home;", "$('#b-home').onclick=async()=>{await Ads.inter();home()};");
rep("$('#b-again').onclick=()=>{if(S.role==='solo'||(S.role==='host'&&S.conn&&S.conn.open))newMatch()};",
  "$('#b-again').onclick=async()=>{if(S.role==='solo'){await Ads.inter();newMatch()}else if(S.role==='host'&&S.conn&&S.conn.open)newMatch()};");
rep('applyLang();\nsetScene(', 'Ads.init();\napplyLang();\nsetScene(');
fs.writeFileSync(path.join(app, 'www', 'index.html'), s);
fs.rmSync(path.join(app, 'www', 'img'), { recursive: true, force: true });
fs.cpSync(path.join(app, '..', 'img'), path.join(app, 'www', 'img'), { recursive: true });
fs.rmSync(path.join(app, 'www', 'audio'), { recursive: true, force: true });
fs.cpSync(path.join(app, '..', 'audio'), path.join(app, 'www', 'audio'), { recursive: true });
console.log('app/www/index.html を作りました');
