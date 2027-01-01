import {useState} from "react";
import {useNavigate, useLocation, Link} from "react-router-dom";
import {addCartItem} from "../../utils/cartStore";
import {usePlans} from "./usePlans";
import {Headcount} from "./PlansPage";
import {PlanMenu, Features} from "./PlanMenu";
import {money, cover} from "./planFormat";

export default function PlanDetailPage({planType}) {
  const shop = usePlans();
  const navigate = useNavigate();
  const location = useLocation();
  const [choice,choose] = useState("");
  const [error,setError] = useState("");
  const plan = shop.plans.find(p=>p.id===planType) || shop.plans.find(p=>p.id===planType+"-plan");
  if(shop.loading) return <main className="mealplan-page">Loading menu…</main>;
  if(!plan) return <main className="mealplan-page"><p>{shop.error || "This plan is currently unavailable."}</p>
    {shop.error && <button type="button" onClick={shop.reload}>Retry</button>}
    <Link to="/plans">Browse available plans</Link></main>;
  const period = plan[choice+"Price"]!=null ? choice : plan.weeklyPrice!=null?"weekly":"monthly";
  const monthly = period==="monthly";
  const meals = monthly?20:5;
  const price = shop.price(plan[period+"Price"]);
  const admin = shop.user?.role==="admin";
  function buy(direct) {
    if(!shop.user) return navigate("/login",{state:{from:location}});
    const item = {
      id:plan.id+"-"+period, planId:plan.id, planName:plan.name+" Plan", duration:period,
      menuType:monthly?"Monthly · 4 weeks":"Weekly", meals:meals+" meals per person",
      price, quantity:shop.people, revision:plan.updatedAt, description:plan.description,
      discount:shop.discount, schedule:plan.schedule.slice(0,meals).map(row=>({
        day:row.day, week:row.week, description:shop.foods.find(f=>f._id===row.meal)?.name,
      })),
    };
    if(direct) return navigate("/delivery-details",{state:{booking:{direct:true,items:[item],totalAmount:price}}});
    if(!addCartItem(item)) return setError("Unable to save your cart.");
    navigate("/cart");
  }
  return <main className="mealplan-page">
    <section className="mealplan-detail">
      <Link to={shop.corporate?"/corporate/buy-plans":shop.user && !admin?"/customer/buy-plans":"/plans"}>← All plans</Link>
      <div className="mealplan-columns">
        <article className="mealplan-card">
          <img className="mealplan-cover" src={cover(plan)} alt={plan.name}/>
          <div className="mealplan-body">
            <h1>{plan.name} Plan</h1><p>{plan.description}</p>
            <Headcount shop={shop}/>
            <div className="mealplan-switch">
              {["weekly","monthly"].map(key=><button type="button" key={key}
                disabled={plan[key+"Price"]==null} aria-pressed={period===key} onClick={()=>choose(key)}>
                {key==="weekly"?"Weekly":"Monthly"}<br/>
                {shop.discount==null?"—":money(shop.price(plan[key+"Price"]))}
              </button>)}
            </div>
            <strong>{monthly?"20 meals over 4 weeks":"5 meals over 1 week"}{shop.corporate && " per person"}</strong>
            <Features text={plan.features}/>
          </div>
        </article>
        <article className="mealplan-card mealplan-body">
          <h2>What’s on the menu?</h2>
          <PlanMenu rows={plan.schedule} foods={shop.foods} monthly={monthly}/>
          {shop.corporate && price!=null && <p>{shop.people} people × {money(plan[period+"Price"])} · {meals*shop.people} portions</p>}
          <div className="mealplan-rate"><strong>Total</strong><strong>{price==null?"—":money(price)}</strong></div>
          {admin ? <Link className="mealplan-primary" to="/admin/plans">Manage plans</Link> :
            <div className="mealplan-actions">
              <button className="plan-add-button" disabled={price==null} onClick={()=>buy(false)}>Add to Cart</button>
              <button className="mealplan-primary" disabled={price==null} onClick={()=>buy(true)}>Buy Now</button>
            </div>}
          {error && <p role="alert">{error}</p>}
        </article>
      </div>
    </section>
  </main>;
}
