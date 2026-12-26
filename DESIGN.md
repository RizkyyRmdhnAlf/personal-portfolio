
# RIZKY — Portfolio Design System

## 1. Design Identity

Project: Rizky Personal Portfolio
Owner: Rizky Ramadhan Alfarizi

Design direction:
Rizky OS: a personal operating system, set like an editorial page and cut from paper

The homepage is a desk. Real information lies on it, a dock launches apps, and apps open as windows. Three ideas make it this site and not another desktop clone:

1. **Paper-cut artwork.** App icons, the logo, the favicon, and the project covers are flat shapes in one fixed palette (section 3.3). Notes are paper lying on the desk, and the portrait is on an ID card that hangs from a lanyard. On phones and on Summary it is a paper photo.
2. **River lines.** The wallpaper is a field of contour lines, a nod to the Batang Hari in Jambi. By default the lines sway slowly and glints of light travel downstream. They stay still on small screens, with reduced motion, and on computers that draw them slowly. The cursor light redraws those lines in the color of the glints. The sky behind them follows the time of day in Jambi (section 3.5).
3. **One screen, one page.** The desktop is a single screen that never scrolls. The editorial version, with the large name and the full text, is the Summary page.

The architecture and milestones are in `WORKSPACE_PLAN.md`.

Design philosophy:
Minimalist appearance, rich interaction.

The website should feel:

- Personal
- Intentional
- Refined
- Modern
- Professional
- Handcrafted
- Timeless

The website should communicate the owner's journey as an Informatics student, developer, technology enthusiast, and organizational leader.

Prioritize authentic content over visual decoration.

## 2. Design References

Use the following websites as inspiration:

- https://rauno.me
- https://paco.me
- https://leerob.com
- https://brittanychiang.com
- https://alexpate.com

Design inspiration platforms:

- https://godly.website
- https://minimal.gallery
- https://www.siteinspire.com

Study their typography, spacing, composition, interactions, and content hierarchy.

Do not directly copy their layouts, branding, or assets.

Workspace inspiration (functional ideas only):

- https://ghufronainun.tech/

Reuse only the ideas: widgets on a desk, a dock, app windows, a terminal, a command palette. Do not copy its layout, branding, artwork, icons, wallpaper, text, or other assets. The desktop follows macOS conventions (menu bar, desktop icons, dock, windows) in this site's own colors, icons, and type. No Apple logo, app icons, wallpaper, or SF Pro, no blue or purple system colors, no glass, no reflections.

## 3. Color System

Colors are semantic CSS custom properties in `app/globals.css`. Components never hardcode theme colors.

### 3.1 Themes

| Token | Light | Dark |
|---|---|---|
| Background (the desk) | #EBE6D9 | #0E1411 |
| Panel (widgets, windows, and the menu bar and dock at 84%) | #F8F5EC | #161E19 |
| Surface (hover, selected, title bars) | #E3DDCD | #202A24 |
| Border | #D0C8B5 | #2D3A32 |
| Foreground | #1B211D | #EBE8DA |
| Muted foreground | #5C6358 | #A1AC9F |
| Line (wallpaper) | #D3CCB9 | #1B2520 |
| Danger (terminal errors) | #9B2F1D | #F2A48F |

Light is warm off-white paper. Dark is charcoal with a forest-green cast.

### 3.2 Accents

The visitor picks one in Settings. Forest is the default.

| Accent | Light | Dark |
|---|---|---|
| Forest | #2E5C3C | #9FCF9F |
| Ochre | #7A5410 | #E3B45F |
| Clay | #97401F | #EB9B79 |
| Lake | #235C62 | #8EC9CB |

Every accent and the muted text reach at least 4.5:1 on the background, panel, and surface in both themes. Check this again when a value changes. Use the accent sparingly: links, the primary action, focus, active marks, and the heatmap.

The heatmap mixes the accent into the panel color in four steps (one hue). Its thresholds are fixed, so a step always means the same amount.

### 3.3 Artwork palette

Ink #17201B, forest #2F5F42, pine #1F4330, moss #9BBF95, bone #EFE8D6, ochre #DBA548, clay #C2603F, lake #4D7F7C, stone #4A564E. Used only for icons, covers, and paper objects. Like printed objects, they are the same in both themes. Note paper is the exception: pale yellow on the light desk and bone on the dark one, so it always stands apart.

