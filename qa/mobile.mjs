import assert from "node:assert/strict";
export async function mobile(pageFor, origin, admin, token, corp) {
  for (const [session, path] of [
    [null, "/"],
    [admin, "/admin"],
    [token, "/customer/customization"],
    [corp, "/corporate/customize"],
  ]) {
    const p = await pageFor(session);
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(origin + path);
    const menu = p.locator(".kp-menu");
    const nav = p.locator(".kp-links,.admin-sidebar,.customer-sidebar").first();
    await menu.click();
    await nav.waitFor({ state: "visible" });
    await menu.click();
    await nav.waitFor({ state: "hidden" });
    if (session === admin) {
      await p.goto(origin + "/customize");
      await p.waitForURL(origin + "/admin");
      await p.locator(".admin-sidebar").waitFor({ state: "attached" });
      assert.equal(await p.locator("textarea[name=Monday]").count(), 0);
      for (const blocked of [
        "/cart",
        "/delivery-details",
        "/booking-confirmation",
        "/payment-information",
        "/customer/customization",
        "/corporate/customize",
      ]) {
        await p.goto(origin + blocked);
        await p.waitForURL(origin + "/admin");
      }
      await p.goto(origin + "/admin/settings");
      const automatic = p.getByLabel("Automatic admin WhatsApp alerts");
      for (const on of [true, false]) {
        await automatic.setChecked(on);
        await p.getByRole("button", { name: "Save notifications", exact: true }).click();
        await p.getByText("Notification settings saved.", { exact: true }).waitFor();
        await p.reload();
        await automatic.waitFor();
        assert.equal(await automatic.isChecked(), on);
        assert.ok(await p.getByRole("button", { name: "Send WhatsApp test" }).isDisabled());
      }
      console.log("Mobile admin WhatsApp switch persisted on and off across refresh");
      await p.getByText("Logo and hero", { exact: true }).click();
      const photo = p.locator("input[type=file]").first();
      await photo.setInputFiles({
        name: "logo.png",
        mimeType: "image/png",
        buffer: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      });
      await p.locator('.kp-card img[src^="data:"]').first().waitFor();
      await p.fill('[name="heroTitle"]', "Fresh from our kitchen");
      await p.fill('[name="phone"]', "03012345000");
      await p.fill('[name="whatsapp"]', "0312 3456789");
      for (const platform of ["Facebook", "Instagram"]) {
        await p.getByRole("button", { name: "Add " + platform, exact: true }).click();
        await p.getByLabel(platform + " URL").last().fill("https://www." + platform.toLowerCase() + ".com/kp-test");
      }
      await p.getByRole("button", { name: "Save Settings", exact: true }).click();
      await p.getByText("Website settings saved to MongoDB.").waitFor();
      await p.goto(origin + "/");
      await p.getByRole("heading", { name: "Fresh from our kitchen" }).waitFor();
      const wa = p.locator('#contact a[href="https://wa.me/923123456789"]');
      assert.match(await wa.innerText(), /0312 3456789/);
      assert.equal(await p.locator('#contact a[href="tel:03012345000"]').count(), 1);
      for (const platform of ["Facebook", "Instagram"]) {
        const link = p.locator("#about").getByRole("link", { name: platform, exact: true });
        assert.equal(await link.getAttribute("href"), "https://www." + platform.toLowerCase() + ".com/kp-test");
      }
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      console.log("Saved phone, WhatsApp, Facebook and Instagram passed at 360px");
      const box = await p.locator(".footer-brand-area img").boundingBox();
      const heading = await p.locator(".footer-brand-area h2").boundingBox();
      assert.ok(
        box &&
          heading &&
          Math.abs(box.x + box.width / 2 - heading.x - heading.width / 2) < 2 &&
          box.y + box.height <= heading.y,
      );
      await p.locator(".kp-menu").click();
      await p.locator(".kp-links").getByText("Meal plans").click();
      await p.waitForURL(origin + "/plans");
      await p.goBack();
      await p.waitForURL(origin + "/");
      console.log(
        "Admin route restrictions, logo upload, footer centering, heading, mobile navigation and back passed",
      );
    }
    if (session && session !== admin) {
      for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
        await p.fill("textarea[name=" + day + "]", "Rice for " + day);
      await p.fill("input[name=address]", "Office street 12");
      await p.getByText("Submit customization request").click();
      await p.getByText(/saved. We’ll notify/).waitFor();
      await p.locator(".kp-bell button").first().click();
      await p.locator(".kp-notices").getByText("Customization request submitted", { exact: true }).first().click();
      await p.waitForURL(/record=/);
    }
    await p.close();
  }
  const staff = await pageFor(admin);
  await staff.goto(origin + "/admin/customization");
  const card = staff.locator("article.kp-card").first();
  await card.locator("textarea").fill("Please confirm your portions");
  await card.getByText("Request changes", { exact: true }).click();
  await staff.getByText("Team reply — Please confirm your portions").first().waitFor();
  await staff.close();
  console.log("Phone drawers, admin redirect, both typed forms and notification links passed");
}
