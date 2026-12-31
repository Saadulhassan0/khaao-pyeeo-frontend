import {useEffect, useState} from "react";
import {apiRequest} from "../../services/apiClient";
import {useAuth} from "../../context/useAuth";
import {useSearchParams} from "react-router-dom";

export function usePlans() {
  const {user,loading} = useAuth();
  const corporate = user?.accountType === "corporate" && user?.role !== "admin";
  const [query] = useSearchParams();
  const [count,setCount] = useState(query.get("people") || user?.corporateProfile?.headcount || 3);
  const people = corporate ? Number(count) : 1;
  const [quote,setQuote] = useState(null);
  const [data,setData] = useState(null);
  const [refresh,setRefresh] = useState(0);
  const [error,setError] = useState("");
  useEffect(()=>{
    let live = true;
    apiRequest("/plans").then(result=>{
      if(live) setData(result);
    }).catch(err=>{if(live) setError(err.message);});
    return ()=>{live=false;};
  },[refresh]);
  const valid = !corporate || (Number.isSafeInteger(people) && people>=3);
  useEffect(()=>{
    if (!corporate || !valid) return;
    let live = true;
    const timer = setTimeout(()=>{
      apiRequest("/corporate/discount/"+people)
        .then(result=>{if(live) setQuote({people, discount:result.discountPercentage});})
        .catch(err=>{if(live) setQuote({people,error:err.message});});
    },200);
    return ()=>{live=false;clearTimeout(timer);};
  },[people,corporate,valid,refresh]);
  const discount = corporate ? (quote?.people===people ? quote.discount : null) : 0;
  function price(value) {
    if(value==null || !valid || discount==null) return null;
    const base=value*people;
    return Number((base-base*discount/100).toFixed(2));
  }
  return {plans:data?.plans || [], foods:data?.foods || [],user,corporate,people,count,setCount,
    discount, price, loading: loading || (!data && !error), error,
    warning:!valid ? "Enter a whole number of at least three people." :
      corporate && quote?.people===people ? quote.error : "",
    reload:()=>{setError("");setQuote(null);setRefresh(n=>n+1);}};
}
