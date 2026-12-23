
# RIZKY — Portfolio Development Plan

> **Rizky OS redesign.** The desktop-inspired redesign is planned and tracked in `WORKSPACE_PLAN.md`. It is implemented and validated locally, and it replaces the navigation, homepage sections, and project archive described in the earlier phases below. Owner review, missing assets, and deployment are still open.

## 1. Project Overview

Project: Rizky Personal Portfolio
Owner: Rizky Ramadhan Alfarizi

Design direction:
Modern Editorial Minimalism × Creative Developer Portfolio

Design philosophy:
Minimalist appearance, rich interaction.

Primary objectives:

- Build a professional personal portfolio.
- Showcase authentic projects and technical experience.
- Present academic and organizational experience.
- Establish a distinctive personal identity.
- Deliver meaningful interactive experiences.
- Avoid generic AI-generated website aesthetics.
- Maintain accessibility, performance, and scalability.

## 2. Source of Truth

Before implementation, always read:

1. AGENTS.md
2. DESIGN.md
3. PLAN.md

Follow the installed Next.js documentation.

AGENTS.md defines development rules.
DESIGN.md defines visual and interaction requirements.
PLAN.md defines implementation milestones.

Do not implement unrelated milestones without approval.

## 3. Technology Stack

Core:

- Next.js App Router
- TypeScript
- Tailwind CSS
- React

Interaction:

- Motion for React
- CSS animations
- CSS custom properties
- requestAnimationFrame

Utilities:

- Lucide React
- next-themes
- clsx
- tailwind-merge

Optional:

- GSAP
- Lenis
- MDX

Only introduce optional dependencies when necessary.

Package manager: npm

Deployment target: Vercel, subject to owner approval.

## 4. Architecture

Use a component-based architecture.

Prefer Server Components by default.

Use Client Components for:

- Theme switching
- Interactive navigation
- Cursor effects
- Magnetic interactions
- Motion components
- Browser-dependent functionality

Separate:

- Content
- Presentation
- Animation
- Business logic
- Configuration

Do not introduce a database or backend service unless a feature requires it.

## 5. Target Directory Structure

public/
  images/
    profile/
    projects/
    experience/
  documents/
  icons/

src/
  app/
    about/
    projects/
      [slug]/
    experience/
    contact/
    globals.css
    layout.tsx
    page.tsx
    not-found.tsx
    sitemap.ts
    robots.ts

  components/
    layout/
    sections/
    ui/
    motion/
    providers/

  data/
    profile.ts
    projects.ts
    experience.ts
    technologies.ts

  hooks/
  lib/
  types/

Create directories and files incrementally.

Adapt this structure to the actual initialized project.

## 6. Route Architecture

| Route | Purpose |
|---|---|
| / | Homepage |
| /about | Personal profile |
| /projects | Project archive |
| /projects/[slug] | Project case study |
| /experience | Academic and organizational experience |
| /contact | Contact information |

Optional future routes:

- /notes
- /notes/[slug]
- /playground

Do not implement optional routes during the initial release.

## 7. Component Architecture

### Layout Components

- Navbar
- MobileNavigation
- Footer
- Container
- Section
- SectionHeading
- ThemeToggle
- BackToTop

### UI Components

- Button
- TextLink
- ProjectPreview
- ProjectRow
- ImageFrame
- SocialLink
- Divider
- TechnologyGroup
- ExperienceItem

### Motion Components

- CursorSpotlight
- CursorFollower
- Magnetic
- TextReveal
- FadeIn
- StaggerReveal
- ParallaxImage
- PageTransition

### Providers

- ThemeProvider

Add additional providers only when necessary.

### Homepage Sections

- HeroSection
- SelectedWorkSection
- AboutSection
- ExperienceSection
- TechnologySection
- ContactSection

Component names may be adjusted to follow existing project conventions.

## 8. Content Architecture

Store structured content separately from UI components.

### Profile Data

