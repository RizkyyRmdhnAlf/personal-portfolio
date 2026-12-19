<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.


# Portfolio Development Guidelines

## 1. Project Overview

- Project name: Rizky Personal Portfolio
- Owner: Rizky Ramadhan Alfarizi
- Project type: Personal developer portfolio
- Design direction: Modern Editorial Minimalism
- Design philosophy: Minimalist appearance, rich interaction.
- Target audience: Recruiters, professionals, collaborators, and technology communities.
- Primary language: English.

## 2. Core Instructions

- Read DESIGN.md before implementing any UI component.
- Read PLAN.md before starting a development task.
- Follow the existing Next.js agent instructions.
- Use npm as the package manager.
- Follow the installed Next.js version and its documentation.
- Do not modify unrelated files.
- Do not introduce unnecessary dependencies.
- Do not change the design direction without approval.
- Implement features incrementally.
- Update PLAN.md after completing a development milestone.
- Do not commit or push changes without explicit approval.

## 3. Technology Stack

- Next.js with App Router
- TypeScript
- Tailwind CSS
- Motion for React
- Lucide React
- next-themes
- clsx
- tailwind-merge

Use GSAP or Lenis only when the existing stack cannot reasonably achieve the required interaction.

## 4. Design Philosophy

The website must feel personal, intentional, refined, and handcrafted.

Combine:

- Modern Editorial Design
- Swiss Design principles
- Minimalist visual composition
- Creative developer interactions
- Strong typography
- Authentic personal content

The website must not resemble a generic SaaS landing page or an AI-generated template.

## 5. Anti-AI Slop Rules

Avoid:

- Generic purple and blue gradients.
- Excessive neon glow effects.
- Unnecessary glassmorphism.
- Excessive rounded corners.
- Repetitive card-based layouts.
- Unnecessary bento grids.
- Decorative elements without purpose.
- Generic AI-generated illustrations.
- Excessive badges and technology pills.
- Skill percentage progress bars.
- Fake statistics and achievements.
- Fake testimonials.
- Generic marketing copy.
- Excessive animation.
- Emoji as interface icons.

Prefer:

- Editorial layouts.
- Strong visual hierarchy.
- Intentional whitespace.
- Asymmetric compositions.
- Subtle borders.
- Authentic project screenshots.
- Real personal photography.
- Consistent typography.
- Meaningful micro-interactions.
- Natural and concise writing.

## 6. Animation and Interaction

The website should support:

- Desktop cursor spotlight.
- Smooth custom cursor follower.
- Magnetic buttons.
- Text reveal animations.
- Staggered hero animations.
- Animated navigation indicators.
- Project image hover effects.
- Subtle parallax.
- Scroll-triggered animations.
- Smooth page transitions.
- Smooth theme transitions.

Animation requirements:

- Animations must enhance usability.
- Avoid excessive movement.
- Prefer transform and opacity animations.
- Respect prefers-reduced-motion.
- Disable custom cursor effects on touch devices.
- Preserve native cursor behavior where appropriate.
- Do not block user interactions.
- Avoid scroll hijacking.
- Maintain smooth performance.

## 7. Responsive Design

- Use a mobile-first approach.
- Support mobile, tablet, laptop, and desktop.
- Avoid horizontal overflow.
- Maintain readable typography.
- Maintain consistent spacing.
- Ensure touch-friendly interactions.
- Adapt layouts instead of simply shrinking desktop designs.
- Ensure content remains accessible without hover effects.

## 8. Accessibility

- Use semantic HTML.
- Maintain sufficient color contrast.
- Provide meaningful image alt text.
- Support keyboard navigation.
- Provide visible focus indicators.
- Use accessible buttons and links.
- Respect reduced-motion preferences.
- Ensure decorative effects do not interfere with content.

## 9. Code Quality

- Use TypeScript with proper typing.
- Prefer Server Components by default.
- Use Client Components only when required.
- Create reusable components.
- Keep components focused and maintainable.
- Avoid duplicated logic.
- Avoid unnecessary abstractions.
- Separate content from presentation.
- Use descriptive names.
- Remove unused imports and dead code.
- Never expose secrets or credentials.

## 10. Content Guidelines

The portfolio should represent the owner's actual experience.

Main areas:

- Software Development
- Internet of Things
- Data Science and Visualization
- Cloud Computing
- Academic Research
- Leadership and Organization

Featured projects:

- EduConnect
- Smart Parking QRIS
- IoT Automatic Door Lock
- Jambi Workforce Dashboard
- OCR KPU Jambi

Do not fabricate:

- Professional experience.
- Project results.
- Certifications.
- Awards.
- Technical proficiency.
- Employment history.
- Project metrics.

Use placeholders for information that has not been provided.

## 11. Performance

- Use Next.js Image where appropriate.
- Optimize images and fonts.
- Avoid unnecessary client-side JavaScript.
- Minimize layout shifts.
- Lazy-load expensive visual effects.
- Avoid unnecessary animation libraries.
- Prioritize Core Web Vitals.
- Ensure the website remains usable without animation.

## 12. Git Workflow

- main: Stable and production-ready version.
- development: Active development.
- feature/*: Individual feature development.
- fix/*: Bug fixes.

Use conventional commits:

- feat: New feature
- fix: Bug fix
- style: Styling changes
- refactor: Code restructuring
- docs: Documentation
- chore: Maintenance
- perf: Performance improvement

Never force-push or perform destructive Git operations without approval.

## 13. Development Workflow

Before implementing a task:

1. Read AGENTS.md.
2. Read DESIGN.md.
3. Read PLAN.md.
4. Inspect the existing project structure.
5. Review relevant Next.js documentation.
6. Identify the files that need modification.
7. Implement the requested task.
8. Run relevant validation.
9. Review responsiveness and accessibility.
10. Update the development progress.

## 14. Definition of Done

A feature is complete when:

- It follows DESIGN.md.
- It satisfies the relevant PLAN.md milestone.
- It works across supported screen sizes.
- It supports keyboard and touch interactions.
- It has no known TypeScript errors.
- It passes relevant lint checks.
- The production build succeeds.
- It introduces no unnecessary dependencies.
- It does not contain fabricated content.
- It maintains the project's visual identity.

<!-- END:nextjs-agent-feedback -->
