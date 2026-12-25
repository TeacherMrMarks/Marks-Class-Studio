// Public installation links contain no credentials. A private invite is origin-bound.
const APP_PATH='/app.html';
export const previewOrigin278=(origin:string)=>/--[^.]+\.netlify\.app$/i.test(new URL(origin).hostname);
export function permanentApp278(current:string,configured:string):string{
 let origin=new URL(current).origin;
 try{const u=new URL(configured);if(u.protocol==='https:')origin=u.origin;}catch{}
 if(previewOrigin278(origin))origin='https://marks-class-studio.netlify.app';
 return origin+APP_PATH+'?modo=app';
}
export function testApp278(current:string,release:string,stamp:number=Date.now()):string{
 const u=new URL(APP_PATH280,current);u.searchParams.set('modo','app');u.searchParams.set('_mks_refresh',release+'-'+stamp);return u.href;
}
export function inviteApp278(current:string,release:string,token:string):string{
 if(!/^[a-f0-9]{64}$/.test(token))throw Error('Convite não confirmado.');
 const u=new URL(testApp278(current,release));u.hash=token;return u.href;
}
export function storedInvite278(link:string,current:string):string{
 try{const u=new URL(link);return u.origin===new URL(current).origin&&['/.netlify/functions/scanner-v68',APP_PATH,APP_PATH280].includes(u.pathname)&&/^[a-f0-9]{64}$/.test(u.hash.slice(1))?u.href:'';}catch{return '';}
}

// V280: a fresh stable navigation path, on the same origin and device storage.
export const APP_PATH280='/aplicativo.html';
export function permanentApp280(current:string,configured:string):string{
 return new URL(permanentApp278(current,configured)).origin+APP_PATH280+'?modo=app';
}
