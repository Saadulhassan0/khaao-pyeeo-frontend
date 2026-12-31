import Sidebar from "./CorporateSidebar";
import {Catalogue} from "../public/PlansPage";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
export default function CorporateBuyPlansPage(){
  return <main className="customer-dashboard corporate-dashboard">
    <Sidebar/>
    <div className="customer-dashboard-content"><Catalogue title="Buy Plans"/></div>
  </main>;
}
