import { Link } from "react-router-dom";
import {PlanMenu} from "./PlanMenu";
import {money, cover} from "./planFormat";
import {usePlans} from "./usePlans";

export function Headcount({shop}) {
  if(!shop.corporate) return null;
  return <div className="mealplan-count">
    <label>Company headcount
      <input type="number" min="3" step="1" value={shop.count} onChange={e=>shop.setCount(e.target.value)}/>
    </label>
    {shop.warning ? <p role="alert">{shop.warning}</p> :
      shop.discount == null ? "Checking rates…" : "Team totals · " + shop.discount + "% discount"}
  </div>;
}

export function Catalogue({title="Our meal plans"}) {
  const shop = usePlans();
  const admin = shop.user?.role === "admin";
  const query = shop.corporate ? "?people="+shop.people : "";
  const plans = [...shop.plans].sort((a,b)=>(a.weeklyPrice??Infinity)-(b.weeklyPrice??Infinity));
  return <section className="mealplan-shop">
    <header><h1>{title}</h1><button type="button" onClick={shop.reload}>{shop.error ? "Retry" : "Refresh"}</button></header>
    <Headcount shop={shop}/>
    {shop.error && <p role="alert">{shop.error}</p>}
    {shop.loading ? <p>Loading plans…</p> : <>
      {!plans.length && !shop.error && <p>No complete menus are available yet. You can request a custom plan.</p>}
      <div className="mealplan-grid">{plans.map(plan=><article key={plan.id} className="mealplan-card">
        <img className="mealplan-cover" src={cover(plan)} alt={plan.name}/>
        <div className="mealplan-body">
          <h2>{plan.name} Plan</h2>
          {plan.description && <p>{plan.description}</p>}
          <p>5 meals a week · Monday to Friday</p>
          {["weekly","monthly"].map(period=>{
            const amount = plan[period+"Price"];
            return amount!=null && <div className="mealplan-rate" key={period}>
              <span>{period==="weekly"?"Week":"4 weeks"}</span>
              <strong>{shop.discount==null?"—":money(shop.price(amount))}</strong>
            </div>;
          })}
          <details><summary>Quick menu preview</summary>
            <PlanMenu rows={plan.schedule} foods={shop.foods} monthly={plan.weeklyPrice==null}/>
          </details>
          <Link className="mealplan-primary" to={admin?"/admin/plans":"/plans/"+plan.id+query}>
            {admin?"Manage plans":"View menu & details"}</Link>
        </div>
      </article>)}</div>
      <aside className="mealplan-custom"><div><h2>Want something different?</h2>
        <p>Tell us what you’d like each weekday.</p></div>
        <Link className="mealplan-primary" to={admin?"/admin/customization":shop.corporate?"/corporate/customize":"/customize"}>
          {admin?"Manage requests":"Customize your plan"}</Link>
      </aside>
    </>}
  </section>;
}

export default function PlansPage(){
  return <main className="mealplan-page"><Catalogue/></main>;
}
