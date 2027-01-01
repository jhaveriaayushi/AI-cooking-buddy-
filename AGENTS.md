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

<!-- END:nextjs-agent-feedback -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


# Project Engineering Guidelines

## 1. Core Principles

Build this application to the standard of a professionally maintained software product.

- Prioritise clean, readable, maintainable code.
- Prefer simple solutions over unnecessary complexity.
- Avoid over-engineering and premature optimisation.
- Follow established framework conventions and industry best practices.
- Avoid duplicating functionality or business logic.
- Make sensible architectural decisions that allow the application to evolve.
- Do not introduce dependencies without a clear benefit.
- Prioritise maintainability over simply generating code quickly.

## 2. Technology Stack

- Framework: Next.js (App Router)
- Frontend: React
- Language: TypeScript
- Styling: Tailwind CSS
- Backend: Next.js server-side functionality by default.
- Python/FastAPI: For any kind of AI functionality. 
- Deployment: Vercel where compatible.

Respect the installed versions and conventions of the project. Do not upgrade dependencies or change the architecture without justification.

## 3. Architecture and Code Organisation

Keep the codebase logically organised.

- `app/`: Routes, pages and layouts.
- `components/`: Reusable UI components, organised by feature where appropriate.
- `components/ui/`: Shared UI primitives such as buttons, inputs and cards.
- `lib/`: Shared utilities, helpers and API clients.
- `services/`: External integrations and business logic.
- `types/`: Shared TypeScript types.

These are guidelines, not mandatory folders. Use the simplest structure appropriate to the project.

Additional principles:
- Keep page components focused on composing the interface.
- Separate presentation, business logic and data-fetching responsibilities.
- Keep related functionality together.
- Avoid excessively large components and deeply nested JSX.
- Avoid creating unnecessary abstractions or files.

## 4. React and Next.js

- Follow the installed version's documentation and conventions.
- Prefer React Server Components by default.
- Only use `"use client"` when client-side interactivity or browser functionality requires it.
- Keep client components as small as reasonably possible.
- Prefer server-side data fetching where appropriate.
- Avoid unnecessary `useEffect` hooks.
- Use appropriate loading, error and empty states.
- Use Next.js built-in functionality where suitable rather than recreating it.
- Avoid unnecessary re-renders and expensive computations.
- Use semantic HTML and accessible interactive elements.

## 5. TypeScript

- Use TypeScript throughout the application.
- Avoid `any`. Use `unknown` when appropriate and narrow types safely.
- Define clear interfaces and types for shared data structures.
- Avoid duplicating type definitions.
- Explicitly handle potentially null or undefined values.
- Type API requests and responses.
- Avoid using type assertions simply to bypass compiler errors.

## 6. Styling and Component Design

### Styling approach

Use Tailwind CSS as the primary styling solution.

- Use Tailwind for layout, spacing, typography, colours, borders, responsive behaviour and interactive states.
- Avoid repeating extensive Tailwind class strings across components.
- Do not create separate CSS files for styling that can be expressed simply using Tailwind.
- Keep component-specific Tailwind classes inside the component that owns the styling.

### Reusable components

- Create reusable React components for repeated UI patterns, such as buttons, inputs, cards, modals and navigation elements.
- Use component props and variants to support different appearances and behaviours.
- Avoid duplicating entire components when existing components can be extended.
- Avoid creating abstractions for elements that are only used once unless there is a clear benefit.
- Consider the impact on all usages when modifying shared components.

### CSS files

- Use CSS Modules (`.module.css`) for complex component-specific styling, custom animations or selectors that are cumbersome in Tailwind.
- Reserve `globals.css` for global resets, fonts, design tokens and genuinely global styles.
- Avoid large global stylesheets containing component-specific styling.
- Avoid inline styles unless values are genuinely dynamic.
- Avoid unnecessary arbitrary Tailwind values and `!important`.

### Design consistency

- Maintain consistent colours, typography, spacing and border-radius values.
- Reuse existing design tokens and UI components.
- Ensure responsive behaviour across mobile, tablet and desktop.
- Include appropriate hover, focus, active, disabled and loading states.
- Prioritise usability, accessibility and visual consistency.
- Avoid generic AI-generated design patterns and unnecessary decoration.

## 7. Backend, APIs and AI Integration

- Keep business logic and external service integrations separate from UI components.
- Use server-side functionality for operations involving API keys or sensitive information.
- Keep API endpoints focused on specific responsibilities.
- Validate incoming data and AI-generated structured responses.
- Define clear input and output structures.
- Handle API errors, timeouts, rate limits and unexpected responses.
- Keep external provider integrations isolated so they can be changed without rewriting application logic.
- Avoid unnecessary network requests and repeated AI calls.
- Never expose API keys or secrets in frontend code.
- Use environment variables for sensitive configuration.
- Do not assume AI-generated content is always accurate or correctly structured.

Only introduce a separate Python backend when its capabilities provide a meaningful advantage over Next.js server-side functionality.

## 8. Error Handling and Testing

- Handle errors explicitly rather than silently swallowing them.
- Provide understandable error messages to users.
- Consider loading, success, empty and failure states for every feature.
- Validate user inputs and external API responses.
- Test important business logic, API integrations and user interactions.
- Run relevant TypeScript checks, linting and tests after significant changes.
- Fix errors introduced by changes.
- Do not claim something has been tested unless it has actually been tested.

## 9. AI Coding Agent Workflow

### Before implementation

- Understand the existing codebase before making changes.
- Read relevant documentation, particularly for unfamiliar or version-specific APIs.
- Identify existing functionality and components that can be reused.
- Consider the architecture and potential edge cases before implementing substantial features.
- For complex tasks, briefly outline the proposed approach before coding.
- For straightforward tasks, implement directly without unnecessary planning.

### During implementation

- Make focused, incremental changes.
- Follow existing project conventions.
- Avoid rewriting unrelated functionality.
- Do not introduce unnecessary dependencies.
- Ask questions when important requirements are ambiguous.
- Explain significant architectural decisions and trade-offs.

### After implementation

- Review the changes.
- Check for TypeScript, linting and build errors where appropriate.
- Run relevant tests.
- Check that existing functionality has not been broken.
- Remove unused imports and obsolete code.
- Report what was implemented, important files changed, checks performed and any outstanding issues.

## 10. Engineering Judgement

These guidelines should inform decisions, not encourage rigid or unnecessary implementation.

When choosing between approaches:
- Prefer established, well-supported patterns.
- Consider maintainability, complexity and future flexibility.
- Explain meaningful trade-offs.
- Choose the simplest approach that properly solves the problem.

The objective is to build a reliable, understandable and maintainable application, not merely code that works once.