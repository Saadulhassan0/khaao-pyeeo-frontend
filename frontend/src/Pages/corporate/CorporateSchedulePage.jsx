import CorporateSidebar from "./CorporateSidebar";
import {Schedule} from "../customer/CustomerMealSchedulePage";
import "../../styles/layouts/corporate.css";
export default function CorporateSchedulePage(){
  return <main className="customer-dashboard corporate-dashboard"><CorporateSidebar/><Schedule corporate/></main>;
}