- Full name
- Short name
- Biography
- Education
- Location
- Technical interests
- Social links
- Resume information

### Project Data

Each project should support:

- id
- slug
- title
- description
- category
- year
- technologies
- cover image
- gallery
- background
- objectives
- personal contribution
- development process
- challenges
- solutions
- results
- lessons learned
- repository URL
- demo URL
- featured status

Optional information must remain optional.

Never fabricate missing information.

### Featured Projects

1. EduConnect
2. Smart Parking QRIS
3. IoT Automatic Door Lock
4. Jambi Workforce Dashboard
5. OCR KPU Jambi

EduConnect is the primary featured project.

### Experience Data

Include confirmed academic and organizational experience.

Initial content:

- Informatics student at Universitas Jambi
- HMIF leadership experience
- Head of PSDA Division
- Academic project collaboration

Verify dates and responsibilities before publishing.

## 9. Development Milestones

### Phase 00 — Project Initialization

- [x] Create GitHub repository.
- [x] Initialize Next.js project.
- [x] Configure Git repository.
- [x] Push initial commit.
- [x] Create development branch.
- [x] Define AGENTS.md.
- [ ] Define DESIGN.md.
- [ ] Define PLAN.md.
- [ ] Verify installed dependencies.
- [ ] Verify local development server.

Acceptance criteria:

- Project runs locally.
- Git remote is configured.
- Development guidelines are available.
- Required dependencies are installed.

### Phase 01 — Global Foundation

- [x] Inspect existing project structure.
- [x] Remove unnecessary starter content.
- [x] Configure semantic color tokens.
- [x] Configure light and dark themes.
- [x] Configure Manrope typography.
- [x] Configure Inter typography.
- [x] Configure IBM Plex Mono typography.
- [x] Configure global CSS.
- [x] Configure responsive spacing.
- [x] Configure base layout.
- [x] Configure ThemeProvider.
- [x] Implement Container component.
- [x] Implement Section component.
- [x] Implement utility functions.
- [x] Configure default metadata.
- [x] Validate TypeScript and production build.

Acceptance criteria:

- Global design tokens follow DESIGN.md.
- Theme switching works correctly.
- Fonts are configured consistently.
- No unnecessary starter UI remains.
- Production build succeeds.

### Phase 02 — Navigation and Layout

- [x] Implement personal wordmark.
- [x] Implement desktop navbar.
- [x] Implement active navigation indicator.
- [x] Implement mobile navigation.
- [x] Implement theme toggle.
- [x] Implement footer.
- [x] Implement keyboard navigation.
- [x] Implement visible focus states.
- [x] Validate responsive behavior.

Acceptance criteria:

- Navigation works on all screen sizes.
- Mobile menu is accessible.
- Header and footer follow the design system.
- No horizontal overflow.

#### Homepage navigation

The header and footer share Home, Work, About, Experience and Contact destinations in `data/navigation.ts`.

The footer uses the verified GitHub profile. Other social links await confirmation.

### Phase 03 — Animation Engine

- [x] Implement reduced-motion detection.
- [x] Implement fine-pointer detection.
- [x] Implement CursorSpotlight.
- [x] Implement CursorFollower.
- [x] Implement Magnetic component.
- [x] Implement TextReveal component.
- [x] Implement FadeIn component.
- [x] Implement StaggerReveal component.
- [x] Implement ParallaxImage component.
- [x] Evaluate page transition approach.
- [x] Validate animation performance.
- [x] Validate touch-device behavior.

Acceptance criteria:

- Cursor spotlight follows desktop pointer.
- Cursor effects are subtle.
- Native cursor remains functional.
- No React state update on every pointer movement.
- Decorative layers do not intercept interactions.
- Cursor effects are disabled on touch devices.
- Reduced-motion preferences are respected.
- Content remains usable without animation.

#### Phase 03 verification and deferrals

