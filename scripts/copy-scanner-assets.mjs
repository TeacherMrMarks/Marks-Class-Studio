import {copyFileSync,mkdirSync,readdirSync} from 'node:fs';
copyFileSync('node_modules/jszip/dist/jszip.min.js','dist/zip-v244.js');
for(const part of ['pdf','pdf.worker'])copyFileSync('node_modules/pdfjs-dist/legacy/build/'+part+'.min.mjs','dist/'+part+'-v244.mjs');
mkdirSync('dist/scanner-ocr-core',{recursive:true});mkdirSync('dist/scanner-ocr-lang',{recursive:true});
copyFileSync('node_modules/jsqr/dist/jsQR.js','dist/scanner-qr-v69.js');
for(const f of ['tesseract.min.js','worker.min.js'])copyFileSync('node_modules/tesseract.js/dist/'+f,'dist/scanner-ocr-'+f);
for(const f of readdirSync('node_modules/tesseract.js-core'))if(/\.(wasm|js)$/.test(f))copyFileSync('node_modules/tesseract.js-core/'+f,'dist/scanner-ocr-core/'+f);
for(const lang of ['por','eng'])copyFileSync('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz','dist/scanner-ocr-lang/'+lang+'.traineddata.gz');

// V206: offline PDF rendering uses public build assets, not authenticated records.
import {writeFileSync,statSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
function offlineAssets206(dir,base='/assets'){return readdirSync(dir).flatMap(name=>{const file=join(dir,name);return statSync(file).isDirectory()?offlineAssets206(file,base+'/'+name):[base+'/'+name];});}
writeFileSync('dist/pdf-offline-manifest-v206.json',JSON.stringify(offlineAssets206('dist/assets')));

// V218: generated shell manifest contains only build assets and static public files.
const centralHtml218=readFileSync('dist/index.html','utf8');
const centralRefs218=[...centralHtml218.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(m=>m[1]).filter(x=>!x.startsWith('//')&&!x.startsWith('/.netlify/'));
writeFileSync('dist/central-offline-manifest-v218.json',JSON.stringify([...new Set(['/zip-v244.js?release=V286','/zip-v244.js?release=V285','/zip-v244.js?release=V284','/zip-v244.js?release=V283','/zip-v244.js?release=V282','/zip-v244.js?release=V281','/zip-v244.js?release=V280','/zip-v244.js?release=V279','/zip-v244.js?release=V278','/zip-v244.js?release=V277','/zip-v244.js?release=V272','/zip-v244.js?release=V271','/zip-v244.js?release=V270','/zip-v244.js?release=V269','/zip-v244.js?release=V268','/zip-v244.js?release=V267','/zip-v244.js?release=V266','/zip-v244.js?release=V265','/zip-v244.js?release=V264','/zip-v244.js?release=V263','/zip-v244.js?release=V259','/aula-v225.js?release=V259','/index.html','/school-logo-map198.png','/pedagogical-pdf-v158.html','/mobile-pdf-v126.html','/pedagogical-v159.css',...centralRefs218,'/central-offline-v266-sw.js',...offlineAssets206('dist/assets')])]));

// V232 permanent, credential-free static application shell, same authenticated API and device storage.
import {mobileHtml} from '../netlify/shared/scanner-mobile-v68.mjs';
writeFileSync('dist/app.html',mobileHtml);
writeFileSync('dist/aplicativo.html',mobileHtml);

// V278: offline mobile shell assets follow the exact generated HTML release.
import {APP_VERSION} from '../netlify/shared/app-version.mjs';
const deployedWorker280=readFileSync('public/weekly-sw-v127.js','utf8').replace('__MKS_DEPLOY_RELEASE_280__',APP_VERSION);
writeFileSync('dist/weekly-sw-v127.js',deployedWorker280);
const mobileRefs278=[...mobileHtml.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(m=>m[1]).filter(x=>!x.startsWith('//')&&!x.startsWith('/.netlify/'));
const extraMobile278=['/zip-v244.js','/pdf-v244.mjs','/pdf.worker-v244.mjs'].map(x=>x+'?release='+APP_VERSION);
// Legacy query aliases still used by shared desktop/mobile tools in this build.
const legacyMobile278=['/zip-v244.js?release=V259','/pdf-v244.mjs?release=V259','/pdf.worker-v244.mjs?release=V259','/pedagogical-v159.css?release='+APP_VERSION,'/pedagogical-v159.css?release=V178','/aula-v225.css?release=V259','/mks-v174-512.png','/manifest.webmanifest?v=258'];
const mobileAssets278=[...new Set([...mobileRefs278,...extraMobile278,...legacyMobile278])];
for(const path of mobileAssets278)if(!statSync('dist'+path.split('?')[0]).isFile())throw Error('Arquivo móvel ausente: '+path);
writeFileSync('dist/mobile-shell-manifest-v278.json',JSON.stringify({release:APP_VERSION,assets:mobileAssets278}));
