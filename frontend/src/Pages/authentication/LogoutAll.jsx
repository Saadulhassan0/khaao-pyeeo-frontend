import {useState} from "react";
import {useAuth} from "../../context/useAuth";
import {apiRequest} from "../../services/apiClient";
import {expire} from "../../services/sessionClock";

export default function LogoutAll(){
  const {user}=useAuth();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function revoke(){
    setBusy(true);
    try{
      await apiRequest("/auth/logout-all",{method:"POST"});
      localStorage.setItem("kp-revoke",user.id+":"+Date.now());
      localStorage.removeItem("kp-revoke");
      expire();
    }catch(err){
      setBusy(false);
      setError(err.message);
    }
  }
  return <div>
    <button data-logout type="button" className="kp-link" onClick={revoke} disabled={busy}>Log out from all devices</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
