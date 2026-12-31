import assert from "node:assert/strict";
export async function checkHistory(page,path) {
  const admin=path==="/admin/settings";
  const panel=page.locator(".kp-audit");
  await panel.locator(".audit-toggle").click();
  await panel.locator("li").first().waitFor();
  if(admin) {
    await panel.getByRole("searchbox").fill("customer@example.invalid");
    const response=page.waitForResponse(r=>r.url().includes("/audit/all?q=customer"));
    await panel.getByRole("button",{name:"Search",exact:true}).click();
    await response;
    await panel.locator("li").filter({hasText:"customer@example.invalid"}).first().waitFor();
    assert.equal(await panel.locator("li").filter({hasNotText:"customer@example.invalid"}).count(),0);
  } else {
    assert.equal(await panel.getByText(/@example.invalid/).count(),0);
  }
  await panel.locator("li button").first().waitFor();
  console.log("Activity history passed",path);
}
