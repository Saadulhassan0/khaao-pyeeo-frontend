import {useState} from "react";
import {Link} from "react-router-dom";
import CustomerSidebar from "./CustomerSidebar";
import {useInitialLoad} from "../../hooks/useInitialLoad";
import {apiRequest} from "../../services/apiClient";
import DeliveryHistory from "./DeliveryHistory";
import {PlanMenu} from "../public/PlanMenu";
import "../../styles/layouts/customer.css";

export function Schedule({corporate=false}) {
  const [items,setItems] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  async function load(background=false) {
    if (background !== true) setLoading(true);
    setError("");
    try {
      const {data} = await apiRequest("/subscriptions/my");
      setItems(data.filter(s=>s.mealSchedule?.length && ["active","paused"].includes(s.status)));
    } catch(err) {setError(err.message);}
    finally {setLoading(false);}
  }
  useInitialLoad(load, true);
  return <section className="customer-dashboard-content">
    <div className="mealplan-shop">
      <header><h1>{corporate?"Corporate schedule":"Meal schedule"}</h1>
        <button onClick={()=>{void load();window.dispatchEvent(new Event("kp:deliveries"));}} disabled={loading}>Refresh</button></header>
      {loading && <p>Loading schedule…</p>}
      <DeliveryHistory/>
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !items.length && <p>Your menu will appear after activation.{" "}
        <Link to={corporate?"/corporate/buy-plans":"/customer/buy-plans"}>Browse plans</Link></p>}
      <div className="mealplan-grid">{items.map(s=><article key={s._id} className="mealplan-card mealplan-body">
        <h2>{s.planName || "Custom subscription"} · {s.status}</h2>
        <p>{s.duration} · {s.bookingReference}</p>
        <PlanMenu rows={s.mealSchedule} monthly={s.duration==="monthly"}/>
      </article>)}</div>
    </div>
  </section>;
}
export default function CustomerMealSchedulePage(){
  return <main className="customer-dashboard"><CustomerSidebar/><Schedule/></main>;
}
