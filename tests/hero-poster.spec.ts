import { test, expect } from "@playwright/test";

// While the hero video is still downloading (slow phones), the hero shows
// the video's first frame instead of a black box.
test("hero shows the first video frame before the video arrives", async ({
  page,
}) => {
  // the video never arrives
  await page.route("**/videos/Hero/**", (route) => route.abort());
  await page.goto("/");

  const video = page.locator("#hero video");
  await expect(video).toHaveAttribute("poster", "/images/Hero/poster.jpg");

  // the poster file is a real picture, not a black frame (checked on the
  // file itself: on screen the white title is bright either way)
  const brightest = await page.evaluate(async () => {
    const img = new Image();
    img.src = (document.querySelector("#hero video") as HTMLVideoElement).poster;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, img.width, img.height);
    let max = 0;
    for (let i = 0; i < data.length; i += 4) max = Math.max(max, data[i], data[i + 1], data[i + 2]);
    return max;
  });
  expect(brightest).toBeGreaterThan(150);
});
