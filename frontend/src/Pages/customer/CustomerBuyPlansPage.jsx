import Sidebar from "./CustomerSidebar";
import {Catalogue} from "../public/PlansPage";
import "../../styles/layouts/customer.css";

export default function CustomerBuyPlansPage(){
  return <main className="customer-dashboard">
    <Sidebar/>
    <div className="customer-dashboard-content"><Catalogue title="Buy More Plans"/></div>
  </main>;
}