### 3.4 Logo

A letter R with a gold sun in its bowl. The shapes are fixed: don't redraw them or change their numbers.

- `components/workspace/logo.tsx` is the only drawing in the code. The menu bar and the pictures for shared links use it. `app/icon.svg` holds the same shapes in bone on a pine tile, for the browser tab.
- The R takes the color of the text around it, so in the menu bar it is dark in the morning and by day and light at night. The sun is always ochre, #DBA548.
- It is decorative. The link around it carries the name, "Rizky OS, go to the desktop".

### 3.5 Time of day

The background has three scenes, by the clock in Jambi (`profile.timeZone`), the same as the clock widget. The background changes, and so does the theme for visitors who keep it on "Time of day" (section 18).

| Scene | Hours | Sky, top | Sky, bottom | Lines | Glints | Sun or moon | Its place |
|---|---|---|---|---|---|---|---|
| Morning | 5:00 to 9:59 | #F4D3B0 | #EFE6D3 | #CFB594 | #B4532F | #E8A04C | 24px above the bottom of the screen |
| Day | 10:00 to 17:59 | #BFDDD8 | #E9EBDD | #A3BFB4 | #2E5C3C | #F0C35A | 40px below the Contact label |
| Night | 18:00 to 4:59 | #0B1226 | #111C1C | #26353A | #9FCF9F | #EFE8D6 | 40px below the Contact label |

- `data-scene` on `<html>` holds the scene, and `--scene-*` in `globals.css` its colors. `preferencesScript` sets it before the first paint. `scene-clock.tsx` checks again every minute and when the tab is opened again.
- From back to front: `.sky`, the river lines or grid, the sun or moon, then icons and widgets.
- The sun and the moon are flat circles of 72px without a glow, in the middle of the icon column on the right, where no widget can go, and 24px from the edge of the screen. Nothing on the desktop covers them. Below 632px of height there is no room under the icons, so they are hidden. Below 1440px of width a full dock could reach that column, so in the morning they stay above it.
- The visitor can keep one scene, or choose Off for the theme's own background with lines and glints in the theme and accent colors.
- Text right on the background gets the class `on-scene`: icon labels, the footer below an app page, and the 404 page. It follows the sky instead of the theme, and keeps the visitor's accent in the version that suits that sky. Icon labels are #1B211D on #F8F5EC by day and #EBE8DA on #0E1411 at night. Muted text is #434A40 on the light skies, because the light theme's own muted color falls just short of 4.5:1 there. A test checks every scene, theme, and accent.
- The sky is left out of print and forced colors.

## 4. Typography

### Font Families

- Display and headings: Manrope
- Body: Inter
- Metadata and labels: IBM Plex Mono

Use next/font where supported.

### Typography Scale

- Display: 64–96px
- Heading 1: 48–72px
- Heading 2: 36–48px
- Heading 3: 24–32px
- Heading 4: 18–24px
- Body large: 18–20px
- Body default: 16px
- Body small: 14px
- Metadata: 11–12px

Use fluid typography with clamp(). Content shared by pages and windows scales with its container (`cqi` units and container query variants), not with the viewport.

### Typography Rules

- Strong visual hierarchy.
- Slightly tight tracking for large headings.
- Comfortable body line height.
- Avoid excessive uppercase text.
- Use monospace for metadata and section numbers.
- Keep paragraphs readable.
- Limit long-form content width to approximately 65–75 characters.

Typography should be a primary visual element.

## 5. Layout System

### Container

- The desktop fills the screen: `100dvh`, no page scroll. Summary is up to 1728px (108rem) wide.
- App pages are a sheet up to 1344px (84rem) wide.
- Gutters: 28px from 768px up, 20px below.

### Grid

- Desktop, from 1024 × 568px: square cells of 128 to 200px, as large as fits, with 16px gaps and 24px from the top left. Seven columns from 1136px, six below that. Three rows. 120px on the right are kept for desktop icons, and 88px at the bottom for the dock.
- Smaller than that: the same widgets as a scrolling page, in two columns from 640px.
- Mobile: one column.

### Spacing Scale

4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128, 160px.

### Section Spacing

- Desktop: 96–128px
- Tablet: 64–96px
- Mobile: 48–64px

### Layout Principles

