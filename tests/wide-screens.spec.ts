import { expect, test } from "@playwright/test";
import {
  defaultLayout, GAP, gridFor, moveWidget, resolveLayout, widgetIds, widgets, type Grid, type Layout,
} from "../components/workspace/desk/widget-grid";
import { LANGUAGE_COOKIE, languages } from "../lib/language";
import { openDesk, overflowsSideways, widget } from "./helpers";

const sizes = [[1024, 600], [1136, 640], [1440, 780], [1907, 902], [2560, 1300]] as const;
const area = (width: number, height: number) => ({ width, height, bottom: 88 });

function expectTidy(layout: Layout, { cols, rows }: Grid) {
  const taken = new Set<string>();
  for (const id of widgetIds) {
    const [width, height] = widgets[id].size;
    const cell = layout[id];
    if (!cell) continue;
    for (let col = cell.col; col < cell.col + width; col++) {
      for (let row = cell.row; row < cell.row + height; row++) {
        expect(col >= 1 && col <= cols && row >= 1 && row <= rows, `${id} is on the desk`).toBe(true);
        expect(taken.has(`${col},${row}`), `${id} covers another widget`).toBe(false);
        taken.add(`${col},${row}`);
      }
    }
  }
}

for (const [width, height] of sizes) for (const { value: language, label } of languages) {
  test(`widgets fill ${width}x${height} in ${label} and stay clear of the dock`, async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: language, url: baseURL! }]);
    await page.setViewportSize({ width, height });
    // Measured at rest: the ID card swings in past the edge of its widget.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDesk(page);
    // The formula in globals.css and the one in widget-grid.ts have to agree.
    const { cell } = gridFor(area(width, height));
    const profile = (await widget(page, "profile").boundingBox())!;
    expect(Math.abs(profile.width - (cell * 2 + GAP))).toBeLessThan(1);

    const dock = (await page.locator(".dock-base").boundingBox())!;
    for (const id of widgetIds) {
      // Six columns have no room for this one.
      if (width < 1136 && id === "songs") {
        await expect(widget(page, id)).toBeHidden();
        continue;
      }
      const box = (await widget(page, id).boundingBox())!;
      expect(box.y + box.height, `${id} ends above the dock`).toBeLessThanOrEqual(dock.y);
    }

    const rows = widget(page, "pinned").getByRole("listitem").filter({ visible: true });
    await expect(rows).toHaveCount(cell >= 168 ? 4 : 3);
    expect(await overflowsSideways(page)).toBe(false);
    // Nothing is cut off inside a widget.
    const cramped = await page.locator("[data-widget] .tile").evaluateAll((tiles) =>
      tiles.filter((tile) => tile.scrollHeight > tile.clientHeight + 1 || tile.scrollWidth > tile.clientWidth + 1)
        .map((tile) => tile.closest<HTMLElement>("[data-widget]")!.dataset.widget));
    expect(cramped).toEqual([]);
    const note = widget(page, "notes").locator(".note-lines");
    expect(await note.evaluate((lines) => {
      const paper = lines.closest("section")!.getBoundingClientRect();
      const space = paper.bottom - lines.getBoundingClientRect().bottom;
      // It ends right above the edge of the paper.
      return lines.scrollHeight <= lines.clientHeight && space >= 15 && space < 26;
    }), "the note fills its paper").toBe(true);
    const signature = (await note.getByText("- Rizky").boundingBox())!;
    const paper = (await note.boundingBox())!;
    expect(Math.abs(signature.x + signature.width - paper.x - paper.width)).toBeLessThan(2);
  });
}

test("an arrangement saved when cells were smaller still fits, and is kept", async ({ page }) => {
  // Saved at 1907x902 with 148px cells: ten columns and four rows.
  const saved: Layout = {
    profile: { col: 1, row: 1 }, clock: { col: 9, row: 4 }, now: { col: 1, row: 3 },
    notes: { col: 9, row: 1 }, github: { col: 4, row: 1 }, pinned: { col: 4, row: 4 },
  };
  await page.addInitScript((layout) => localStorage.setItem("rizky-os-widgets", JSON.stringify(layout)), saved);
  await page.setViewportSize({ width: 1907, height: 902 });
  await openDesk(page);
  const grid = gridFor(area(1907, 902));
  const shown = resolveLayout(saved, grid);
  expectTidy(shown, grid);
  for (const id of widgetIds) {
    const cell = shown[id];
    if (!cell) {
      await expect(widget(page, id)).toBeHidden();
      continue;
    }
    const box = (await widget(page, id).boundingBox())!;
    expect(Math.round((box.x - 24) / (grid.cell + GAP)) + 1, id).toBe(cell.col);
    expect(Math.round((box.y - 56) / (grid.cell + GAP)) + 1, id).toBe(cell.row);
  }
  // Only the view adapts. What the visitor saved is untouched.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("rizky-os-widgets")!))).toEqual(saved);
});

test("a full arrangement from before the songs widget stays as it was", async ({ page }) => {
  // The three free cells are not next to each other.
  const saved: Layout = {
    profile: { col: 1, row: 1 }, notes: { col: 3, row: 1 }, clock: { col: 6, row: 1 },
    now: { col: 5, row: 2 }, github: { col: 1, row: 3 }, pinned: { col: 5, row: 3 },
  };
  const grid = gridFor(area(1440, 780));
  expect(resolveLayout(saved, grid)).toEqual(saved);
  await page.addInitScript((layout) => {
    if (!localStorage.getItem("rizky-os-widgets")) localStorage.setItem("rizky-os-widgets", JSON.stringify(layout));
  }, saved);
  await openDesk(page);
  await expect(widget(page, "songs")).toBeHidden();
  await expect(widget(page, "pinned")).toBeVisible();
  // Tidying makes room for it.
  await page.mouse.click(1250, 650, { button: "right" });
  await page.getByRole("menuitem", { name: "Tidy widgets" }).click();
  await expect(widget(page, "songs")).toBeVisible();
  await expect(widget(page, "songs").getByRole("heading")).toHaveText("On repeat");
});

test("every widget can still be moved to every cell it could reach before", () => {
  const grid = gridFor(area(1440, 780));
  const first = defaultLayout(grid);
  const before = { ...first, songs: undefined };
  for (const id of widgetIds) {
    if (id === "songs") continue;
    for (let col = 1; col <= grid.cols; col++) for (let row = 1; row <= grid.rows; row++) {
      const old = moveWidget(before, id, { col, row }, grid);
      const now = moveWidget(first, id, { col, row }, grid);
      if (now) expectTidy(now, grid);
      expect(!!now, `${id} to ${col},${row}`).toBe(!!old);
    }
  }
});
