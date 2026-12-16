import './style.css';
import './appearance.css';
import './access-v144.css';
import {initAppearance} from './appearance';
import { startAuth } from './auth';
initAppearance();
void startAuth();

// Cache public shell on the published origin; never cache authenticated requests.
if(location.hostname==='marks-class-studio.netlify.app'&&'serviceWorker' in navigator&&navigator.onLine){void navigator.serviceWorker.register('/central-offline-v218-sw.js',{scope:'/'}).catch(()=>{});}
