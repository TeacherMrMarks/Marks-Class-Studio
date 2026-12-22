import './browser-compat-v261';
import './style.css';
import './appearance.css';
import './access-v144.css';
import {initAppearance} from './appearance';
import { startAuth } from './auth';
initAppearance();
void startAuth();

// Cache public shell on the published origin; never cache authenticated requests.
// V261: register the published shell worker even when the browser is offline.
// A previously installed worker can then serve the cached shell after a restart.
const mksNetlifyOrigin261=location.hostname==='marks-class-studio.netlify.app'||location.hostname.endsWith('--marks-class-studio.netlify.app');
if(mksNetlifyOrigin261&&'serviceWorker' in navigator){void navigator.serviceWorker.register('/central-offline-v261-r1-sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});}
