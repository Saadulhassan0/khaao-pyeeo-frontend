import assert from "node:assert/strict";
import mongoose from "mongoose";
import Category from "../src/models/Category.js";
import Food from "../src/models/FoodItem.js";
import Plan from "../src/models/Plan.js";
import Tier from "../src/models/DiscountTier.js";

export async function demo(context) {
  assert.equal(mongoose.connection.host,"127.0.0.1");
  assert.equal(mongoose.connection.name,"isolated");
  const category=await Category.create({name:"Lunch"});
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday"];
  const examples=[
    ["Basic",1950,["Chicken Qorma","Mix Sabzi","Daal Chana + Rice","Chicken Kofta","Chicken Biryani"]],
    ["Standard",2750,["Chicken Karahi","Aloo Matar Pulao","Kari Pakora","Beef Kofta + Egg","Chicken Biryani"]],
    ["Premium",3750,["Chicken White Karahi","Chinese Rice + Chicken Manchurian","Chicken Haleem","Palak Gosht","Beef Pulao"]],
  ];
  const pictures={"Chicken Biryani":"chicken-biryani","Mix Sabzi":"mix-sabzi","Chicken Karahi":"chicken-karahi"};
  for(const [name,weeklyPrice,meals] of examples){
    const schedule=[];
    for(const [index,dish] of meals.entries()){
      const picture=pictures[dish];
      const food=await Food.findOne({name:dish}) || await Food.create({
        name:dish,category:category.id,price:weeklyPrice/5,image:picture?"/images/"+picture+".jpg":"",
      });
      schedule.push({week:1,day:days[index],meal:food.id});
    }
    await Plan.create({id:name.toLowerCase(),name,weeklyPrice,monthlyPrice:4*weeklyPrice,
      schedule,features:"Home delivery\nWeekday lunch",description:"Local preview menu"});
  }
  await Tier.create({name:"Test team rate",minHeadcount:10,discount:10});
  const {browse}=await import("../../qa/browser.mjs");
  await browse({...context,demo:true});
}