- Phase 04 replaced the temporary motion preview at `/` with the hero.
- Production Chrome checks covered pointer interpolation, hover expansion, exit fading, magnetic movement, reveal timing, parallax, keyboard navigation, both themes, and reduced motion. The cursor stopped updating at rest. Touch testing used Chrome emulation. Physical devices and other browsers remain untested.
- Page transitions are deferred. Next.js 16.5.3 supports React view transitions, but only one portfolio route exists. Revisit in Phase 12 with real routes to verify focus, scroll restoration, browser history, and reduced motion.

### Phase 04 — Hero Section

- [x] Create editorial hero layout.
- [x] Add personal introduction.
- [x] Add display headline.
- [x] Add concise biography.
- [x] Add primary CTA.
- [x] Add secondary CTA.
- [x] Add portrait area.
- [x] Implement text reveal.
- [x] Implement subtle image motion.
- [x] Implement magnetic CTA.
- [x] Validate mobile composition.

#### Hero content and pending destinations

- The headline is “Rizky Ramadhan Alfarizi.” The 3:4 frame uses the supplied portrait at `public/images/profile/portrait.webp`.
- “View projects” links to the Selected Work section added in Phase 05.
- “About me” links to the About section added in Phase 06.
- Only GitHub is verified. LinkedIn, email and a resume remain optional.
- Production Chrome checks covered widths from 320 to 1920px, both themes, image loading, keyboard controls, reduced motion, cursor effects, magnetic movement and touch emulation.

Acceptance criteria:

- Hero establishes a clear personal identity.
- Typography is the main visual element.
- Layout feels editorial rather than template-based.
- No typing animation.
- No fabricated availability status.
- Authentic portrait used when available.

### Phase 05 — Selected Work

- [x] Define project types.
- [x] Create project data source.
- [x] Implement featured project layout.
- [x] Implement project preview component.
- [x] Implement compact project rows.
- [x] Add EduConnect as primary project.
- [x] Add Smart Parking QRIS.
- [x] Add Automatic Door Lock.
- [x] Add Jambi Workforce Dashboard.
- [x] Add OCR KPU Jambi.
- [x] Implement image hover interactions.
- [x] Add project archive navigation.

Acceptance criteria:

- Projects have clear visual hierarchy.
- Layout does not use repetitive generic cards.
- All project links work.
- Project information is authentic.
- Missing assets are clearly identified.

#### Selected Work verification and pending destinations

- Work and View projects now target `/#work`. The section receives focus and accounts for the 80px mobile and 96px desktop headers.
- All five covers are missing. Numbered 16:9 placeholders reserve the image space. Add authentic images at the paths in `data/projects.ts`, supply descriptive alt text and rebuild.
- Leave each project unlinked until a verified demo, repository or detail route is available. Years, status, contributions and additional technology details await confirmation.
- Phase 10 added the magnetic View all projects link to `/projects`. Phase 11 detail destinations are `/projects/educonnect`, `/projects/smart-parking`, `/projects/automatic-door-lock`, `/projects/jambi-workforce-dashboard` and `/projects/ocr-kpu-jambi`.
- Production Chrome checks covered 320–1920px, both themes, keyboard and emulated touch navigation, reduced motion and fallback rendering. Hover styles were verified with temporary test elements. Actual project image loading and linked project interactions remain untested.

### Phase 06 — About Section

- [x] Create personal profile content.
- [x] Implement editorial about layout.
- [x] Present educational background.
- [x] Present technical interests.
- [x] Present learning journey.
- [x] Add link to full About page.
- [x] Validate responsive layout.

Acceptance criteria:

- Writing feels personal and natural.
- No generic marketing claims.
- Content reflects actual experience.

#### About section verification and pending items

- Both About navigation and the hero’s About me link now focus the homepage section at `/#about`. Add a More about me link only after Phase 12 provides `/about`.
- The separate photograph at `public/images/profile/about.webp` is missing. The section uses initials until an authentic photo is available. Check the alt text, crop and parallax when adding the photo.
- Production Chrome checks covered nine widths from 320 to 1920px, both themes, keyboard and emulated touch navigation, reduced motion and the photo fallback. No request was made for the missing photo.

