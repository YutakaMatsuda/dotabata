// admob.json の内容を、ゲーム側（www/ads-config.js）と Android 側（AndroidManifest.xml）に反映する。
// npm run setup / npm run update から自動で呼ばれる。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'admob.json'), 'utf8'));
for (const k of ['appId', 'bannerId', 'interstitialId']) {
  if (typeof cfg[k] !== 'string' || !cfg[k].startsWith('ca-app-pub-')) {
    console.error(`admob.json の ${k} が正しくありません: ${cfg[k]}`);
    process.exit(1);
  }
}

// 1) ゲーム側
const adsJs = `window.AD_CONFIG = ${JSON.stringify({
  banner: cfg.bannerId,
  inter: cfg.interstitialId,
  test: cfg.test !== false
}, null, 2)};\n`;
fs.writeFileSync(path.join(root, 'www', 'ads-config.js'), adsJs);
console.log('www/ads-config.js を更新しました');

// 2) Android 側（android フォルダがまだ無いときは何もしない）
const manifest = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifest)) {
  console.log('android フォルダがまだ無いので、Android 側の設定は飛ばしました');
  process.exit(0);
}
let xml = fs.readFileSync(manifest, 'utf8');
const tag = `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${cfg.appId}" />`;
const re = /<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/;
if (re.test(xml)) {
  xml = xml.replace(re, tag);
} else {
  const m = xml.match(/<application\b[^>]*>/);
  if (!m) {
    console.error('AndroidManifest.xml に <application> が見つかりません');
    process.exit(1);
  }
  xml = xml.replace(m[0], `${m[0]}\n        ${tag}`);
}
fs.writeFileSync(manifest, xml);
console.log('AndroidManifest.xml に AdMob のアプリIDを設定しました');

// 3) タイ語端末ではアプリ名をタイ語で表示する
const thDir = path.join(root, 'android', 'app', 'src', 'main', 'res', 'values-th');
fs.mkdirSync(thDir, { recursive: true });
fs.writeFileSync(path.join(thDir, 'strings.xml'),
`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">ดวลป่วน 2 คน</string>
    <string name="title_activity_main">ดวลป่วน 2 คน</string>
</resources>
`);
console.log('タイ語のアプリ名を設定しました');