- Use intentional whitespace.
- Prefer asymmetric editorial compositions.
- Use subtle horizontal dividers.
- Avoid excessive containers.
- Avoid placing every section inside a card.
- Maintain consistent alignment.
- Use full-width compositions selectively.
- Keep visual rhythm between sections.

## 6. Border and Surface System

Border radius:

- Small: 4px
- Medium: 8px
- Large: 12px
- Full: reserved for circular elements

Avoid excessive pill-shaped components.

Use subtle 1px borders.

Avoid heavy drop shadows.

Prefer separation through spacing, typography, and background contrast.

Workspace surfaces:

- Panels: panel background, 1px border, 14px radius, no shadow.
- Desktop widgets: solid panels with a 22px radius and a faint shadow.
- Menu bar and dock: glass, the only two places with it. The panel color at 84%, `blur(20px) saturate(1.2)`, and a thin light edge. Both follow the sky instead of the theme, menus included: cream glass with dark text in the morning and by day, dark glass at night. Dark glass over a light sky would turn a muddy brown. With the time of day off, they follow the theme. The dock floats with a 24px radius and a soft shadow; on mobile it is a flush bar.
- Text on glass reaches 4.5:1 over black and over white, so also over everything between. Its muted color is stronger for that (`--glass-muted`), and accent-colored text doesn't belong there. A test checks this.
- The glass is a solid panel when the visitor asks for less transparency or more contrast, and in browsers without `backdrop-filter`. Chrome and Edge can tell about reduced transparency; where a browser can't, more contrast does the same.
- Windows: the same solid surface. The front window has a stronger border and a much deeper shadow; the others recede.
- Paper: no border. Notes have a cut corner, on the desktop with the other three rounded like the widgets, and the photo on phones and on Summary is slightly rotated.
- App icons: a square tile with a 23% corner radius and a hairline edge.

## 7. Navigation and Shell

Apps: Home, Projects, About, Experience, Terminal, CV, Contact, Settings, GitHub. They are defined once in `data/apps.ts`. GitHub opens from its widget and is in the dock only while it is in use.

Every app is a real page with its own URL. Windows are an enhancement: on the desk of a large screen (1024 × 568px or more), a plain click on an app link opens a window instead. Modified clicks, small screens, and search engines get the page.

### 7.1 Menu Bar

- Fixed and solid. 32px on the desktop, 48px on small screens.
- Left: the logo at 22px, the active app's name in bold (nothing on the empty desk), then File, Edit, View, Window, and Help. The menus follow the active app. Items that would do nothing in the current context are left out, never shown as dead entries.
- Right: Summary, search, language, theme, and the visitor's own date and time.
- Small screens show the logo, the page's name (none on Home), Summary, language, and theme, and tablets search as well. Phones search from More in the tab bar. On phones, every page but Home has a back arrow in place of the logo: to Projects from a case study, otherwise to Home.
- The language button shows both languages, ID / EN, with the current one brighter.
- The first Tab stop is "Skip to content".
- Keyboard: arrows move between menus and items, a letter jumps to an item, Escape closes.
- Menus are defined in `use-menus.ts`.

### 7.2 Dock

- A `<nav aria-label="Dock">` of links with paper-cut icons.
- Labels show as tooltips on hover and focus. Where there is no hover, they stay visible.
- A short mark under an icon means open; a longer accent mark means in front, or the current page.
- On fine pointers, icons near the pointer grow up to 1.42× and push the others aside, and the dock's surface stretches with them.
- An icon bounces once when its app opens a new window. Focusing, restoring, and reloading don't bounce.
- Clicking an app opens, focuses, or restores its window, from every page of the site. It never scrolls or changes page on a large screen. Home minimizes everything.
- Minimized windows sit to the right of the apps, after a divider, as small windows with the app's icon.
- Mobile: Home, Projects, About, Contact, and More, which opens the palette. The other five apps are a home-screen row on the desk.
- A phone held sideways gets a lower dock on the bottom edge, so the page keeps the screen.
- Leave space below the page, so the dock never covers the end of the content.

### 7.3 Windows