### Phase 07 — Experience Section

- [x] Define experience data.
- [x] Implement experience timeline.
- [x] Add academic experience.
- [x] Add organizational experience.
- [x] Add leadership responsibilities.
- [x] Add team collaboration experience.
- [x] Add experience page navigation.

Acceptance criteria:

- Experience is presented clearly.
- Responsibilities are authentic.
- No fabricated employment history.
- Dates are verified before publication.

#### Experience verification and pending items

- Desktop and mobile navigation target `/#experience`. The dedicated `/experience` route and its link remain pending until Phase 12.
- The timeline uses the supplied year-level periods. It lists HMIF activities without claiming completion and identifies EduConnect as academic collaboration.
- Optional HMIF documentation is missing from `public/images/experience/hmif/` (`cover.webp`, `iforia.webp`, `makrab.webp`). Verify alt text, loading, crops and reveals when the photos become available.
- Production Chrome checks covered both themes, nine widths from 320 to 1920px, keyboard and emulated touch navigation, reduced motion and missing-image behavior. No requests for absent HMIF photos were made.

### Phase 08 — Technology Section

- [x] Define technology categories.
- [x] Add frontend technologies.
- [x] Add backend technologies.
- [x] Add database technologies.
- [x] Add development tools.
- [ ] Add data and cloud technologies.
- [x] Add IoT technologies.
- [x] Implement editorial technology layout.

Acceptance criteria:

- Only actual technologies are displayed.
- No skill percentage progress bars.
- No excessive badges or icon grids.

#### Technology index verification

- The homepage index at `#technology` lists 14 technologies and practices in six categories, based on EduConnect, Automatic Door Lock and the portfolio source. Scrum is listed separately as a methodology.
- The dashboard and OCR project descriptions confirm the subject areas but do not identify the tools used. Confirm specific data, cloud and parallel computing tools before adding them.
- Production Chrome checks covered both themes, nine widths from 320 to 1920px, text wrapping, hover color, reduced motion, accessible headings and the absence of additional tab stops.

### Phase 09 — Contact and Footer

- [x] Implement contact section.
- [ ] Add verified email address.
- [x] Add GitHub link.
- [ ] Add LinkedIn link when available.
- [ ] Add resume link when available.
- [x] Implement social interactions.
- [x] Implement back-to-top functionality.
- [x] Finalize footer.

Acceptance criteria:

- Contact links are functional.
- No invented contact information.
- No broken placeholder links.
- No unnecessary backend dependency.

#### Contact verification and pending destinations

- The homepage ends with Contact and a single root-layout footer. Home targets `/#top` and Contact targets `/#contact`. The dedicated `/contact` page remains scheduled for Phase 12.
- GitHub is the only confirmed public channel. Email, Say hello, LinkedIn and resume links remain hidden pending owner-approved information. Verify mailto behavior and the magnetic CTA once an email address is available.
- Production Chrome checks covered nine widths from 320 to 1920px, both themes, reduced motion, mobile Contact navigation, all five header and footer destinations, keyboard focus, wordmark and back-to-top behavior. GitHub returned HTTP 200 and the expected profile name.

### Phase 10 — Project Archive

- [x] Create /projects route.
- [x] Display complete project collection.
- [x] Implement editorial project listing.
- [x] Add categories where useful.
- [x] Implement responsive project layouts.
- [x] Add route metadata.

Acceptance criteria:

- All available projects can be explored.
- Navigation is clear.
- Layout follows DESIGN.md.

#### Project archive verification and pending destinations

