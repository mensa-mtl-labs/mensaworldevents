const { chromium } = require("playwright"),
  http = require("http"),
  fs = require("fs"),
  assert = require("node:assert");
fs.mkdirSync(".qa", { recursive: true });
const server = http
  .createServer((req, res) => {
    let p = new URL(req.url, "http://localhost").pathname.replace(
      /^\/events\//,
      "",
    );
    if (!p || p.endsWith("/")) p += "index.html";
    if (
      !/^[a-zA-Z0-9._/-]+$/.test(p) ||
      p.includes("..") ||
      !fs.statSync("dist/client/" + p, { throwIfNoEntry: false })?.isFile()
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader(
      "Content-Type",
      {
        css: "text/css",
        js: "text/javascript",
        html: "text/html",
        png: "image/png",
        jpg: "image/jpeg",
        svg: "image/svg+xml",
        woff2: "font/woff2",
      }[p.split(".").pop()] || "text/plain",
    );
    fs.createReadStream("dist/client/" + p).pipe(res);
  })
  .listen(0, "127.0.0.1", async () => {
    const b = await chromium.launch({ channel: "msedge" });
    const url = "http://127.0.0.1:" + server.address().port + "/events/";
    const p = await b.newPage({
      locale: "fr-FR",
      colorScheme: "dark",
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 0.68,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 200));
    });
    const snap = async (n) => {
      await p.waitForTimeout(300);
      await p.screenshot({ path: ".qa/" + n + ".jpg", quality: 90 });
      console.log(
        n,
        await p.evaluate(() => document.body.scrollWidth),
        p.url(),
      );
    };
    const click = async (s) => p.locator(s).first().click();
    try {
      await p.goto(url);
      await p.waitForURL(/\/login\//);
      await snap("login");
      assert.equal(await p.locator("html").getAttribute("lang"), "en");
      await click("form .primary");
      await snap("home");
      const box = p.locator(".query input");
      await box.pressSequentially("Malaysia", { delay: 55 });
      await p.waitForSelector(".suggestions [role=option]");
      assert.equal(await box.inputValue(), "Malaysia");
      assert.equal(await p.locator(".suggestions [role=group]").count(), 3);
      assert.match(
        await p.locator(".suggestions [role=option]").first().innerText(),
        /AMG/,
      );
      await snap("suggestions");
      await box.press("Escape");
      assert.equal(await box.getAttribute("aria-expanded"), "false");
      await box.fill("Malysia AMG");
      await p.waitForURL((u) => u.searchParams.get("q") === "Malysia AMG");
      await box.press("ArrowDown");
      await box.press("Enter");
      await p.waitForURL(/amg-malaysia\/$/);
      await click(".backLink");
      await p.waitForURL((u) => u.searchParams.get("q") === "Malysia AMG");
      await box.fill("Mensa Germany");
      await click('.suggestions [aria-label="Organizations"] [role=option]');
      await p.waitForURL(/mensa-germany\/$/);
      await p.goto(url + "events/?from=2027-10-01");
      await box.fill("Malaysia");
      await click('.suggestions [aria-label="Locations"] [role=option]');
      await p.waitForURL(
        (u) =>
          u.searchParams.get("country") === "MY" && !u.searchParams.has("q"),
      );
      assert.equal(new URL(p.url()).searchParams.get("from"), "2027-10-01");
      await box.fill("Putrajaya");
      await click('.suggestions [aria-label="Locations"] [role=option]');
      await p.waitForURL((u) => u.searchParams.get("city") === "putrajaya-my");
      assert.equal(new URL(p.url()).searchParams.get("radius"), "50");
      assert.equal(await p.locator("main .eventCard").count(), 2);
      assert.equal(
        await p.locator('a.eventCard[href*="amg-malaysia"]').count(),
        1,
      );
      await p.goto(url + "online/");
      await box.fill("AMG Malaysia");
      await p.waitForSelector(".empty");
      assert.equal(await p.locator(".suggestions [role=option]").count(), 0);
      await p.goto(url);
      await p.waitForSelector(".shelf");

      assert.equal(await p.locator(".prefs select").inputValue(), "en");
      const shelves = p.locator(".shelf");
      const first = shelves.first();
      const arrows = first.locator(".shelfArrow");
      assert(await arrows.first().isDisabled());
      const pageAt = async (index) =>
        p.waitForFunction((i) => {
          const row = document.querySelector(".shelfTrack");
          return (
            Math.abs(
              row.children[i].getBoundingClientRect().left -
                row.getBoundingClientRect().left,
            ) < 1
          );
        }, index);
      assert.deepEqual(
        (await first.locator(".cardInfo b").allInnerTexts())
          .slice(0, 3)
          .map((s) => s.split(" ")[0]),
        ["AMG", "IBD", "Silvensa"],
      );
      await arrows.last().click();
      await pageAt(3);
      await snap("national");
      await first.locator(".shelfArrow:last-child:disabled").waitFor();
      assert(
        await first
          .locator(".shelfTrack")
          .evaluate(
            (row) =>
              row.lastElementChild.getBoundingClientRect().right <=
              row.getBoundingClientRect().right + 1,
          ),
      );
      await arrows.first().click();
      await first
        .locator(
          ".shelfArrow:first-of-type:disabled, .shelfArrow:disabled:not(:last-child)",
        )
        .waitFor();
      await shelves.nth(1).locator(".shelfArrow").last().click();
      await p.waitForFunction(() => {
        const row = document.querySelectorAll(".shelfTrack")[1];
        return row.scrollLeft >= row.clientWidth;
      });
      assert(await arrows.first().isDisabled());
      await p.locator(".prefs select").selectOption("fr");
      await click('.eventCard[href$="/events/2027/emag-villach/"]');
      await snap("detail");
      const maps = new URL(
        await p.locator(".placeBlock a").getAttribute("href"),
      );
      assert.equal(
        maps.origin + maps.pathname,
        "https://www.google.com/maps/search/",
      );
      assert.equal(maps.searchParams.get("api"), "1");
      assert.match(maps.searchParams.get("query"), /Congress Center Villach/);
      assert.equal(await p.locator("dialog, .eventPage select").count(), 0);
      await p.locator(".prefs select").selectOption("en");
      assert.equal(
        await p.locator(".eventPage h1").innerText(),
        "EMAG · European Mensa Annual Gathering",
      );
      assert.match(await p.locator(".description").innerText(), /Villach/);
      assert.equal(await p.locator("html").getAttribute("lang"), "en");
      await p.locator(".prefs select").selectOption("fr");
      await click(".backLink");
      await click("nav button:nth-child(2)");
      await snap("map");
      const selectedCards = p.locator(".pinEvents .eventCard");
      assert.equal(await p.locator(".atlas .eventCard, .maplist").count(), 0);
      const europe = p.locator('.pin[aria-label*="Prague"]');
      await europe.click();
      assert.equal(
        await selectedCards.count(),
        Number(await europe.innerText()),
      );
      await europe.click();
      assert.equal(await selectedCards.count(), 0);
      const japan = p.locator('.pin[aria-label*="Kyoto"]');
      await japan.click();
      assert.equal(
        await selectedCards.count(),
        Number(await japan.innerText()),
      );
      const selectedCities = (await japan.getAttribute("aria-label"))
        .replace(/ \d+$/, "")
        .split(", ");
      const cardsAtPin = await selectedCards.allInnerTexts();
      assert(cardsAtPin.some((text) => text.includes("Kyoto")));
      for (const card of cardsAtPin)
        assert(selectedCities.some((city) => card.includes(city)));
      await snap("map-selection");
      await p.waitForURL(/marker=/);
      await p.reload();
      await p.waitForSelector(".pin.chosen");
      await selectedCards.first().click();
      await click(".backLink");
      await p.waitForSelector(".pin.chosen");
      await click(".pinEvents .dismiss");
      assert.equal(await selectedCards.count(), 0);
      await click("nav button:nth-child(3)");
      await p.locator(".prefs select").selectOption("fr");
      await snap("cal");
      const { anchor } = await import("../src/data/demo/demoCatalog.ts");
      const { day, events } = await import("../src/catalog/catalog.ts");
      const iso = (offset) =>
        new Date(anchor + offset * day).toISOString().slice(0, 10);
      const cursor = p.locator('input[aria-label="Date"]');
      const week = p.getByRole("button", { name: "Semaine", exact: true });
      await week.click();
      await cursor.fill(iso(4));
      const cells = p.locator(".month > div > button:first-child");
      const startDay = (new Date(iso(4)).getUTCDay() + 6) % 7;
      const index = Math.min(5, startDay);
      const a = iso(4 + index - startDay),
        b = iso(5 + index - startDay);
      await cells.nth(index + 1).click();
      await cells.nth(index).click();
      await p.waitForURL(
        (u) =>
          u.searchParams.get("from") === a && u.searchParams.get("to") === b,
      );
      await snap("calendar-range");
      const positions = await p
        .locator(".week > div > .hour:nth-child(3)")
        .evaluateAll((cells) =>
          cells.map((c) => c.getBoundingClientRect().top),
        );
      assert.equal(positions.length, 7);
      assert.equal(new Set(positions).size, 1);
      assert.equal(await week.getAttribute("aria-pressed"), "true");
      assert.equal(await cursor.inputValue(), a);
      assert.equal(await p.locator(".month [aria-pressed=true]").count(), 2);
      assert.equal(
        await p
          .locator(
            ".month [data-date]:has(.dayHeading[aria-pressed=false]) .calitem",
          )
          .count(),
        0,
      );
      await click(".clearRange");
      await p.waitForURL(
        (u) => !u.searchParams.has("from") && !u.searchParams.has("to"),
      );
      assert.equal(await week.getAttribute("aria-pressed"), "true");
      await cursor.fill(iso(400));
      await cells.first().click();
      await cells.first().click();
      await p.waitForURL(
        (u) =>
          u.searchParams.has("from") &&
          u.searchParams.get("from") === u.searchParams.get("to"),
      );
      assert.equal(await cells.count(), 7);
      assert.equal(
        await p.locator(".dayHeading[aria-pressed=true]").count(),
        1,
      );
      assert.equal(await p.locator(".month .calitem").count(), 0);
      await click(".clearRange");
      await cursor.fill(iso(4));
      await cells.nth(index).click();
      await cells.nth(index + 1).click();
      await p.waitForURL(
        (u) =>
          u.searchParams.get("from") === a && u.searchParams.get("to") === b,
      );
      await p.reload();
      await p.waitForSelector(".dayHeading[aria-pressed=true]");
      assert.equal(new URL(p.url()).searchParams.get("mode"), "week");
      assert.equal(await cursor.inputValue(), a);
      await p.goto(url + "calendar/");
      await click("nav button:nth-child(4)");
      await snap("online");
      await click("header .brand");
      await p.setViewportSize({ width: 390, height: 844 });
      await snap("phone");
      await p.locator(".prefs select").selectOption("ar");
      await snap("rtl");
      await box.fill("ماليزيا");
      await p.waitForSelector(".suggestions");
      await snap("search-rtl");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await box.fill("");
      await p.waitForSelector(".shelf");
      await arrows.last().click();
      await p.waitForFunction(
        () => document.querySelector(".shelfTrack").scrollLeft < -300,
      );
      await click('[aria-label="Theme"]');
      await snap("light");
      await p.locator(".prefs select").selectOption("fr");
      await click(".searchbar button:nth-child(3)");
      await snap("filter");
      await p.locator(".filterPanel .fields select").first().selectOption("CZ");
      await click(".filterPanel .primary");
      await snap("results");
      await click(".switch button:last-child");
      await p.waitForSelector(".rows .eventCard");
      await snap("list");
      await click(".eventCard");
      await snap("phone-detail");
      await click(".eventPage .shareToggle");
      await p.waitForSelector(".sharePanel input");
      assert.equal(await p.locator("dialog").count(), 0);
      await click(".backLink");
      await click("header .tools>button:last-child");
      await p.goto(url + "events/2026/silvensa/");
      await p.waitForURL(/login\/\?redirect=/);
      await click(".loginBox .primary");
      await p.waitForSelector(".eventPage h1");
      assert.equal(await p.locator(".eventPage h1").innerText(), "Silvensa");
      await p.reload();
      await p.waitForSelector(".eventPage");
      await click(".backLink");
      await p.goto(url + "events/2027/10/amg-malaysia/");
      await p.waitForSelector(".related .eventCard");
      assert.equal(await p.locator(".related .eventCard").count(), 3);
      assert.equal(await p.locator(".eventPricing dd").count(), 4);
      assert.equal(await p.locator(".agenda li").count(), 4);
      assert.equal(
        await p.locator(".registerEvent").getAttribute("href"),
        "https://register.myamg2027.com/tickets/",
      );
      await p.locator(".prefs select").selectOption("en");
      await snap("amg-mobile");
      await click(".ticketJump");
      await p.waitForURL(/#ticket-prices$/);
      await p.waitForFunction(
        () =>
          document.querySelector(".eventPricing").getBoundingClientRect().top <
          80,
      );
      await click(".addCalendar summary");
      const download = p.waitForEvent("download");
      await click(".addCalendar a[download]");
      assert.equal((await download).suggestedFilename(), "mwe-102.ics");
      await click(".addCalendar summary");
      for (const width of [320, 768, 1024, 1440]) {
        await p.setViewportSize({ width, height: 900 });
        await p
          .locator(".prefs select")
          .selectOption(width === 320 ? "ar" : "en");
        await snap("amg-" + width);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      await p.locator(".eventPricing").scrollIntoViewIfNeeded();
      await snap("amg-program");
      await p.setViewportSize({ width: 390, height: 844 });
      await click('.related a[href*="amg-day-tours"]');
      await p.waitForSelector(".parentEvent");
      assert.equal(await p.locator(".placeBlock a").count(), 0);
      await click(".parentEvent");
      await p.waitForSelector(".related");
      await p.goto(url + "events/2027/10/ibd-korea/");
      await p.waitForSelector(".programDetails");
      assert.equal(await p.locator(".programDetails a").count(), 1);
      await p.goto(url);
      await click(".shelfActions button");
      await p.waitForURL(/collection=major-gatherings/);
      await p.reload();
      await p.waitForSelector(".eventCard");
      assert.deepEqual(
        (await p.locator(".eventCard .cardInfo b").allInnerTexts()).map(
          (s) => s.split(" ")[0],
        ),
        ["AMG", "IBD", "Silvensa", "EMAG", "AG", "GLAM"],
      );
      await click('a[href*="ag-us-atlanta"]');
      await p.waitForSelector(
        '.programDetails a[href="https://ag.us.mensa.org/"]',
      );
      await p.goto(
        url + "events/2027/06/mensa-canada-national-gathering-montreal/",
      );
      await click(".related .eventCard");
      await p.waitForURL(/06\/12\/mensa-canada-anniversary-gala/);
      await p.waitForSelector(".placeBlock a");
      await click(".parentEvent");
      await p.waitForSelector(".related");
      const { eventPath } = await import("../src/navigation/paths.ts");
      await p.goto(url + eventPath(events[4]).slice(1) + "/");
      await p.locator(".prefs select").selectOption("ar");
      await p.waitForSelector(".fallback");
      assert.equal(await p.locator("html").getAttribute("dir"), "rtl");
      assert.equal(await p.locator(".description").getAttribute("lang"), "fr");
      await p.locator(".prefs select").selectOption("fr");
      assert.equal(await p.locator(".fallback").count(), 0);
      await p.goto(url + "calendar/?archive=replay");
      await p.waitForSelector(".agenda .calitem");
      assert.equal(await p.locator(".agenda .calitem").count(), 5);
      await p.goto(url + "map/");
      await click(".pin");
      await p.waitForSelector(".pinEvents");
      await snap("map-mobile");
      await click(".pinEvents .dismiss");
      await click(".floating");
      await p.waitForURL(/\/online\//);
      await p.waitForSelector("main .eventCard");
      await p.goto(
        url + "events/?category=international-gatherings,national-gatherings",
      );
      await p.locator(".prefs select").selectOption("fr");
      await p.waitForSelector(".eventCard");
      assert(
        (await p.locator("main .toolbar").first().innerText()).includes(
          "nationaux",
        ),
      );
      await click(".searchbar button:nth-child(3)");
      assert.equal(
        await p.locator(".filterPanel .fields select").nth(5).inputValue(),
        "0,1",
      );
      await click(".filterPanel .dismiss");
      await p.goto(url + "online/");
      await p.getByText("Replays", { exact: true }).first().click();
      await click("nav button");
      await p.waitForSelector("main section");
      await p.goto(url + "organizations/");
      await p.goto(url + "organizations/far-and-bright/");
      await p.waitForSelector(".profilePage .eventCard");
      assert.equal(await p.locator(".profilePage .eventCard").count(), 3);
      await p.waitForSelector(
        '.profilePage a[href="https://farandbright.org/"]',
      );
      await snap("farandbright");
      await p.goto(url + "events/?city=munich-de&radius=25");
      await p.waitForSelector(".eventCard");
      assert.equal(await p.locator(".eventCard").count(), 3);
      await p.goto(url + "organizations/");
      await click(".org");
      await p.waitForSelector(".profilePage .eventCard");
      await click(".profilePage .eventCard");
      await p.waitForSelector(".eventPage");
      await p.goBack();
      await p.waitForSelector(".profilePage");
      await click(".backLink");
      await p.setViewportSize({ width: 768, height: 960 });
      await click("header .brand");
      await p.locator(".prefs select").selectOption("zh");
      await snap("chinese");
      await p.locator(".prefs select").selectOption("en");
      await snap("english");
      await p.goto(url + "calendar/");
      for (let i = 0; i < 5; i++) {
        await p.locator("main .toolbar button").nth(i).click();
        await p.waitForTimeout(100);
      }
      await p.goto(url + "");
      await p.locator(".query input").fill("Prague");
      await click(".searchbar .primary");
      await p.waitForSelector(".eventCard");
      await p.reload();
      await p.waitForSelector(".eventCard");
      assert.equal(await p.locator(".query input").inputValue(), "Prague");
      await p.goto(url + "map/");
      await p.locator(".prefs select").selectOption("fr");
      await click('[aria-label="Zoom +"]');
      await click('[aria-label="Zoom −"]');
      await click('[aria-label="Globe"]');
      await p.context().grantPermissions([]);
      await click('[aria-label="Ma position"]');
      await p.waitForSelector('p[role="status"]');
      await click("nav button");
      await p.goBack();
      await p.waitForSelector(".mapframe");
      await p.goto(url + "online/");
      await p.getByText("Replays", { exact: true }).first().click();
      await click(".eventCard");
      await p.waitForSelector('.eventPage a[href*="youtube.com/watch"]');
      await click(".backLink");
      await click("header .tools>button:last-child");
      await p.locator("input[name=pass]").fill("invalid");
      await click(".loginBox .primary");
      await p.waitForSelector("[role=alert]");
      await p.goto(url + "events/2027/01/01/?country=NO");
      await click(".loginBox .primary");
      await p.waitForSelector(".eventCard");
      assert.match(
        await p.locator(".eventCard").first().innerText(),
        /Silvensa/,
      );
      await click(".eventCard");
      await p.waitForURL(/events\/2026\/silvensa\/$/);
      await p
        .locator(".breadcrumbs")
        .getByRole("link", { name: "2026" })
        .click();
      await p.waitForURL(/events\/2026\/$/);
      await p.locator(".archivePicker select").nth(1).selectOption("12");
      await p.locator(".archivePicker select").nth(2).selectOption("31");
      await p.waitForURL(/events\/2026\/12\/31\/$/);
      await p.waitForSelector('a.eventCard[href$="/events/2026/silvensa/"]');
      await p.goto(url + "map/?country=DE&zoom=3&lng=11&lat=49&density=yes");
      await click('[aria-label="Zoom +"]');
      await p.waitForURL((u) => u.searchParams.get("zoom") === "5.1");
      await p.reload();
      await click('[aria-label="Zoom −"]');
      await p.waitForURL(
        (u) =>
          u.searchParams.get("zoom") === "3" &&
          u.searchParams.get("lat") === "49",
      );
      await p.goto(url + "countries/germany/?language=de");
      await p.waitForSelector(".eventCard");
      await click("nav button:nth-child(2)");
      await p.waitForURL(
        (u) =>
          u.pathname.endsWith("/map/") &&
          u.searchParams.get("country") === "DE" &&
          u.searchParams.get("language") === "de",
      );
      await p.goto(url + "categories/games/");
      await p.waitForSelector(".eventCard");
      await p.goto(url + "events/?country=DE,US&language=en,de");
      await p.waitForSelector(".eventCard");
      await click(".searchbar button:nth-child(3)");
      await p.locator('.filterPanel [data-filter="country"] summary').click();
      await p
        .locator('.filterPanel [data-filter="country"] input[value="JP"]')
        .check();
      await p.waitForURL((u) => u.searchParams.get("country") === "DE,US,JP");
      await p.goto(url + "events/?page=2&sort=latest");
      await p.waitForSelector('.pagination [aria-current="page"]');
      await snap("catalog");
      await p.goto(url + "events/2026/silvensa/");
      await snap("silvensa");
      assert.deepEqual(errors, []);
      console.log("OK");
    } catch (e) {
      console.error(e.message);
      await snap("failure");
      process.exitCode = 1;
    } finally {
      await b.close();
      server.close();
    }
  });
