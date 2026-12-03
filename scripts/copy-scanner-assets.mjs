import {copyFileSync,mkdirSync,readdirSync} from 'node:fs';
mkdirSync('dist/scanner-ocr-core',{recursive:true});mkdirSync('dist/scanner-ocr-lang',{recursive:true});
copyFileSync('node_modules/jsqr/dist/jsQR.js','dist/scanner-qr-v69.js');
for(const f of ['tesseract.min.js','worker.min.js'])copyFileSync('node_modules/tesseract.js/dist/'+f,'dist/scanner-ocr-'+f);
for(const f of readdirSync('node_modules/tesseract.js-core'))if(/\.(wasm|js)$/.test(f))copyFileSync('node_modules/tesseract.js-core/'+f,'dist/scanner-ocr-core/'+f);
for(const lang of ['por','eng'])copyFileSync('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz','dist/scanner-ocr-lang/'+lang+'.traineddata.gz');