- Solid panel, 12px radius, 1px border, 40px title bar in the panel color.
- Controls at the top left: close (clay), minimize (ochre), maximize (green). 14px dots in 24px targets. Symbols appear on hover and focus. In the back they are grey and the shadow is thinner.
- Drag by the title bar. It can never leave the screen, also after the browser is resized.
- Resize from all four sides and corners, down to a smallest size per app (`min` in `data/apps.ts`).
- Drag to the left or right edge for half the screen, to the top for all of it. A preview shows the area before release. Dragging a snapped window gives it its own size back.
- Double-click the title bar, or press Enter on it, to maximize or restore. Arrow keys move the window, Shift with arrow keys resizes it, Escape closes it. The Window menu has the same actions, including both halves.
- New windows step 28px down and to the right.
- Open windows survive a reload. Each app remembers its last position and size between visits.
- The address follows the front window (`/?open=projects/educonnect`). Refresh, Back, and shared links work.

**Mission Control** (F3, Window > Mission Control, or the palette) shrinks every open window onto a plain background, all at the same scale, each with its icon and name below. The number of rows is the one that keeps them largest. Click a window, or use the arrow keys and Enter, to bring it to the front. Escape, F3, or a click beside the windows goes back. Minimized windows stay in the dock.

### 7.4 Command Palette

- Ctrl+K or Cmd+K, the search button, or Edit > Find.
- Finds applications, projects, actions, settings, and pages. Arrow keys, Enter, and Escape.
- A native modal dialog holding a combobox and a listbox. On mobile it is a bottom sheet.

### 7.5 Terminal

- Looks up portfolio data only. It never runs system commands and never evaluates input.
- Up and Down recall commands, Tab completes, Ctrl+L clears.
- `ls`, `cd`, and `cat` browse a small made-up folder of the same data. `open` opens a project or an app.

### 7.6 Settings

- Theme (time of day, light, dark, system), accent color, background (flowing river, river, grid, plain), time of day (automatic, morning, day, night, off), dock size, cursor effects, the screensaver (only where the desktop is), reduced motion, a reset of windows and widgets, and a reset of the settings.
- Stored in the browser only. Applied before the first paint, so nothing flashes.

### 7.7 Other Apps

- About: the first screen holds the name (two lines at most), the introduction, a small photo, and four facts, and the next heading already shows below them, also on a phone and in a window on a small laptop. Then the story, what I'm learning now, one timeline of study and experience, interests with a small picture of each project, photos of activities, and technologies linked to the projects that used them. The status, the learning list, and the photos are left out while their data or files are missing. No skill percentages.
- Music: the owner's playlist with the YouTube video of each song, see 7.8.
- Projects: search, category, and technology filters. "Live" and "Open source" appear once a project has such a link. In a window with a preview, a click selects and a double-click or Enter opens; everywhere else items are plain links.
- GitHub: the heatmap and total, counts by type, recent repositories, and recent activity.
- CV: built from the site's data. It prints from the window through a hidden frame (`lib/print.ts`).
- Contact: the email address comes first and largest, with Copy email and Send email. It scales with its width and may break after the @, but is never cut off. Below it are LinkedIn, GitHub, and Instagram with their marks and a name instead of the address, then the status and location. Profiles on other sites open in a new tab. Instagram stays out of the CV and the footer.
- The contact form shows only when `profile.email` is set. It validates, then opens the visitor's email app, and says so next to the button; nothing is sent from the site.

### 7.8 Music

- The playlist on the left on a slightly lighter, rounded surface, the video with its title on the right, and one row of controls below. In windows narrower than 54rem and on phones: the video, the controls, the playlist, in one screen. Play is the only filled button.
- The window is dark in both themes, title bar included (`dark` in `data/apps.ts`, `.always-dark` in `globals.css`). The accent follows the settings.
- One player for the whole site (`lib/music.ts`), through the YouTube IFrame Player API with `youtube-nocookie.com`. Nothing loads from YouTube until play is pressed, and nothing plays by itself when a page opens. Thumbnails pass through the site's own image route, so they don't contact YouTube from the visitor's browser either.
- The widget, the search, and the `songs` command control the same player. Playing opens the window.
- Closing the window, or leaving its page, stops the song and removes the player. In the dock the song waits and goes on from the same second. The iframe never moves in the page, because it would load again.
- Nothing lies on top of the video: no buttons, no text, no cursor effects. It is at least 480 × 270 in a window and never less than 200 pixels high. Thumbnails to click are at least 120 × 70.
- A video that can't be played makes way for a short message, a link to YouTube, and the next song.
- On touch screens the volume is left to the device.
- No logo, name, or icon of a music service.

### 7.9 Screensaver

