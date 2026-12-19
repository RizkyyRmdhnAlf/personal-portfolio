
# RIZKY — Portfolio Design System

## 1. Design Identity

Project: Rizky Personal Portfolio
Owner: Rizky Ramadhan Alfarizi

Design direction:
Modern Editorial Minimalism × Creative Developer Portfolio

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

## 3. Color System

### Light Theme

| Token | Value |
|---|---|
| Background | #F7F7F2 |
| Foreground | #181818 |
| Accent | #355E3B |
| Muted foreground | #737373 |
| Border | #DEDED6 |
| Surface | #EFEFE8 |
| Accent hover | #294A2E |

### Dark Theme

| Token | Value |
|---|---|
| Background | #121512 |
| Foreground | #EDEFE8 |
| Accent | #A3C9A8 |
| Muted foreground | #A0A59D |
| Border | #30362F |
| Surface | #1B201B |
| Accent hover | #B8D9BC |

Implement colors using semantic CSS custom properties.

Avoid hardcoded theme colors inside individual components.

Use the accent color sparingly for meaningful interactions, links, and visual emphasis.

Maintain accessible contrast in both themes.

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

Use fluid typography with clamp().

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

- Maximum content width: 1280px
- Desktop horizontal padding: 64px
- Tablet horizontal padding: 32px
- Mobile horizontal padding: 20px

### Grid

- Desktop: 12 columns
- Tablet: 8 columns
- Mobile: 4 columns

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

## 7. Navigation

Navigation items:

- Home
- Work
- About
- Experience
- Contact

Desktop navigation:

- Personal wordmark: rizky.
- Minimal horizontal navigation.
- Theme toggle.
- Subtle animated active indicator.

Mobile navigation:

- Accessible menu toggle.
- Clear navigation hierarchy.
- Smooth open and close transitions.
- Keyboard accessible.
- Prevent background scrolling while the menu is open.

Avoid oversized floating navigation bars and excessive glass effects.

## 8. Homepage Structure

### 8.1 Hero Section

Purpose:
Introduce the owner and establish a strong personal identity.

Layout:
Asymmetric two-column editorial composition.

Left side:

- Short introduction.
- Large display headline.
- Concise personal description.
- Primary call to action.
- Resume link when available.

Right side:

- Authentic personal portrait.
- Minimal image caption.
- Optional subtle parallax.

Suggested headline:

Building things.
Learning always.

Suggested description:

Informatics student at Universitas Jambi,
exploring software development, data,
and technology.

Primary CTA:

Explore my work

Secondary CTA:

About me

Do not use typing animations.

Do not claim availability for work unless confirmed.

### 8.2 Selected Work

Section label:

01 / SELECTED WORK

Section heading:

Things I've built.

Featured projects:

1. EduConnect
2. Smart Parking QRIS
3. IoT Automatic Door Lock
4. Jambi Workforce Dashboard
5. OCR KPU Jambi

EduConnect should receive the largest visual emphasis.

Use authentic screenshots and project photography.

Each project should include:

- Project name
- Short description
- Category
- Technology
- Year, when confirmed
- Link to project details

Avoid displaying all projects in identical cards.

Combine featured editorial layouts with compact project rows.

### 8.3 About Section

Section label:

02 / ABOUT ME

Present:

- Personal introduction
- Educational background
- Technical interests
- Learning journey
- Personal values

Use natural writing.

Avoid generic AI-generated professional summaries.

### 8.4 Experience Section

Section label:

03 / EXPERIENCE

Present:

- Organizational experience
- Leadership responsibilities
- Academic experience
- Team collaboration

Use a clean chronological or editorial timeline.

Do not fabricate employment history.

### 8.5 Technology Section

Section label:

04 / TECHNOLOGIES

Group technologies by relevant categories:

- Frontend
- Backend
- Database
- Development tools
- Data and cloud
- Internet of Things

Only display technologies supported by actual experience.

Avoid skill percentages and oversized icon grids.

### 8.6 Contact Section

Section label:

05 / CONTACT

Heading:

Let's connect.

Include verified links:

- Email
- GitHub
- LinkedIn

Do not invent contact details.

Use a simple editorial composition with clear calls to action.

### 8.7 Footer

Include:

- Personal wordmark
- Copyright
- Social links
- Back to top interaction

Keep the footer minimal.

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

## 11. Cursor Spotlight

Implement a subtle desktop pointer-following spotlight.

Specifications:

- Use a radial gradient.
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

Use next-themes.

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
- No unnecessary glassmorphism.
- No repetitive rounded cards.
- No unnecessary bento grid.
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

- Use simple, natural English.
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
