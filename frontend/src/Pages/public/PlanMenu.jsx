import { useState } from "react";
import "../../styles/components/meal-plans.css";

export function PlanMenu({rows = [], foods = [], monthly = false}) {
  const [week, setWeek] = useState(1);
  const multiple = monthly && rows.length > 5;
  const selected = multiple ? week : 1;
  return <div className="mealplan-menu">
    {multiple && <div className="mealplan-switch">
      {[1,2,3,4].map(n => <button type="button" key={n} aria-pressed={selected === n}
        onClick={()=>setWeek(n)}>Week {n}</button>)}
    </div>}
    {monthly && !multiple && <small>This menu repeats for four weeks.</small>}
    {rows.filter(r=>(r.week || 1) === selected).map(row=>{
      const meal = typeof row.meal === "object" ? row.meal : foods.find(f=>f._id === row.meal);
      return <div className="mealplan-dish" key={row.day}>
        {meal?.image && <img loading="lazy" src={meal.image} alt="" />}
        <div><small>{row.day}</small><strong>{row.description || meal?.name || "Choose a dish"}</strong></div>
      </div>;
    })}
  </div>;
}

export function Features({text}) {
  const lines = [...new Set((text || "").split(/\r?\n/).map(v=>v.trim()).filter(Boolean))];
  return lines.length ? <div className="mealplan-features"><h3>What’s included</h3>
    {lines.map(line=><p key={line}>✓ {line}</p>)}</div> : null;
}