- After two minutes without mouse, touch, or keyboard, only on the desktop: the river on the whole screen with the logo, a large clock, and the date, in the colors of the time of day. With the time of day set to Off, it follows the hour.
- The menu bar, dock, widgets, icons, and windows fade over 600ms and stay open. `data-saving` on `<html>` is `on`, then `leaving`. The wallpaper's river and the weather rest below it.
- The clock moves a little every minute, so nothing burns into the screen.
- Any movement brings the desktop back. The click or key that does so never reaches the page, up to its release.
- It doesn't come while a song plays, while a text field has focus, or in a hidden tab. "Start screensaver" is in the desktop's right-click menu and in Ctrl+K, and works with the setting off too. While a song plays, it asks to pause the music first.
- With reduced motion it shows the still river, and the clock keeps its place.
- `components/workspace/screensaver.tsx`. It draws with `useRiver` from `flowing-river.tsx`, slightly stronger than the wallpaper.

## 8. Homepage: The Desktop

### 8.1 Contents

| Widget | Cells | Place (7 columns) | Source |
|---|---|---|---|
| Profile: portrait on an ID card, name (`h1`), study, role, status, About me, CV | 2 × 2 | 1,1 | `data/profile.ts`, `data/experience.ts` |
| Currently working on: the current work, then up to two repositories | 2 × 1 | 1,3 | `currentWork` in `data/profile.ts`, GitHub |
| Clock: time, date, Jambi (WIB), and the weather there | 2 × 1 | 3,1 | The visitor's device clock, Open-Meteo |
| Quick notes: a note from the owner, and the visitor's own | 2 × 2 | 3,2 | `welcomeNote` in `data/profile.ts`, and the visitor's text, saved in their browser |
| GitHub activity: total and heatmap of the last 17 weeks, and the total of the year when it is higher | 3 × 1 | 5,1 | GitHub API |
| On repeat: the current song of the Music app, with previous, play, and next. Not on six columns, which are full; there, Music is in the dock and the View menu | 3 × 1 | 5,2 | `data/songs.ts` |
| Pinned projects: three or four, as a list | 3 × 1 | 5,3 | `data/projects.ts` |

These are the first places. Widgets can be moved:

- Drag a widget by any part except the notes' writing area. A dashed outline shows where it will land: green when it fits, clay when it doesn't. A click without a drag still opens its link.
- Widgets snap to the cells and never overlap. The ones in the way move to the nearest free cells, or trade places. When there is no other way, the songs widget gives up its place, and a message says so. It comes back when there is room, or with "Tidy widgets". If nothing fits, the widget glides back.
- The arrangement is saved in the browser. A smaller screen adapts it and a larger one brings it back. Screens with room for more cells offer them.
- "Arrange widgets" gives every widget a handle for the arrow keys. It minimizes the windows, and ends with Done, Escape, or when a window opens.
- "Tidy widgets" returns everything to the first places.
- The ID card in the profile widget moves on its own: it can be pulled and thrown on its strap without moving the widget, and a click or Enter turns it over. While pulled it is above the other widgets and below windows, the menu bar, and the dock. With reduced motion it hangs still and turns over at once.
- Right-click the empty desktop for a menu: Tidy widgets, Arrange widgets, the four backgrounds, the time of day, Summary, and Settings. The time of day is also in Settings and the palette, and the rest in the View menu, so nothing depends on a right-click.

The note paper has two tabs. "From Rizky" comes first and points to Summary, a project, and the search. "Your notes" is the visitor's own and comes first once something is saved in it. Lines about the keyboard and about moving widgets show only where they are true. On Summary the paper is only for the visitor, without tabs. On the desktop the size of the letters and the distance between the lines follow the paper, so the note always fills it without scrolling. It has room for eight lines of about 29 characters and the signature.

Desktop icons on the right: Projects, CV, About Me, Contact. One click opens, like in the dock.

Their contents follow the cell: the clock, the heatmap, and the ID card scale with it, text grows more slowly, and pinned projects show a fourth row from 168px. The cell formula is in two places that have to match: `gridFor` in `widget-grid.ts` and `.desk-grid` in `globals.css`. A test compares them.

Widgets have solid backgrounds, and icon labels have their own, so the contour lines never run behind text.