- `/projects` is prerendered. Its rows reuse `ProjectRow` with larger thumbnails and confirmed stack and year details. Project numbers come from `id` and stay fixed when filtering.
- Each project has a `filterCategory` (web, iot, data or cloud) alongside its detailed `category`. Filters list only groups that contain projects, in the order of `projectFilterLabels` in `data/projects.ts`.
- The filter is stored in `?category=`. Buttons call `history.pushState`, and `useSearchParams` reads the value inside a Suspense boundary, as Cache Components requires. The static shell shows All, so a shared filtered link shows every project until hydration finishes. Unknown values fall back to All. A known group without projects shows the empty state and its reset.
- Phase 12 moved Work navigation to `/projects`. Case studies mark Work with `aria-current="true"` as the current section.
- No project is linked yet. Pending Phase 11 destinations are `/projects/educonnect`, `/projects/smart-parking`, `/projects/automatic-door-lock`, `/projects/jambi-workforce-dashboard` and `/projects/ocr-kpu-jambi`. Link rows only after each route exists.
- All five covers are still missing, so the archive uses the numbered fallback and makes no image requests. The optional hover preview is omitted until authentic images exist.
- Production Chrome checks covered every filter, counts, numbering, back and forward navigation, direct and invalid query values, the empty state and reset (with a temporarily emptied group), widths from 320 to 1920px, both themes, reduced motion, keyboard activation, the homepage CTA and all header, mobile menu and footer destinations. Image loading, image hover and linked-row arrows remain untested because no images or destinations exist.

### Phase 11 — Project Case Studies

- [x] Create dynamic project route.
- [x] Implement project slug lookup.
- [x] Handle invalid project slugs.
- [x] Implement project overview.
- [x] Implement project hero image.
- [x] Implement background and objectives.
- [ ] Implement personal contribution section.
- [x] Implement technology stack.
- [x] Implement development process.
- [x] Implement challenges and solutions.
- [ ] Implement results and lessons learned.
- [ ] Implement repository and demo links.
- [x] Implement next project navigation.
- [x] Configure dynamic metadata.

Acceptance criteria:

- Each project has a dedicated detail page.
- Individual contributions are clearly explained.
- Team contributions are distinguished.
- Project results are not fabricated.
- Missing optional content does not break the page.

#### Case study verification and pending content

- `app/projects/[slug]/page.tsx` prerenders all five case studies from `data/projects.ts`. Sections render only when their fields exist and are numbered in display order. Challenges without documented solutions appear under Challenges.
- With Cache Components, the page streams its shell before `notFound()` runs, which fixes the status at 200. `proxy.ts` checks `/projects/:slug` against the dataset first, so unknown slugs return a 404 with the not-found page.
- Homepage, featured and archive rows link to their case studies. Previous and next links follow dataset order without wrapping.
- Case studies use only confirmed context. Years, roles, problem statements, outcomes and lessons learned are unconfirmed. EduConnect credits its features to the three-person team until personal contributions are verified (possibly needs reporting, needs category management and the volunteer dashboard). Smart Parking describes Midtrans as a sandbox integration. OCR KPU Jambi states that its output is not an official election result.
- The contribution, outcome, lessons learned and external link sections are implemented but untested, because no project has that content. Solution text under a challenge is also untested. Link labels come from `links` (for example a Tableau Public dashboard), `repositoryUrl` and `demoUrl`.
- Covers and gallery images are missing for every project. The cover falls back to the numbered frame, and the gallery is omitted. Gallery files go in the project folder (for example `screenshot-01.webp`) with alt text and intrinsic sizes in `gallery`. The lightbox is deferred until real screenshots show it is needed.
- Cover images are not used as social previews yet. Without `metadataBase`, Next.js resolves them to `http://localhost:3000`. Add them in Phase 15 after setting the production URL.
- Production Chrome checks covered all five routes, unknown and miscased slugs, homepage and archive links, filtered archive links, pager and back links, browser history, widths from 320 to 1920px, both themes, reduced motion, keyboard order and route metadata. Temporary local fixtures, removed afterward, covered cover preloading, two-column and one-column galleries, a skipped missing gallery file, zero layout shift and hover scaling.

