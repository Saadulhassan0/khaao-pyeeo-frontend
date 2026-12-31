import {useEffect} from "react";
import {apiRequest, TOKEN_KEY} from "../services/apiClient";
import {expire, expired} from "../services/sessionClock";

export function useSession(user) {
  const account=user?.id;
  useEffect(()=>{
    if(!account) return;
    let closed=false, busy=false, pending=false, last=0, timer;
    const events=["pointerdown","keydown","wheel","touchstart","input","click"];
    function send() {
      if(closed || busy || expired() || !sessionStorage.getItem(TOKEN_KEY)) return;
      clearTimeout(timer);
      const activity=pending;
      pending=false;
      if(activity) last=Date.now();
      busy=true;
      apiRequest(activity?"/auth/activity":"/auth/session",activity?{method:"POST"}:{})
        .catch(()=>{ /* A failed request cannot extend the local deadline. */ })
        .finally(()=>{
          busy=false;
          if(!closed && pending) schedule();
        });
    }
    function schedule() {
      clearTimeout(timer);
      timer=setTimeout(send,Math.max(0,last+15000-Date.now()));
    }
    function interact(event) {
      if(!event.isTrusted || document.hidden || expired()) return;
      if(event.target.closest?.("[data-logout],.admin-logout,.customer-logout")) {
        clearTimeout(timer);
        pending=false;
        return;
      }
      pending=true;
      if(!busy) schedule();
    }
    function visible() {
      if(expired()) return;
      if(document.hidden) {
        if(pending) send();
      } else send();
    }
    function sync(e) {
      if(e.key==="kp-revoke" && e.newValue?.split(":")[0]===String(account)) expire();
    }
    events.forEach(name=>window.addEventListener(name,interact,{capture:true,passive:true}));
    document.addEventListener("visibilitychange",visible);
    window.addEventListener("focus",visible);
    window.addEventListener("storage",sync);
    const interval=setInterval(()=>{if(!document.hidden && !pending) send();},60000);
    return ()=>{
      closed=true;
      clearTimeout(timer);
      clearInterval(interval);
      events.forEach(name=>window.removeEventListener(name,interact,true));
      document.removeEventListener("visibilitychange",visible);
      window.removeEventListener("focus",visible);
      window.removeEventListener("storage",sync);
    };
  },[account]);
}
