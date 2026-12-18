import './style.css';
import './appearance.css';
import './access-v144.css';
import {initAppearance} from './appearance';
import { startAuth } from './auth';
initAppearance();
void startAuth();

// Cache public shell on the published origin; never cache authenticated requests.
// V260: register the published shell worker even when the browser is offline.
// A previously installed worker can then serve the cached shell after a restart.
if(location.hostname==='marks-class-studio.netlify.app'&&'serviceWorker' in navigator){void navigator.serviceWorker.register('/central-offline-v260-sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});}
