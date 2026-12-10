import { test, expect, type Page } from "@playwright/test";

// clicks a link in the header; on phones it sits in the ☰ menu, which
// opens first
async function clickNavLink(page: Page, name: string) {
  // the header is in the page's HTML, so once it shows, the ☰ button's
  // visibility (CSS, by screen width) is settled
  await expect(page.getByRole("navigation")).toBeVisible();
  const open = page.getByRole("button", { name: "Open menu" });
  if (await open.isVisible()) await open.click();
  await page.getByRole("navigation").getByRole("link", { name, exact: true }).click();
}

// distance from the top of the screen to a section's top edge, in px
const sectionTop = (page: Page, id: string) =>
  page.evaluate(
    (id) => document.getElementById(id)!.getBoundingClientRect().top,
    id,
  );

test("user can navigate to the menu page", async ({ page }) => {
  await page.goto("/");

  // the Menu link in the nav (exact, so it doesn't match "our menu")
  await clickNavLink(page, "Menu");

  await expect(page).toHaveURL(/\/menu/);
  await expect(page.getByRole("heading", { name: "OUR MENU" })).toBeVisible();
});

test("home page still works after going to the menu and back", async ({
  page,
}) => {
  await page.goto("/");
  await clickNavLink(page, "Menu");
  await expect(page).toHaveURL(/\/menu/);

  // browser Back = client-side navigation, the home page mounts again
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#hero h1")).toBeVisible();

  // scrolling should scrub the hero video forward (GSAP ScrollTrigger rebuilt)
  const videoTime = () =>
    page.evaluate(
      () => document.querySelector<HTMLVideoElement>("#hero video")!.currentTime,
    );
  // GSAP builds the scroll animation only after the video's metadata loads
  // (slow on CI); the pin wraps the video in a .pin-spacer once it's built
  await expect(page.locator("#hero .pin-spacer")).toBeAttached({
    timeout: 15000,
  });
  const before = await videoTime();
  // scroll the page (phones have no mouse wheel)
  await page.evaluate(() => window.scrollBy(0, 400));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect
    .poll(videoTime, { timeout: 10000 })
    .toBeGreaterThan(before + 0.1);

  // nav links still scroll to the right section
  await clickNavLink(page, "About Us");
  await expect
    .poll(async () => Math.abs(await sectionTop(page, "about")), {
      timeout: 10000,
    })
    .toBeLessThan(100);
});

for (const [linkName, sectionId] of [
  ["About Us", "about"],
  ["Reserve Table", "reserve"],
  ["Contact", "contact"],
]) {
  test(`"${linkName}" on the menu page lands on the #${sectionId} section`, async ({
    page,
  }) => {
    await page.goto("/menu");
    await clickNavLink(page, linkName);

    await expect(page).toHaveURL(/\/$/);

    // the section's top sits just under the header (about 70px from the top)
    await expect
      .poll(() => sectionTop(page, sectionId), { timeout: 10000 })
      .toBeLessThan(120);
    expect(await sectionTop(page, sectionId)).toBeGreaterThanOrEqual(0);

    // the page is not left hidden by the pre-scroll trick
    await expect(page.locator("html")).not.toHaveClass(/preScroll/);
  });
}

for (const startPage of ["/", "/menu"]) {
  test(`Cmd/Ctrl-click on a section link on ${startPage} opens a new tab and leaves this page alone`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "phones have no Cmd/Ctrl key");
    await page.goto(startPage);

    const newTab = page.context().waitForEvent("page");
    await page
      .getByRole("link", { name: "About Us", exact: true })
      .click({ modifiers: ["ControlOrMeta"] });
    await newTab;

    // this page did not navigate and is not left hidden
    await expect(page).toHaveURL(new RegExp(`${startPage}$`));
    await expect(page.locator("html")).not.toHaveClass(/preScroll/);
  });
}

test("the page is never left blank if the hero video fails to load", async ({
  page,
}) => {
  // the hero's scroll pin waits for the video; make the video never load
  await page.route("**/videos/Hero/**", (route) => route.abort());

  await page.goto("/menu");
  await clickNavLink(page, "About Us");

  // without the video the hero never tidies the URL, so #about may stay
  await expect(page).toHaveURL(/\/(#about)?$/);
  await expect(page.locator("html")).not.toHaveClass(/preScroll/, {
    timeout: 5000,
  });
});

test("going to a home section from the menu shows no visible scroll jump", async ({
  page,
}) => {
  // record where #about is in every frame the page is shown. An init script
  // starts on every new page, so the recorder runs however the page loads
  // (client-side navigation keeps it running on the home page)
  await page.addInitScript(() => {
    const tops: number[] = [];
    (window as unknown as { __tops: number[] }).__tops = tops;
    const tick = () => {
      const about = document.getElementById("about");
      const hidden = document.documentElement.classList.contains("preScroll");
      if (about && !hidden) {
        tops.push(Math.round(about.getBoundingClientRect().top));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto("/menu");

  await clickNavLink(page, "About Us");
  await expect(page.locator("html")).not.toHaveClass(/preScroll/, {
    timeout: 10000,
  });
  await page.waitForTimeout(1000); // a smooth scroll would play out in here

  const tops = await page.evaluate(
    () => (window as unknown as { __tops: number[] }).__tops,
  );
  const finalTop = tops.at(-1)!;
  expect(tops.length).toBeGreaterThan(0);
  // every frame the visitor saw was already at the final position
  expect(tops.filter((top) => Math.abs(top - finalTop) > 5)).toEqual([]);
});

test("menu category selector scrolls to a section", async ({ page }) => {
  await page.goto("/menu");

  const before = await page.evaluate(() => window.scrollY);

  await page.getByRole("button", { name: "Pasta" }).click();

  // wait for the page to have scrolled down from where it started
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10000 })
    .toBeGreaterThan(before);
});
