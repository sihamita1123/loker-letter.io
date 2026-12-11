# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- High-school students who receive a physical locker letter, scan its QR code, and use the site to create an account, complete monthly activities, earn points, and request rewards.
- Student volunteers and staff who coordinate letter distribution, document service hours, and fulfill rewards.
- Project leads who manage schools, program settings, and oversight.

## Product Purpose

Locker Letters combines encouraging physical letters with a small digital participation portal. It exists to support student well-being, inclusion, and volunteer leadership. Success means students can participate with little friction and volunteers/staff can operate the program without technical expertise.

## Positioning

The program connects a personal, multilingual physical letter delivered to a student's locker with a lightweight monthly digital activity and recognition loop; it is not a general-purpose learning or school-management platform.

## Operating Context

- Students commonly enter through a QR code on a printed letter, so the web experience must work well on phones as well as desktop devices.
- The program operates around monthly letters, goals, stories, riddles, feedback, reward thresholds, and volunteer distribution.
- The current implementation is nine static HTML pages with shared CSS/JavaScript and a direct Supabase backend; there is no build system or server application in the repository.
- The confirmed redesign scope is all nine pages plus UX repairs, while preserving the product, static stack, Supabase architecture, and existing functionality.

## Capabilities and Constraints

- Student account creation and login, monthly goals/achievements, story and riddle points, feedback, progress display, and rewards.
- Volunteer distribution views, service-hour recording, and reward fulfillment.
- Project-lead settings for schools and the volunteer panel.
- Multiple languages and schools are product requirements represented in the current UI/schema.
- Several existing workflows and security controls are incomplete or inconsistent; visual work must not present them as production-safe or introduce service-role credentials into the browser.
- Preserve the no-build static HTML/CSS/JavaScript approach and current page URLs.

## Brand Commitments

- Name: Locker Letters / Locker Letters Initiative.
- The user requested a design similar to anthropic.com (not an exact copy): warm cream paper, warm ink text, one clay accent, serif headlines, pill controls, and generous editorial spacing, with clean icons.
- The experience should feel friendly and appropriate for a school community rather than corporate or overly technical.

## Evidence on Hand

- Existing product copy and workflows in `public/`, `README.md`, and `docs/QUICKSTART.md`.
- The current QR treatment is a placeholder; there is no real QR image or image library in the repository.
- No verified testimonials, student counts, outcome statistics, or other impact evidence is available; do not invent such proof.

## Product Principles

- Make the physical-to-digital journey immediately understandable.
- Minimize friction for students using a phone or shared school device.
- Keep student, volunteer, and project-lead tasks clearly separated and easy to scan.
- Use encouraging, plain language and avoid unsupported claims.
- Treat student privacy and safety as requirements, even while existing implementation repairs remain necessary.

## Accessibility & Inclusion

- Mobile-responsive behavior and support for students' preferred languages are established product needs.
- Interactive controls must remain keyboard-accessible and readable across light and dark themes.
