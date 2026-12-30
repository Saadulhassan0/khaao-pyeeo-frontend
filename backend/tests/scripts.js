import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {fileURLToPath} from "node:url";

export async function runScripts(url,admin,api,identity){
 const customer=await api("/auth/register",null,{...identity,email:"script@example.invalid",phone:"03214567991",accountType:"corporate",companyName:"Test Corp 123",representativeName:"Rep 123",companyAddress:"123 Test St",headcount:5},201);
 const env={...process.env,KP_TEST_API:url,KP_ADMIN_TOKEN:admin,KP_CUSTOMER_TOKEN:customer.token};
  for(const name of ["setup-food","run-weekday-gen","test-stage2b"]){
    const path=fileURLToPath(new URL("../"+name+".ps1",import.meta.url));
    const {stdout}=await promisify(execFile)("pwsh",["-NoProfile","-File",path],{env,windowsHide:true});
    if(/FAILED:|creation failed:|FAIL:/i.test(stdout))throw new Error(name+" did not complete");
    console.log(name,"passed");
  }
}