### Phase 12 — Supporting Pages

- [x] Implement About page.
- [x] Implement Experience page.
- [x] Implement Contact page.
- [x] Implement custom 404 page.
- [x] Configure page metadata.
- [x] Validate internal navigation.
- [x] Evaluate lightweight page transitions.

Acceptance criteria:

- All required routes work.
- Pages share a consistent design identity.
- Navigation remains accessible.

#### Supporting pages verification and pending content

- Header and footer now link to `/`, `/projects`, `/about`, `/experience` and `/contact` with `<Link>`. A page's own link is `aria-current="page"`, and nested routes mark their section. Homepage section IDs and hero anchors are unchanged. The homepage adds More about me and View experience links.
- `/about` uses `profile.story`, which was drafted from confirmed facts and should be reviewed by the owner. It falls back to the hero portrait until `about.webp` exists. Interests link to projects in the matching archive group.
- `/experience` reuses `ExperienceEntry`. Entries can now show contributions, lessons learned and a related case study, and the EduConnect entry links to its case study. A Professional category is supported but has no entries.
- `/contact` shows GitHub and the general location. Email, the mailto CTA, copy-email and LinkedIn appear once `profile.email` and `profile.linkedinUrl` are set. The resume link appears on About and Contact only when `profile.resume` is set and the file exists, for example `public/documents/resume.pdf`.
- `app/not-found.tsx` handles unmatched routes, `notFound()` and the project slug rewrite in `proxy.ts`. All return 404 with `noindex`.
- `PageTransition` wraps each page in React's `<ViewTransition>` for a 150ms fade-out and 250ms fade-in on `<Link>` navigations. Archive filtering, Suspense reveals and browser back and forward do not animate. Reduced motion removes the animation.
- `main` has a 6rem scroll margin so a link navigation that scrolls a new page into view keeps the header visible. Next.js keeps the existing scroll position when the new page is already visible, so arriving on a short page from the footer can leave the header scrolled out of view.
- Production Chrome checks covered direct access, metadata, active states, header, footer and mobile navigation, contextual links, 404 handling, browser history, widths from 320 to 1920px, both themes, reduced motion, keyboard order and the GitHub link. Temporary fixtures, removed afterward, covered the mailto CTA, copy-email success and failure, and the resume link.

### Phase 13 — Asset and Content Finalization

- [ ] Collect authentic personal portraits.
- [ ] Collect EduConnect screenshots.
- [ ] Collect Smart Parking screenshots.
- [ ] Collect IoT project photographs.
- [ ] Collect Tableau dashboard screenshots.
- [ ] Collect OCR project documentation.
- [ ] Collect relevant organization photographs.
- [ ] Verify project repository links.
- [ ] Verify social links.
- [ ] Prepare resume document.
- [ ] Optimize image assets.
- [ ] Remove temporary placeholders.

Acceptance criteria:

- No fake project screenshots.
- No AI-generated personal portraits.
- No broken image paths.
- No unverified personal claims.
- No temporary content in production.

### Phase 14 — Responsive and Accessibility Audit

Test screen widths:

- 320px
- 375px
- 390px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Tasks:

- [x] Test mobile navigation.
- [x] Test typography scaling.
- [x] Test layout overflow.
- [x] Test keyboard navigation.
- [x] Test focus indicators.
- [x] Test theme contrast.
- [x] Test reduced-motion mode.
- [x] Test touch interactions.
- [x] Test image alternative text.
- [x] Test semantic heading structure.
- [x] Test light and dark themes.

Acceptance criteria:

- Website works across supported screen sizes.
- No horizontal overflow.
- Content remains accessible without hover.
- No critical accessibility issues.

### Phase 15 — SEO and Performance

