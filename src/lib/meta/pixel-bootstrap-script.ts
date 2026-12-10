import { FB_PIXEL_ID } from "@/lib/fbpixel";
import { RAW_FBC_STORAGE_KEY } from "@/lib/meta/fbc";
import {
  getMetaPageContentName,
  META_PAGE_CONTENT_NAMES,
  PUBLIC_META_PAGE_PATHS,
} from "@/lib/meta/public-pages";
import { getStoreProductPath, storeProducts } from "@/lib/store/products";

/** Registered /store/product/<slug> pages (live ads product is already in the list). */
function getStoreSlugPagePaths(): string[] {
  return storeProducts
    .map((product) => getStoreProductPath(product))
    .filter(
      (pagePath) =>
        !(PUBLIC_META_PAGE_PATHS as readonly string[]).includes(pagePath),
    );
}

/**
 * Tiny `beforeInteractive` script (page head).
 * Keeps ad attribution early without loading Facebook’s heavy script yet:
 * _fbc cookie → fbq stub → init + PageView queued (same event_id for later CAPI).
 * `fbevents.js` loads with `afterInteractive` in the root layout.
 */
export function getMetaPixelBootstrapScript(): string {
  const pixelId = FB_PIXEL_ID.replace(/[^0-9]/g, "");
  if (!pixelId) {
    return "";
  }

  const slugPaths = getStoreSlugPagePaths();
  const names: Record<string, string> = { ...META_PAGE_CONTENT_NAMES };
  for (const pagePath of slugPaths) {
    const name = getMetaPageContentName(pagePath);
    if (name) {
      names[pagePath] = name;
    }
  }

  const pathsJson = JSON.stringify([...PUBLIC_META_PAGE_PATHS, ...slugPaths]);
  const namesJson = JSON.stringify(names);

  // Keep this self-contained — no imports at runtime.
  // 1. Unconditionally initialize window.fbq queue and pixel ID so client components can safely call fbq.
  // 2. Normalize path and queue initial PageView for allowed public marketing/product pages.
  return `(function(){try{
!function(f,n){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];}(window);
fbq('init','${pixelId}');
var paths=${pathsJson};
var names=${namesJson};
var rawPath=location.pathname||"/";
if(rawPath.indexOf("/embed")===0||rawPath.indexOf("/auth")===0||rawPath.indexOf("/dashboard")===0||rawPath.indexOf("/products")===0||rawPath.indexOf("/location-leads")===0||rawPath.indexOf("/complete-profile")===0)return;
var path=rawPath.replace(/\\/+$/,"")||"/";
var allowed=false;
for(var i=0;i<paths.length;i++){if(paths[i]===path){allowed=true;break;}}
if(!allowed&&/^\\/store\\/product\\/[a-z0-9-]+$/.test(path)){allowed=true;}
if(!allowed)return;
var rawSearch=location.search||"";
var query=rawSearch.charAt(0)==="?"?rawSearch.slice(1):rawSearch;
var key=query?path+"?"+query:path;
var eventId=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("evt_"+Date.now()+"_"+Math.random().toString(36).slice(2,11));
var contentName=names[path]||names[rawPath]||null;
if(!contentName&&path.indexOf("/store/product/")===0){contentName="Store Product: "+path.slice(15);}
var customData=contentName?{content_name:contentName}:{};
var testCodeMatch=/(?:^|[?&#])(?:test_event_code|testCode)=([^&#]+)/i.exec(location.href);
var testEventCode=testCodeMatch&&testCodeMatch[1]?decodeURIComponent(testCodeMatch[1]).trim():"";
window.__LEADCX_META__={initialPageViewKey:key,initialPageViewEventId:eventId,pixelBootstrapped:true,pixelPageViewQueued:true,capiPageViewSent:false,testEventCode:testEventCode||undefined};
try{
var raw="";
var parts=document.cookie.split(";");
for(var c=0;c<parts.length;c++){
var t=parts[c].trim();
if(t.indexOf("_fbc=")===0){raw=t.slice(5);break;}
}
var existing=raw;
while(existing.indexOf("%25")>=0){
try{var d=decodeURIComponent(existing);if(d===existing||d.indexOf("fb.")!==0)break;existing=d;}catch(e){break;}
}
var storedRaw="";
try{storedRaw=sessionStorage.getItem("${RAW_FBC_STORAGE_KEY}")||"";}catch(e){}
var getFbcId=function(v){if(!v)return"";var p=v.split(".");return(p.length>=4&&p[0]==="fb")?p.slice(3).join("."):"";};
var secure=location.protocol==="https:"?"; Secure":"";
var m=/(?:^|[?&#])fbclid=([^&#]+)/i.exec(location.href);
var fbclid=m&&m[1]?String(m[1]).trim():"";
if(fbclid&&fbclid.indexOf(";")<0&&!/[\\r\\n]/.test(fbclid)){
var fbc="fb.1."+Date.now()+"."+fbclid;
if(storedRaw&&getFbcId(storedRaw)===fbclid){fbc=storedRaw;}
else if(existing&&getFbcId(existing)===fbclid){fbc=existing;}
window.__LEADCX_META__.rawFbc=fbc;
try{sessionStorage.setItem("${RAW_FBC_STORAGE_KEY}",fbc);}catch(e){}
if(raw!==fbc){
document.cookie="_fbc="+fbc+"; Path=/; Max-Age=7776000; SameSite=Lax"+secure;
}
}else if(!fbclid&&storedRaw&&/^fb\\.\\d+\\.\\d+\\..+/.test(storedRaw)&&storedRaw.indexOf(";")<0&&!/[\\r\\n]/.test(storedRaw)){
window.__LEADCX_META__.rawFbc=storedRaw;
if(raw!==storedRaw){
document.cookie="_fbc="+storedRaw+"; Path=/; Max-Age=7776000; SameSite=Lax"+secure;
}
}
}catch(e){}
var eventOptions={eventID:eventId};
if(testEventCode){eventOptions.test_event_code=testEventCode;}
fbq('track','PageView',customData,eventOptions);
}catch(e){}})();`;
}