**Summary** (`/ringkasan`) is one ordinary scrolling page on a plain background: large name, introduction, portrait, clock, notes, projects, full GitHub details, contact, and CV. It prints cleanly.

Every item shows real information or does something useful. Anything without verified data is left out.

### 8.2 Widget Anatomy

- A `<section>` labelled by a short `h2`, in sentence case.
- An optional link at the top right.
- The clock turns like the board of an airport: only the digits that change, once a minute, in about 450ms. The digits stay ordinary text with a faint fold. After loading, or when the tab comes back, it shows the right time at once.
- The weather is small and optional: temperature, condition, and an icon of our own, one for every weather code of Open-Meteo. Drops fall one after another, clouds drift 3px, and the rays of the sun turn once in 40 seconds, in CSS with transform and opacity only. It is hidden when it can't be loaded, and links to Open-Meteo, as its license asks.
- Loading: a skeleton. Failure: say plainly that the data is unavailable and point to GitHub.

### 8.3 GitHub Data

- Only the confirmed account (`RizkyyRmdhnAlf`).
- With a server-side `GITHUB_TOKEN`, the official contribution calendar for the last year. Without one, public events from the last 90 days, labelled "public events" and never "contributions".
- The desktop widget shows 17 weeks, and its number counts only those. The total of the year is below it when that is a different number. Weeks the source doesn't cover are dashed outlines, not zeros.
- Never fabricate, pad, or estimate counts. When there is nothing to show, because loading failed or there was no activity, the widget has a short message and a "View on GitHub" button in the middle, without a number or a chart.
- The current work stays when GitHub is down.
- The server log names only the endpoint and the status of a failed request.
- Fetch and cache on the server. The token never reaches the client.

### 8.4 Project Covers

A real cover image is used when the file exists. Until then, each project has a paper-cut illustration, and the case study labels it "Cover illustration". Illustrations must never look like a screenshot or like data.

### 8.5 Footer

Copyright, social links, and back to top, on app pages only.

## 9. Project Detail Pages

Each project should have a dedicated case study.

Suggested structure:

1. Project title
2. Project overview
3. Hero screenshot
4. Background and problem
5. Project objectives
6. Personal contribution
7. Technology stack
8. Development process
9. Challenges and solutions
10. Final results
11. Lessons learned
12. Repository and demo links
13. Next project navigation

Clearly distinguish individual contributions from team contributions.

Never fabricate results or project metrics.

## 10. Motion Design System

Motion should feel natural, precise, and purposeful.

### Motion Tokens

- Fast: 150ms
- Normal: 250ms
- Medium: 400ms
- Slow: 600ms
- Reveal: 700–900ms

Default easing:

cubic-bezier(0.22, 1, 0.36, 1)

Prefer transform and opacity.

Avoid animating expensive layout properties.

Workspace motion:

- Desk entrances: a stagger of about 60ms per item with a small rise, once.
- Dock magnification: spring tokens from `components/motion/settings.ts`, on fine pointers only.
- Windows open in 220ms, close in 160ms, and minimize into the dock in 320ms. Maximize and snap take 220ms. Transform and opacity only.
- Mission Control takes 280ms, widgets glide to their cells in 240ms, and a dock icon's bounce takes 620ms.
- Dragging and resizing write straight to the element once per frame, and reach the store on release.
- The Projects folder on the desktop opens in 280ms under the mouse or with keyboard focus, and the covers of three projects rise out of it. Its label and its click area never move.
- Theme: a short cross-fade of the whole page.
- Time of day: the sky, the lines, and the sun or moon change over 2 seconds, or at once with reduced motion. Never while a page is loading.
- When the system or the visitor's own setting asks for reduced motion, movement stops. Windows, pages, and the palette use a 120ms fade in place. Pointer-driven motion never runs on touch.
- No view transitions in Safari's engine, where they can crash the tab. Pages and themes change at once there.
- No loading screen and no scroll hijacking.

## 11. Cursor Spotlight

Implement a subtle desktop pointer-following spotlight.

Specifications:

- A soft radial light, plus the wallpaper lines redrawn in the color of the glints. Without a time of day, that is the accent color.
- Default radius: approximately 220–300px.
- Light theme: subtle green-tinted glow.
- Dark theme: soft green illumination.
- Light theme opacity: approximately 0.05–0.08.
- Dark theme opacity: approximately 0.10–0.18.
- Smoothly follow pointer movement.
- Fade out when the pointer leaves the viewport.
- Use pointer-events: none.
- Keep the effect behind readable content.
- Avoid changing text contrast.

