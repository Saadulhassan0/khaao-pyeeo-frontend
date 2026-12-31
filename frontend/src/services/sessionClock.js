import {clearPrivateState} from "./tabSession";

let deadline = 0;
let timer;

export function expire() {
  stopClock();
  clearPrivateState();
  window.dispatchEvent(new Event("khaaoPyeeoAuthExpired"));
}

export function stopClock() {
  clearTimeout(timer);
  deadline = 0;
}

export function expired() {
  if (!deadline || Date.now()<deadline) return false;
  expire();
  return true;
}

export function syncClock(session) {
  if (!session) return;
  const {serverTime, idleUntil, expiresAt} = session;
  const remaining = Math.min(idleUntil,expiresAt)-serverTime;
  if (!Number.isFinite(remaining)) return expire();
  stopClock();
  deadline = Date.now()+remaining;
  timer = setTimeout(expire,Math.max(0,remaining));
}
