const key = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY?.trim();
export const googleConfigured = Boolean(key);
let loading;
export function loadMaps() {
  if (!key) return Promise.reject(new Error("Missing Google Maps key"));
  if (globalThis.google?.maps?.importLibrary) return Promise.resolve();
  if (!loading) loading = new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    const callback="__emuClassRoutesReady";
    const finish=(error)=>{clearTimeout(timer);delete globalThis[callback];if(error){script.remove();reject(error);}else resolve();};
    const timer=setTimeout(()=>finish(new Error("Google Maps load timeout")),20000);
    globalThis[callback]=()=>finish();
    script.onerror=()=>finish(new Error("Google Maps failed to load"));
    script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=${callback}`;
    script.async=true;
    document.head.append(script);
  }).catch(error=>{loading=undefined;throw error;});
  return loading;
}
