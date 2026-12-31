import assert from "node:assert/strict";
export async function sessionScreens(pageFor,origin,token) {
  const page=await pageFor();
  await page.goto(origin+"/login");
  await page.evaluate(value=>sessionStorage.setItem("khaaoPyeeoToken",value),token);
  await page.goto(origin+"/customer");
  const ready=()=>page.locator(".customer-dashboard").first().waitFor();
  await ready();
  await page.reload();
  await ready();
  const [other]=await Promise.all([
    page.waitForEvent("popup"),
    page.evaluate(()=>{window.open("/customer","_blank");}),
  ]);
  await other.waitForURL(origin+"/login",{timeout:10000});
  const signedIn=p=>p.evaluate(()=>Boolean(sessionStorage.getItem("khaaoPyeeoToken")));
  assert.equal(await signedIn(other),false);
  await other.close();
  assert.equal(await signedIn(page),true);
  await page.route("**/auth/me",async route=>{
    const response=await route.fetch();
    const data=await response.json();
    data.session.idleUntil=data.session.serverTime+2500;
    await route.fulfill({response,json:data});
  });
  await page.reload();
  await ready();
  await page.waitForURL(origin+"/login",{timeout:10000});
  assert.equal(await signedIn(page),false);
  await page.close();
  console.log("Refresh, separate tab and silent timeout passed");
}
