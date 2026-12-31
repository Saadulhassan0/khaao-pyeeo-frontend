import assert from "node:assert/strict";

export async function checkout(pageFor,origin,token,admin) {
  const page=await pageFor(token);
  await page.goto(origin+"/plans/basic");
  await page.getByRole("button",{name:/Monthly/}).click();
  await page.getByText("20 meals over 4 weeks").waitFor();
  assert.equal(await page.locator(".mealplan-dish").count(),5);
  await page.getByRole("button",{name:/Weekly/}).click();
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
  await staff.locator(".request-panel article").filter({hasText:"Basic · weekly · accepted"}).first().waitFor();
  await page.goto(origin+"/customer/subscription");
  await page.getByText(/PKR 900 · paid/).first().waitFor();
  await page.goto(origin+"/customer/schedule");
  await page.getByText("Basic · active",{exact:true}).first().waitFor();
  await page.goto(origin+"/customer");
  await page.getByText(/Today’s meal/).waitFor();
  await page.close();await staff.close();
  console.log("Browser checkout, proof, admin verification, activation and customer history passed");
}
