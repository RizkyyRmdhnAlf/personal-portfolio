import { expect, test } from "@playwright/test";
import {
  GAP, gridFor, resolveLayout, widgetIds, widgets, type Grid, type Layout,
} from "../components/workspace/desk/widget-grid";
import { LANGUAGE_COOKIE, languages } from "../lib/language";
import { openDesk, overflowsSideways, widget } from "./helpers";

const sizes = [[1024, 600], [1440, 780], [1907, 902], [2560, 1300]] as const;
const area = (width: number, height: number) => ({ width, height, bottom: 88 });

function expectTidy(layout: Layout, { cols, rows }: Grid) {
  const taken = new Set<string>();
  for (const id of widgetIds) {
    const [width, height] = widgets[id].size;
    for (let col = layout[id].col; col < layout[id].col + width; col++) {
      for (let row = layout[id].row; row < layout[id].row + height; row++) {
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
    await openDesk(page);
    // The formula in globals.css and the one in widget-grid.ts have to agree.
    const { cell } = gridFor(area(width, height));
    const profile = (await widget(page, "profile").boundingBox())!;
    expect(Math.abs(profile.width - (cell * 2 + GAP))).toBeLessThan(1);

    const dock = (await page.locator(".dock-base").boundingBox())!;
    for (const id of widgetIds) {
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
    expect(await note.evaluate((lines) => lines.scrollHeight <= lines.clientHeight), "the note fits its paper").toBe(true);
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
    const box = (await widget(page, id).boundingBox())!;
    expect(Math.round((box.x - 24) / (grid.cell + GAP)) + 1, id).toBe(shown[id].col);
    expect(Math.round((box.y - 56) / (grid.cell + GAP)) + 1, id).toBe(shown[id].row);
  }
  // Only the view adapts. What the visitor saved is untouched.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("rizky-os-widgets")!))).toEqual(saved);
});