Implementation:

- Use CSS custom properties for pointer coordinates.
- Use requestAnimationFrame or Motion values.
- Avoid React state updates on every pointer movement.
- Clean up event listeners.
- Disable on coarse-pointer and touch devices.
- Disable when reduced motion is requested.

The effect must remain subtle.

Do not create a large neon glow.

## 12. Custom Cursor

Use a decorative circular cursor follower.

Specifications:

- Default diameter: 24–32px.
- Thin circular outline.
- Smooth movement.
- Slight expansion over interactive elements.
- Fade out outside the viewport.

Preserve the native cursor.

Do not interfere with text selection, inputs, links, or accessibility.

Disable on touch devices and reduced-motion mode.

## 13. Magnetic Interaction

Apply magnetic movement selectively to:

- Primary CTA
- Social links
- Selected icon buttons

Specifications:

- Maximum movement: approximately 6–10px.
- Smooth spring-based return.
- Preserve clickable target area.
- Reset on pointer leave.
- Disable on touch devices.
- Respect reduced motion.

Do not apply magnetic movement to every button.

## 14. Text Reveal

Use text reveal for:

- Hero headline
- Major section headings
- Selected editorial labels

Specifications:

- Vertical movement: 16–32px.
- Duration: 600–800ms.
- Stagger: 60–100ms.
- Animate once when entering the viewport.
- Avoid excessive delays.

Keep text accessible and visible without JavaScript.

## 15. Project Hover

Project interactions:

- Image scale: maximum 1.03–1.05.
- Subtle arrow translation.
- Optional image overlay.
- Smooth image transition.

Avoid excessive 3D tilt.

Ensure project links work without hover.

## 16. Parallax

Apply subtle parallax only to selected images.

Specifications:

- Maximum movement: 16–32px.
- Avoid aggressive scroll-linked movement.
- Disable when reduced motion is requested.
- Avoid horizontal overflow.

Parallax must not interfere with reading.

## 17. Page Transitions

Use lightweight opacity and transform transitions.

Specifications:

- Duration: 200–350ms.
- Avoid artificial loading delays.
- Avoid blocking navigation.
- Preserve browser history behavior.
- Maintain keyboard focus appropriately.

Do not use long full-screen transition overlays.

## 18. Theme Transition

Support:

- Light theme
- Dark theme
- System preference
- Time of day: light in the morning and during the day, dark at night, by the scene of section 3.5. The default for visitors who never chose a theme. Choices made before it existed stay.

Use next-themes. It writes the choice to `data-theme`; for the time of day, `data-time-theme` says which of the two it is, set together with the scene.

Theme requirements:

- Prevent hydration mismatch.
- Prevent incorrect theme flashing where possible.
- Persist user preference.
- Maintain accessible contrast.
- Use short color transitions.
- Respect reduced motion.

## 19. Responsive Design

Support screen widths starting at 320px.

Breakpoints:

- Small: 640px
- Medium: 768px
- Large: 1024px
- Extra large: 1280px
- Wide: 1536px

Mobile requirements:

- Disable cursor spotlight.
- Disable custom cursor follower.
- Disable magnetic effects.
- Use stacked editorial layouts.
- Compose the desk like a phone home screen: the profile, a row of app icons, then the widgets.
- Apps fill the screen. Project filters are one row that scrolls sideways.
- From 768 to 1023px, an app is one nearly full window with a title bar and a close control.
- Touch targets are at least 44px. On a large touch screen, menu items, title bars, window controls, and resize edges grow. The one exception is the three rows of the pinned projects widget there, at 25px, because the widget is one cell tall; "All" opens the same list with large targets.
- Side margins are never smaller than the screen's safe area.
- Replace the floating dock with a labelled bottom tab bar.
- Open apps as full pages, never as draggable windows.
- Maintain readable typography.
- Use touch-friendly targets.
- Avoid horizontal scrolling.
- Preserve content hierarchy.

Mobile must feel intentionally designed.

## 20. Accessibility

Target WCAG 2.2 AA where applicable.

Requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible color contrast.
- Meaningful image alt text.
- Accessible navigation and menus.
- Reduced-motion support.
- Appropriate heading hierarchy.
- Decorative effects hidden from assistive technology.
- No hover-only functionality.
- Dock links have a text label, a tooltip on hover and focus, and `aria-current` on pages.
- Each widget is a labelled `<section>`; the page keeps a single `h1`.
- One `main` landmark per page, and one `header`: windows don't use the element.
- Data visualizations have a text summary and do not rely on color alone.
- Windows are non-modal dialogs: focus moves into a window when it opens and back to its dock icon when the last one closes; Escape closes it; it can be moved with the keyboard as well as by dragging.

## 21. Photography and Images

Use authentic assets:

- Personal portraits
- Project screenshots
- Hardware project photos
- Organizational documentation

Avoid:

- Generic AI-generated portraits
- Fake project screenshots
- Unrelated stock photography
- Excessive image filters

Use consistent image ratios where appropriate.

Optimize image sizes and formats.

Use Next.js Image when suitable.

## 22. Anti-AI Slop Checklist

Before approving a design, verify:

- No generic purple-blue gradient.
- No excessive neon glow.
- No glass besides the menu bar and the dock (section 6).
- No repetitive rounded cards.
- No unnecessary bento grid. Every widget earns its place with real data.
- No filler widgets (quotes, stocks) without a reason to exist. The weather is part of the clock, because it tells about Jambi, and the songs are the owner's own.
- No Apple assets: no logo, app icons, wallpaper, SF Pro, or system blue and purple.
- No fake achievements.
- No fake project metrics.
- No skill percentage bars.
- No generic marketing language.
- No unnecessary decorative icons.
- No excessive animation.
- No fake screenshots.
- No placeholder content in production.
- Strong typography.
- Intentional whitespace.
- Authentic personal identity.
- Consistent visual hierarchy.

## 23. Performance

Prioritize:

- Fast initial rendering.
- Optimized fonts.
- Optimized images.
- Minimal client-side JavaScript.
- Stable layout.
- Responsive interactions.
- Smooth animation.

Performance targets:

- LCP: 2.5 seconds or less.
- CLS: 0.1 or less.
- INP: 200 milliseconds or less.

These are optimization targets, not guaranteed results.

Measure performance using production builds.

## 24. Final Design Principle

The website should not impress through decoration alone.

It should impress through:

- Strong composition
- Thoughtful typography
- Authentic content
- Attention to detail
- Meaningful interactions
- Technical execution

Minimalist appearance.
Rich interaction.
Personal identity.


## 25. Authentic Copywriting Rules

- Use simple, natural English and Indonesian (section 26).
- Prefer first-person writing.
- Use the owner's real name as the main hero headline.
- Avoid generic motivational slogans.
- Avoid unnecessary marketing language.
- Avoid excessive uppercase labels.
- Avoid repetitive sentence patterns.
- Avoid unnecessary em dashes.
- Avoid exaggerated professional claims.
- Use straightforward section titles.
- Do not add decorative text without purpose.
- Keep descriptions concise and specific.
- Let actual projects and experiences demonstrate ability.

Avoid phrases such as:

- Building the future.
- Crafting digital experiences.
- Turning ideas into reality.
- Where creativity meets technology.
- Passion meets innovation.
- Pushing boundaries.
- Let's create something extraordinary.
- Transforming ideas into impactful solutions.

The website should sound like a real Informatics student,
not a marketing agency or an AI-generated portfolio template.


## 26. Two Languages

- English is the first language. A visitor changes it in the menu bar, in Settings, or in the command palette, and the choice is kept.
- Everything is translated: interface, content, page titles, image descriptions, and text for screen readers. Dates and numbers follow the language.
- Technical terms stay in English (Full-stack Development, Internet of Things, repository, widget, dashboard). So do names and the commands in the Terminal.
- Indonesian addresses the visitor as "Anda" and the owner writes as "saya".
- Indonesian words are often longer. A new label has to fit in both languages at 320px and at 1024px.
- Addresses are the same in both languages, including `/ringkasan`, which is called Summary in English.
- A translation says exactly what the original says. It never adds a fact.


## 27. Shared Links

- A shared link shows a 1200 × 630 picture that looks like the desk in its dark theme: menu bar, river lines, and the palette of section 3.
- The homepage shows the name and the dock. A project shows its illustration in a window, with its category and title.
- Text stays at 24px or larger, because the pictures are shown small. No claims or slogans.
