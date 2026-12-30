import assert from "node:assert/strict";

export async function checkGoogle(pageFor,origin){
  const page=await pageFor();
  await page.goto(origin+"/login");
  for(const route of ["login","register","login"]){
    if(new URL(page.url()).pathname!=="/"+route){
      await page.locator(".auth-bottom-text a").click();
      await page.waitForURL(origin+"/"+route);
    }
    await page.locator(route==="register"?"#registerEmail":"#loginEmail").waitFor();
    const button=page.getByRole("button",{name:"Sign in with Google"});
    await button.waitFor();
    for(const width of [320,360,520,768,1280]){
      await page.setViewportSize({width,height:800});

      await button.tap({trial:true});
      const valid=await button.evaluate(el=>{
        const card=document.querySelector(".auth-card").getBoundingClientRect();
        const center=card.x+card.width/2;
        const logo=document.querySelector(".auth-logo img").getBoundingClientRect();
        const icon=el.getBoundingClientRect();
        const box=document.querySelector(".kp-google");
        return !!box.querySelector("svg") && !box.querySelector("iframe") &&
          !box.textContent.includes("Continue with Google") &&
          getComputedStyle(box).backgroundColor==="rgba(0, 0, 0, 0)" &&
          Math.abs(logo.x+logo.width/2-center)<2 && Math.abs(icon.x+icon.width/2-center)<2 &&
          icon.width>=48 && icon.height>=48 && icon.left>=0 && icon.right<=innerWidth;
      });
      assert.ok(valid,route+" logo and touch area at "+width);
    }
  }
  await page.close();
  console.log("Centered logos and Google tap targets passed on both forms at five widths");
}

