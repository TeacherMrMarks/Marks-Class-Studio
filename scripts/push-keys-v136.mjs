// Execute once locally. Never upload the printed private key to GitHub.
import {createECDH} from 'node:crypto';
const e=createECDH('prime256v1');e.generateKeys();
console.log('MCS_PUSH_PUBLIC_KEY='+e.getPublicKey().toString('base64url'));
console.log('MCS_PUSH_PRIVATE_KEY='+Buffer.from(e.getPrivateKey().toString('hex').padStart(64,'0'),'hex').toString('base64url'));
console.log('MCS_PUSH_SUBJECT=mailto:SEU_EMAIL (opcional se MCS_OWNER_EMAIL já configurado)');
