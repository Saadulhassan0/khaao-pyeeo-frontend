const keys = ["khaaoPyeeoToken","khaaoPyeeoUser","khaaoPyeeoCustomerCart","kp-check","kp-tab"];

export function clearPrivateState() {
  for (const key of keys.slice(0,-1)) sessionStorage.removeItem(key);
}

// Chrome can clone sessionStorage for Duplicate Tab or window.open.
// A document holds its own independent lock until navigation or close.
export async function prepareTab() {
  for (const key of keys.slice(0,3)) localStorage.removeItem(key);
  const inherited = sessionStorage.getItem("kp-tab");
  const type = performance.getEntriesByType("navigation")[0]?.type;
  if (inherited && (window.opener || !navigator.locks) && type !== "reload") {
    clearPrivateState();
    sessionStorage.removeItem("kp-tab");
  }
  function newKey() {
    const key = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
    sessionStorage.setItem("kp-tab",key);
    return key;
  }
  let key = sessionStorage.getItem("kp-tab") || newKey();
  if (!navigator.locks) return;
  function acquire() {
    return new Promise((resolve,reject)=>{
      navigator.locks.request("kp-tab-"+key,{ifAvailable:true},lock=>{
        resolve(Boolean(lock));
        if (lock) return new Promise(release=>window.addEventListener("pagehide",release,{once:true}));
      }).catch(reject);
    });
  }
  if (!await acquire()) {
    clearPrivateState();
    key = newKey();
    await acquire();
  }
  window.addEventListener("pageshow",e=>{
    if (e.persisted) window.location.reload();
  });
}
