// Entry point for the root page. Owner pairing and explicit URLs pass through.
import {homeForGuest} from './guest-return.mjs';
let target;
try{target=homeForGuest(location,localStorage);}catch{}
if(target)location.replace(target);
else await import('./app.mjs');
