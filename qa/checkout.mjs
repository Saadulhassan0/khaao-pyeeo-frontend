import assert from "node:assert/strict";

export async function checkout(pageFor,origin,token,admin) {
  const page=await pageFor(token);
  await page.goto(origin+"/plans/basic");
  await page.locator(".plan-add-button").first().click();
  await page.locator(".cart-checkout-button").click();
  for(const [key,value] of Object.entries({name:"Delivery Contact",phone:"03012345677",email:"delivery@example.invalid",address:"Main road"}))
    await page.fill("#delivery-"+key,value);
  await page.locator(".delivery-submit-button").click();
  await page.waitForURL(origin+"/booking-confirmation");
  const summary=await page.locator(".booking-summary").innerText();
  assert.match(summary,/Basic/);assert.match(summary,/900/);
  await page.getByText("Continue to Payment").click();
  await page.fill("#transaction-reference","QA checkout");
  await page.setInputFiles("#payment-proof",{name:"receipt.png",mimeType:"image/png",
    buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=","base64")});
  await page.getByText("Submit Payment Details").click();
  await page.getByText("Payment Details Submitted").waitFor();
  const staff=await pageFor(admin);
  await staff.goto(origin+"/admin/payments");
  const verify=staff.waitForResponse(r=>r.url().endsWith("/status"));
  await staff.locator(".payment-verify-btn:enabled").first().click();
  assert.ok((await verify).ok());
  await staff.goto(origin+"/admin/subscriptions");
  await staff.locator(".request-panel select").first().selectOption({index:1});
  const approved=staff.waitForResponse(r=>r.request().method()==="PATCH"&&r.url().includes("/subscription-requests/"));
  await staff.getByRole("button",{name:"Accept",exact:true}).first().click();
  assert.ok((await approved).ok());
  await page.goto(origin+"/customer/subscription");
  await page.getByText(/PKR 900 · paid/).first().waitFor();
  await page.close();await staff.close();
  console.log("Browser checkout, proof, admin verification, activation and customer history passed");
}