- [ ] Configure page titles.
- [ ] Configure meta descriptions.
- [ ] Configure Open Graph metadata.
- [ ] Configure social preview image.
- [ ] Configure favicon.
- [ ] Configure sitemap.
- [ ] Configure robots.txt.
- [ ] Optimize fonts.
- [ ] Optimize images.
- [ ] Review client-side JavaScript.
- [ ] Review animation performance.
- [ ] Run Lighthouse audit.
- [ ] Fix identified performance issues.

Performance targets:

- LCP <= 2.5 seconds.
- CLS <= 0.1.
- INP <= 200 milliseconds.

Treat these as measurable targets, not guaranteed results.

### Phase 16 — Final Testing

- [ ] Run ESLint.
- [ ] Run TypeScript validation.
- [ ] Run production build.
- [ ] Test all internal links.
- [ ] Test external links.
- [ ] Test all project routes.
- [ ] Test invalid routes.
- [ ] Test theme persistence.
- [ ] Test desktop animations.
- [ ] Test mobile interactions.
- [ ] Review anti-AI slop checklist.
- [ ] Review final content accuracy.
- [ ] Review production readiness.

### Phase 17 — Deployment

- [ ] Review development branch.
- [ ] Resolve remaining issues.
- [ ] Obtain owner approval.
- [ ] Merge development into main.
- [ ] Connect repository to deployment provider.
- [ ] Configure production settings.
- [ ] Deploy production website.
- [ ] Verify production URL.
- [ ] Verify metadata and sitemap.
- [ ] Perform production smoke test.
- [ ] Configure custom domain if available.

Do not deploy without explicit owner approval.

## 10. Git Workflow

Branches:

- main
- development
- feature/*
- fix/*

Suggested feature branches:

- feature/global-foundation
- feature/navigation
- feature/animation-engine
- feature/hero-section
- feature/selected-work
- feature/about-section
- feature/experience-section
- feature/technology-section
- feature/contact-section
- feature/project-archive
- feature/project-details
- feature/supporting-pages
- feature/seo-performance

Commit conventions:

- feat:
- fix:
- docs:
- style:
- refactor:
- chore:
- perf:

Do not commit or push without explicit approval.

## 11. Validation Commands

Use commands supported by the actual package.json.

Development:

npm run dev

Lint:

npm run lint

TypeScript:

npx tsc --noEmit

Production build:

npm run build

Production preview:

npm run start

Do not claim validation passed unless the commands were actually executed successfully.

## 12. Task Execution Protocol

For every development task:

1. Read AGENTS.md.
2. Read DESIGN.md.
3. Read PLAN.md.
4. Inspect relevant existing files.
5. Review installed framework documentation.
6. Identify the current milestone.
7. Implement only the requested milestone.
8. Run relevant validation.
9. Review visual consistency.
10. Update completed checklist items.
11. Report changes and remaining issues.
12. Wait for approval before starting the next milestone.

## 13. Progress Reporting

After each milestone, report:

- Milestone completed.
- Files created.
- Files modified.
- Features implemented.
- Dependencies added.
- Validation results.
- Known issues.
- Remaining tasks.
- Recommended next milestone.

Never mark a task complete without evidence.

## 14. Definition of Done

The portfolio is ready for production when:

- Required routes are functional.
- Design follows DESIGN.md.
- Content is authentic.
- Animations are smooth and purposeful.
- Desktop cursor interactions work.
- Mobile experience is optimized.
- Accessibility requirements are satisfied.
- No known critical errors remain.
- Production build succeeds.
- Owner approves the final result.

## 15. Future Enhancements

After the initial release, evaluate:

- Personal blog.
- Technical notes.
- Interactive playground.
- Bilingual content.
- Project search and filtering.
- GitHub activity integration.
- Privacy-friendly analytics.
- Custom domain.
- Additional case studies.

These features are outside the initial release scope.

## 16. Final Principle

Build incrementally.

Prioritize quality over quantity.

Avoid unnecessary complexity.

Minimalist appearance.
Rich interaction.
Authentic personal identity.
