import assert from "node:assert/strict";
import Food from "../src/models/FoodItem.js";
import Tier from "../src/models/DiscountTier.js";
import Delivery from "../src/models/Delivery.js";
import Subscription from "../src/models/Subscription.js";

export async function plans({api,admin,token,corporate,food,mealSchedule,payment,orderData,day}) {
  const second = await Food.create({name:"Korma",category:food.category,price:120});
  const schedule = [1,2,3,4].flatMap(week=>mealSchedule.map(({day})=>({
    week,day,meal:week===2?second.id:food.id,
  })));
  const plan = {name:"Family",id:"family",weeklyPrice:1000,monthlyPrice:4000,schedule};
  await api("/plans",admin,{...plan,schedule:schedule.slice(0,4)},409);
  await api("/plans",admin,{...plan,schedule:schedule.map(r=>({...r,day:"Monday"}))},409);
  await api("/plans",admin,plan,201);
  const current = async()=> (await api("/plans")).plans.find(p=>p.id===plan.id);
  assert.equal((await current()).schedule.length,20);
  const included = await Food.create({name:"Plan only",category:food.category});
  await api("/orders",token,{...orderData,items:[{name:included.name,itemType:"food",itemId:included.id}]},400);
  const tier = await Tier.create({name:"Group",minHeadcount:10,discount:10});
  const order = (quantity,extra={})=>({...orderData,items:[{...orderData.items[0],planId:"family",quantity,...extra}]});
  await api("/orders",corporate,order(1),409);
  await api("/orders",token,order(1,{revision:"outdated"}),409);
  await api("/orders",corporate,order(10,{expectedTotal:40000}),409);
  assert.equal((await api("/corporate/discount/10",corporate)).discountPercentage,10);
  const bought = (await api("/orders",corporate,order(10,{expectedTotal:36000}),201)).data;
  assert.equal(bought.totalAmount,36000);
  assert.equal(bought.items[0].mealSchedule[5].description,"Korma");
  await api("/plans/family",admin,{monthlyPrice:4300,schedule:schedule.slice(0,5)},200,"PUT");
  await Food.updateOne({_id:food._id},{isAvailable:false});
  assert.equal(await current(),undefined);
  await api("/food/admin",token,null,403);
  assert.ok((await api("/food/admin",admin)).items.some(item=>item._id===food.id));
  assert.ok(!(await api("/food")).items.some(item=>item._id===food.id));
  await api("/orders",token,order(1),409);
  await Food.updateOne({_id:food._id},{isAvailable:true});
  const proof = (await api("/payments",corporate,{...payment,orderId:bought._id,
    bookingReference:bought.reference,amount:36000},201)).payment;
  const verify = status=>api("/payments/"+proof._id+"/status",admin,{status:"Verified"},status,"PATCH");
  await verify(200);
  await verify(409);
  assert.equal(await Subscription.countDocuments({order:bought._id}),1);
  const activated = await Subscription.findOne({order:bought._id});
  assert.equal(activated.price,36000);
  assert.equal(activated.headcount,10);
  assert.equal(activated.mealSchedule[5].description,"Korma");
  const date = new Date(+day+7*86400000);
  await api("/deliveries/generate",admin,{date:date.toISOString().slice(0,10)});
  const delivery = await Delivery.findOne({subscription:activated._id,scheduledDate:date});
  assert.equal(delivery.mealDescription,"Korma");
  assert.equal(delivery.portions,10);
  await api("/subscriptions/"+activated.id,admin,{status:"expired"},200,"PATCH");
  await tier.deleteOne();
  console.log("Four weeks, price protection, unavailable meals, group discounts and week-two delivery passed");
}
