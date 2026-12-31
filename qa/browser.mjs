import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { build, preview } from "../frontend/node_modules/vite/dist/node/index.js";
const { chromium } = createRequire(import.meta.url)("playwright-core");

export async function browse({ readCode,url, admin, token, corporate, demo=false }) {
  const root = fileURLToPath(new URL("../frontend/", import.meta.url));
  const config = {
    root,
    envDir: false,
    logLevel: "error",
    base: "/",
    build: { outDir: "qa-dist" },
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(url),
      "import.meta.env.VITE_GOOGLE_CLIENT_ID": JSON.stringify("test-only.invalid"),
    },
  };
  await build(config);
  const server = await preview({ ...config, preview: { host: "127.0.0.1", port: 5167, strictPort: true } });
  let browser;
  try {
    const cache = process.env.KP_CHROME_CACHE;
    const launch = () => chromium.launch({
      channel: "chrome",
      headless: !process.argv.includes("--preview"),
      args: cache ? [
        "--disk-cache-dir=" + cache, "--disk-cache-size=16777216",
        "--disable-gpu", "--renderer-process-limit=1", "--disable-preconnect", "--js-flags=--max-old-space-size=96", "--disable-background-networking",
        "--disable-extensions", "--disable-component-update"
      ] : [],
    });
    let opened = 0; browser = await launch();
    const origin = "http://127.0.0.1:5167";
    let errors = [],
      count = 0;
    async function pageFor(session) {
      // Recycle an idle QA browser between groups on memory-constrained machines.
      if (cache && opened >= 4 && browser.contexts().length === 0) {
        await browser.close();
        await new Promise(resolve => setTimeout(resolve, 1200));
        browser = await launch();
        opened = 0;
      }
      opened++;
      const page = await browser.newPage({hasTouch:true});
      page.setDefaultTimeout(cache ? 20000 : 7000);
      page.on("pageerror", (e) => {
        errors.push(e.message);
        console.error("Page error", page.url(), e.message);
      });
      page.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(url)) {
          console.log("API error", r.status(), r.url());
          errors.push(r.url());
        }
      });
      if (session)
        await page.addInitScript((value) => sessionStorage.setItem("khaaoPyeeoToken", value), session);
      await page.route("https://accounts.google.com/**", (r) =>
        r.fulfill({
          contentType: "text/javascript",
          body: 'window.google={accounts:{oauth2:{initTokenClient(o){return {requestAccessToken(){o.callback({access_token:window.identity})}}}}}};',
        }),
      );
      page.finishCode=async()=>{
 await page.getByRole("heading",{name:"Verify your email"}).waitFor();
 await page.fill("#verification-code",readCode());
 await page.getByText("Verify code",{exact:true}).click();
 };
 return page;
    }
    if(demo){
      for(const [session,path,selector] of [
        [admin,"/admin/plans",".admin-plan-card"],
        [corporate,"/corporate/buy-plans",".mealplan-card"],
        [token,"/customer/buy-plans",".mealplan-card"],
      ]) {
        const page=await pageFor(session);
        await page.goto(origin+path);
        await page.locator(selector).nth(2).waitFor();
        assert.equal(await page.locator(selector).count(),3);
      }
      console.log("Three isolated previews ready. Use sample data only. Close all preview windows to finish.");
      if(process.argv.includes("--preview")){
        while(browser.isConnected() && browser.contexts().some(ctx=>ctx.pages().length))
          await new Promise(resolve=>setTimeout(resolve,750));
      }
      return;
    }
    await (await import("./sessions.mjs")).sessionScreens(pageFor,origin,token);
    await (await import("./plans.mjs")).planScreens(pageFor,origin,admin,token,corporate);
    await (await import("./password.mjs")).registration(pageFor, origin);
    await (await import("./signin.mjs")).checkGoogle(pageFor,origin);
    await (await import("./mobile.mjs")).mobile(pageFor, origin, admin, token, corporate);
    for (const [kind, width, phone] of [
      ["individual", 360, "03012345678"],
      ["corporate", 1280, "03012345679"],
    ]) {
      const page = await pageFor();
      const target = kind === "individual" ? "/customer" : "/corporate";
      await page.setViewportSize({width,height:800});
      const signIn = async () => {
        await page.goto(origin + "/register");
        await page.fill("#registerEmail","previous@example.invalid");
        await page.fill("#registerName","Manual draft");
        await page.evaluate((value) => (window.identity = value), "browser-" + kind);
        await page.getByRole("button",{name:"Sign in with Google"}).tap();
      };
      await signIn();
      await page.waitForURL(origin+"/complete-profile");
      assert.equal(await page.inputValue("#registerEmail"),"browser-"+kind+"@example.invalid");
      assert.equal(await page.locator("#registerEmail").isEditable(),false);
      assert.equal(await page.inputValue("#fullName"),"Test Member");
      assert.equal(await page.locator("#registerPassword").count(),0);
      await page.selectOption("#accountType", kind);
      if (kind === "corporate") {
        await page.fill("#companyName", "Browser Office");
        await page.fill("#companyAddress", "Street 4");
        await page.fill("#headcount", "5");
      } else await page.fill("#fullName", "Browser Customer");
      // Measure the resting color independently of where the last click left the pointer.
      await page.mouse.move(1,1);
      await page.waitForTimeout(250);
      for (const w of [320, 360, 520, 768, 1280]) {
        await page.setViewportSize({ width: w, height: 800 });
        const fits = await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            getComputedStyle(document.querySelector(".auth-submit")).backgroundColor === "rgb(132, 63, 35)" &&
            document.querySelector("#phone").offsetHeight >= 46,
        );
        if(!fits)console.log(await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,getComputedStyle(document.querySelector(".auth-submit")).backgroundColor,document.querySelector("#phone").offsetHeight]));
        assert.ok(fits, kind + " layout " + w);
      }
      await page.setViewportSize({ width, height: 800 });
      if(kind==="corporate"){
        assert.equal(await page.inputValue("#representativeName"),"Test Member");
      }
      assert.equal(await page.locator("input[type=password],#confirmPassword,#registerPassword").count(),0);
      assert.equal(await page.getByText(/Add a Khao Piyo password/).count(),0);
      if (kind === "corporate") {
        assert.equal(await page.inputValue("#registerEmail"),"browser-corporate@example.invalid");
      }
 await page.fill("#phone", "abc");
      await page.getByText("Complete Registration").click();
      await page.locator('[role="alert"]').waitFor();
      await page.fill("#phone", phone);
 await page.getByText("Complete Registration").click();

      await page.waitForURL(origin + target);
      await page.reload();
      await page.locator(".customer-dashboard").first().waitFor();
      await page.evaluate(() => sessionStorage.clear());
      await signIn();
      await page.waitForURL(origin + target);
      await page.close();
      console.log(kind, "profile, validation, 5 widths, refresh, return passed");
    }
    for (const [session, prefix, paths] of [
      [
        null,
        "",
        ["", "/plans", "/plans/basic", "/login", "/register", "/forgot-password", "/complete-profile"],
      ],
      [
        token,
        "/customer",
        ["", "/subscription", "/profile", "/complaints", "/customization", "/schedule", "/buy-plans"],
      ],
      [
        corporate,
        "/corporate",
        [
          "",
          "/subscription",
          "/subscriptions",
          "/profile",
          "/complaints",
          "/customize",
          "/schedule",
          "/buy-plans",
        ],
      ],
      [
        admin,
        "/admin",
        [
          "",
          "/categories",
          "/customers",
          "/corporates",
          "/plans",
          "/menus",
          "/food-items",
          "/bookings",
          "/payments",
          "/subscriptions",
          "/deliveries",
          "/settings",
          "/reports",
          "/discounts",
          "/complaints",
          "/customization",
        ],
      ],
    ]) {
      const page = await pageFor(session);
      for (const suffix of paths) {
        const path = prefix + suffix;
        await page.goto(origin + path);
        await page.waitForFunction(() => document.querySelector("#root").innerText.trim().length > 20);
        await page.waitForTimeout(130);
        assert.equal(new URL(page.url()).pathname, path==="/complete-profile"?"/login":path || "/");
        if (["/admin/settings","/customer/profile","/corporate/profile"].includes(path))
          await (await import("./audit.mjs")).checkHistory(page,path);
        for (const width of [360, 768, 1280]) {
          await page.setViewportSize({ width, height: 810 });
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          assert.ok(overflow <= 2, "Page width " + path + " " + width + " overflow " + overflow);
        }
        count++;
      }
      await page.close();
      console.log("Routes checked", count);
    }


    await (await import("./checkout.mjs")).checkout(pageFor, origin, token, admin);
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.httpServer.close();
  }
}
