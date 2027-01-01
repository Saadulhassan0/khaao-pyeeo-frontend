import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import { apiRequest } from "../../services/apiClient";
import "./deliveryHistory.css";

const labels = {
  scheduled: "Scheduled", preparing: "Preparing", out_for_delivery: "Out for delivery",
  delivered: "Delivered", cancelled: "Cancelled",
};
const date = new Intl.DateTimeFormat("en-GB", {
  day:"numeric", month:"short", year:"numeric", timeZone:"Asia/Karachi",
});

export default function DeliveryHistory() {
  const [params] = useSearchParams();
  const selected = params.get("record");
  const [rows,setRows] = useState(null);
  const [limit,setLimit] = useState(5);
  const [error,setError] = useState("");
  async function load() {
    try {
      const {data} = await apiRequest("/deliveries/my");
      setRows([...data].reverse());
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load deliveries.");
    }
  }
  useInitialLoad(load,true);
  useEffect(() => {
    window.addEventListener("kp:deliveries",load);
    return () => window.removeEventListener("kp:deliveries",load);
  },[]);
  const match = rows?.find(row=>row._id===selected);
  const visible = match ? [match,...rows.filter(row=>row!==match)] : rows;
  return <section className="kp-deliveries" aria-label="Delivery tracking">
    <h2>Delivery tracking</h2>
    {error && <p role="alert">{error} <button type="button" onClick={load}>Retry</button></p>}
    {!rows && !error && <p>Loading deliveries…</p>}
    {rows && !error && selected && !match && <p>This delivery is no longer available.</p>}
    {rows?.length===0 && !selected && <p>No deliveries scheduled yet.</p>}
    {visible?.slice(0,limit).map(row=>
      <article key={row._id} id={"record-"+row._id}
        aria-current={row===match ? "true" : undefined}>
        <div><strong>{row.mealDescription || row.foodItem?.name || "Scheduled meal"}</strong>
          <span>{labels[row.status] || row.status}</span></div>
        <p>{date.format(new Date(row.scheduledDate))} · {row.portions || 1} {row.portions>1?"portions":"portion"}</p>
        <p>Booking {row.subscription?.bookingReference || "unavailable"}</p>
        {row.deliveryNotes && <p>Delivery notes · {row.deliveryNotes}</p>}
      </article>)}
    {rows?.length>limit && <button type="button" onClick={()=>setLimit(n=>n+10)}>Show more deliveries</button>}
  </section>;
}
