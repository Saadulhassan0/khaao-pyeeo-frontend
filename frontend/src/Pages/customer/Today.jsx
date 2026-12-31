import {useState} from "react";
import "../../styles/components/meal-plans.css";
const day = 86400000;

export default function Today({subscriptions,deliveries=[]}) {
  const [now] = useState(()=>Date.parse(new Date(Date.now()+5*3600000).toISOString().slice(0,10)));
  const weekday = new Date(now).toLocaleDateString("en-US",{weekday:"long",timeZone:"UTC"});
  const active = subscriptions.filter(s=>s?.status==="active" && s.paymentStatus==="Verified" &&
    Date.parse(s.startDate)<=now && Date.parse(s.endDate)>now);
  if (!active.length) return null;
  return <section className="mealplan-today"><h2>Today’s meal · {weekday}</h2>
    {active.map(s=>{
      const week = Math.floor((now-Date.parse(s.startDate))/(7*day))+1;
      const meal = s.mealSchedule?.find(r=>r.day===weekday && (!r.week || r.week===week));
      const delivery = deliveries.find(d=>(d.subscription?._id || d.subscription)===s._id &&
        Date.parse(d.scheduledDate) >= now && Date.parse(d.scheduledDate)<now+day);
      let remaining=0;
      for(let t=now;t<Date.parse(s.endDate) && t<now+28*day;t+=day) {
        const w = new Date(t).getUTCDay();
        if(w>=1 && w<=5 && (t!==now || delivery?.status!=="delivered")) remaining++;
      }
      return <div key={s._id} className="mealplan-dish">
        {meal?.meal?.image && <img alt="" src={meal.meal.image}/>}
        <div><small>{s.planName || "Custom"} · {s.duration} · {remaining} meal days left</small>
          <strong>{meal ? meal.description || meal.meal?.name || "Meal scheduled" : "No delivery today"}</strong>
          {meal && <p>{delivery?.status?.replaceAll("_"," ") || "Awaiting delivery schedule"}</p>}
        </div>
      </div>;
    })}
  </section>;
}
