import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";

export async function registration(pageFor,origin){
  for(const office of [false,true]){
    const page=await pageFor();
    await page.goto(origin+"/register");
    const registerEmail=(office?"team":"private")+"@example.invalid";
    const registerPassword="Aa1!"+randomBytes(14).toString("hex");
    const registerPhone=office?"03012345991":"03012345992";
    const target=office?"/corporate":"/customer";
    await page.selectOption("#accountType",office?"corporate":"individual");
    const extra=office?{companyName:"Team QA",representativeName:"QA Lead",companyAddress:"Suite 8",headcount:"4"}:{registerName:"Customer"};
    for(const [id,value] of Object.entries({registerEmail,registerPassword,registerPhone,confirmPassword:registerPassword,...extra}))
      await page.fill("#"+id,value);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(origin+"/verify-account");
    await page.reload();
    await page.waitForSelector("#verification-code");
    assert.ok(await page.getByText("Resend code").isDisabled());
    await page.finishCode();
    await page.waitForURL(origin+target);
    await page.evaluate(()=>sessionStorage.clear());
    await page.goto(origin+"/login");
    await page.locator("button.auth-submit").click();
    assert.equal(await page.locator(".kp-invalid").count(),2);
    await page.fill("#loginEmail",registerEmail);
    await page.locator("button.auth-submit").click();
    assert.equal(await page.locator(".kp-invalid").count(),1);
    assert.equal(await page.locator("#loginPassword").getAttribute("aria-invalid"),"true");
    await page.fill("#loginPassword",registerPassword);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(origin+target);
    await page.goto(origin+target+"/profile");
    await page.getByRole("button",{name:"Log out from all devices"}).click();
    await page.waitForURL(origin+"/login");
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("khaaoPyeeoToken")),null);
    await page.close();
  }
  const saved=await pageFor();
  await saved.setViewportSize({width:360,height:800});
  await saved.goto(origin+"/login");
  await saved.evaluate(()=>{window.identity="savedui"});
  await saved.getByRole("button",{name:"Sign in with Google"}).tap();
  await saved.waitForURL(origin+"/customer");
  await saved.close();
  console.log("Existing customer Google login without SMS passed");
  const page=await pageFor();
  await page.goto(origin+"/forgot-password");
  await page.locator("button.auth-submit").click();
  await page.waitForSelector("#reset-email-error");
  await page.goto(origin+"/reset-password/test");
  await page.fill("#newPassword","Sample!12345");
  await page.locator("button.auth-submit").click();
  assert.equal(await page.locator(".kp-invalid").count(),1);
  assert.equal(await page.locator("#confirmPassword").evaluate(el=>getComputedStyle(el).borderWidth),"0px");
  await page.close();
  console.log("Password registration and login passed for both account types");
}
