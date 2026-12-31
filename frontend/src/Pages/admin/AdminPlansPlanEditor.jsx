import {useEffect, useRef, useState} from "react";
import {PlanMenu, Features} from "../public/PlanMenu";
import {days, money} from "../public/planFormat";

export default function AdminPlansPlanEditor({
  form, foods, editingId, handleSave, handleChange, saving, message, cancelEditing,
}) {
  const root = useRef(null);
  const [week,setWeek] = useState(1);
  const [preview,setPreview] = useState(false);
  const [error,setError] = useState("");
  const [reading,setReading] = useState(false);
  useEffect(()=>{root.current.scrollIntoView({block:"start"});},[]);
  const set = (name,value)=>handleChange({target:{name,value}});
  const four = form.schedule.length === 20;
  const rows = form.schedule.length ? form.schedule : days.map(day=>({week:1,day,meal:""}));
  function changeWeeks(expand) {
    if (!expand && !window.confirm("Replace weeks 2–4 with the first week's meals?")) return;
    setWeek(1);
    set("schedule",Array.from({length:expand?20:5},(_,i)=>({...rows[i%5],week:1+Math.floor(i/5)})));
  }
  function upload(file) {
    if (!file) return;
    if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > 1048576)
      return setError("Select a PNG, JPEG or WebP up to 1 MB.");
    setError(""); setReading(true);
    const reader = new FileReader();
    reader.onload = ()=>set("cover",reader.result);
    reader.onerror = ()=>setError("Unable to read the image.");
    reader.onloadend = ()=>setReading(false);
    reader.readAsDataURL(file);
  }
  return <section className="admin-plan-editor mealplan-editor" ref={root}>
    <h2>{editingId === "__new__" ? "Create a plan" : "Edit " + form.name}</h2>
    <form onSubmit={handleSave}>
      <label>Plan name<input required name="name" value={form.name} onChange={handleChange}/></label>
      <label>Short description<textarea name="description" value={form.description} onChange={handleChange}/></label>
      <label>Cover image · up to 1 MB<input type="file" accept="image/jpeg,image/png,image/webp"
        disabled={reading} onChange={e=>upload(e.target.files[0])}/></label>
      {form.cover && <div><img className="mealplan-cover" src={form.cover} alt="Selected cover"/>
        <button type="button" onClick={()=>set("cover","")}>Remove cover</button></div>}
      {error && <p role="alert">{error}</p>}
      <div className="admin-plan-price-fields">
        {["weekly","monthly"].map(period=><label key={period}>{period === "weekly" ? "Weekly" : "Monthly"} price (PKR)
          <input type="number" min="0" step="0.01" name={period+"Price"} value={form[period+"Price"]} onChange={handleChange}/>
        </label>)}
      </div>
      <h3>Meal schedule</h3>
      {form.meals && <aside>Previously entered dishes · check the suggested days and select any missing dishes before saving.
        <p style={{whiteSpace:"pre-line"}}>{form.meals}</p></aside>}
      <p>Weekly orders use week 1. <a href="/admin/food-items" target="_blank" rel="noreferrer">Manage food items</a></p>
      <label>Monthly schedule<select value={four?"4":"1"} onChange={e=>changeWeeks(e.target.value==="4")}>
        <option value="1">Repeat week 1 for four weeks</option>
        <option value="4">Set four different weeks</option>
      </select></label>
      {four && <div className="mealplan-switch">{[1,2,3,4].map(n=><button key={n} type="button"
        aria-pressed={n===week} onClick={()=>setWeek(n)}>Week {n}</button>)}</div>}
      {rows.filter(r=>r.week===week).map(r=>{
        const food = foods.find(f=>f._id===r.meal);
        return <label key={r.day}>{r.day}
          <div className="mealplan-select">
            <select aria-label={r.day} value={r.meal} onChange={e=>set("schedule",
              rows.map(row=>row===r ? {...row,meal:e.target.value} : row))}>
              <option value="">Choose food</option>
              {r.meal && !food && <option disabled value={r.meal}>Missing dish</option>}
              {foods.filter(f=>f.isAvailable || f===food).map(f=><option key={f._id} value={f._id}
                disabled={!f.isAvailable}>{f.name}{!f.isAvailable && " (unavailable)"}</option>)}
            </select>
            {food?.image && <img src={food.image} alt={food.name}/>}
          </div>
        </label>;
      })}
      <label>Features · one per line<textarea name="features" rows="4" value={form.features} onChange={handleChange}/></label>
      <label>Visibility<select value={String(form.active)} onChange={e=>set("active",e.target.value==="true")}>
        <option value="true">Active</option><option value="false">Inactive</option>
      </select></label>
      <button type="button" onClick={()=>setPreview(!preview)}>{preview?"Hide preview":"Preview plan"}</button>
      {preview && <section className="mealplan-preview"><h2>{form.name}</h2><p>{form.description}</p>
        <p>Weekly {money(form.weeklyPrice || null)} · Monthly {money(form.monthlyPrice || null)}</p>
        <PlanMenu rows={rows} foods={foods} monthly/><Features text={form.features}/></section>}
      {message && <p role="alert">{message}</p>}
      <div className="admin-plan-actions">
        <button className="admin-plan-save-button" disabled={saving||reading}>Save Plan</button>
        <button type="button" onClick={cancelEditing}>Cancel</button>
      </div>
    </form>
  </section>;
}
