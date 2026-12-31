import { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "./activityHistory.css";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
});
const groups = ["account", "orders", "payments", "complaints", "customization-requests",
  "subscription-requests", "subscriptions", "deliveries", "management"];

function Entry({ item, current, find }) {
  return <li>
    <div className="audit-line">
      <strong>{item.action}</strong>
      <span className="audit-badge" data-result={item.result}>{item.result}</span>
    </div>
    <time dateTime={item.at}>{clock.format(new Date(item.at))} PKT</time>
    {item.account && <p>{item.account.name} · {item.account.email} {item.kind && " · "+item.kind}</p>}
    <p>{item.device}</p>
    <p>{[item.ip, item.country, item.network].filter(Boolean).join(" · ") || "Network unavailable"}</p>
    {item.record && <p>Record <button type="button" onClick={()=>find(item.record)}>
      {item.reference || item.record}</button></p>}
    {item.session && <p>Session <button type="button" onClick={()=>find(item.session)}>
      {item.session}</button>{current===item.session && " · This session"}</p>}
  </li>;
}

export default function ActivityHistory({ admin=false }) {
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [page,setPage]=useState(null);
  const [criteria,setCriteria]=useState({});
  const [input,setInput]=useState({});
  const field=name=>({
    value:input[name] || "",
    onChange:e=>setInput({...input,[name]:e.target.value}),
  });
  async function search(filters, before) {
    if(busy) return;
    setBusy(true);
    setError("");
    if(!before) {
      setPage(null);
      setInput(filters);
      setCriteria(filters);
    }
    try {
      const query=new URLSearchParams(filters);
      if(before) query.set("before",before);
      const result=await apiRequest("/audit/"+(admin?"all":"me")+"?"+query);
      if(before) result.items=[...page.items,...result.items];
      setPage(result);
    } catch(err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  function toggle() {
    if(!open && !busy) search({});
    setOpen(!open);
  }
  return <section className="kp-audit">
    <button type="button" className="audit-toggle" aria-expanded={open} onClick={toggle}>
      <History size={20}/>{admin?"Account activity logs":"My activity"}
      <ChevronDown size={18}/>
    </button>
    {open && <div className="audit-panel">
      <p>{admin?"Review activity across all accounts.":"Review sign-ins and changes to your account."}
        {" "}Select a session or record to see related actions.</p>
      <form className="audit-filters" onSubmit={e=>{e.preventDefault();search(input);}}>
        <label>Search activity
          <input type="search" maxLength={254} {...field("q")}
            placeholder={admin?"Email, IP, action, session or ID":"Action, session or record ID"}/>
        </label>
        <label>Date (PKT)<input type="date" {...field("date")}/></label>
        <label>Activity
          <select {...field("group")}>
            <option value="">All activity</option>
            {groups.map(key=><option key={key} value={key}>
              {key[0].toUpperCase()+key.slice(1).replaceAll("-"," ")}</option>)}
          </select>
        </label>
        <label>Result
          <select {...field("result")}>
            <option value="">All results</option>
            <option>Success</option><option>Failed</option><option>Pending</option>
          </select>
        </label>
        <button type="submit" disabled={busy}>Search</button>
        <button type="button" disabled={busy} onClick={()=>search({})}>Reset</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {page && <>
        {!page.items.length && <p>No matching activity.</p>}
        <ol>{page.items.map(item=><Entry key={item._id} item={item}
          current={page.current} find={q=>search({q})}/>)}</ol>
        {page.next && <button type="button" className="audit-more" disabled={busy}
          onClick={()=>search(criteria,page.next)}>Show older activity</button>}
        <small>Records expire after {page.days} days. Device details are browser-reported.
          Network and country estimates may differ from your physical location. IP data from{" "}
          <a href="https://db-ip.com" target="_blank" rel="noreferrer">DB-IP</a> and RouteViews.</small>
      </>}
      {busy && <p role="status">Loading activity…</p>}
    </div>}
  </section>;
}
