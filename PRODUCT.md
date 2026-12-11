# Product

<!-- impeccable:product-schema 1 -->

<!-- Written by `impeccable init` from SKILL.md, the content files and the
     code, without an interview. Lines marked (inferred) are a reading of
     the repo, not something a maintainer confirmed. SKILL.md remains the
     design authority for the main site. -->

## Platform

web

## Users

- **Students at Rancho San Joaquin Middle School**, about twelve, mostly on school Chromebooks and often on phones, many of them reading English as a second language. They check in at meetings, look up tryouts, and play club activities in class.
- **Parents**, in English, Chinese and Korean, reading about tryouts and the program.
- **Coaches and student officers**, who run meetings from a Google Sheet and edit the site's content files. Anyone maintaining it in two years may never have seen the code.

## Product Purpose

The website of Rancho MATHCOUNTS (mc.uhsmathclub.org), a weekly after-school math enrichment program: a home page, tryouts, resources, a check-in page at `/hello` backed by a Google Apps Script web app and a Google Sheet, and self-contained activities such as the escape room at `/cheese`. Success is a student checking in, or finishing an activity, quickly and without help, and a parent finding the answer to their question in their own language.

## Positioning

A school club site run by students and one teacher. It reads like a well-set printed program, not a product page, and it is built to stay simple enough to edit by hand.

## Operating Context

- Meetings happen in a classroom (room B6). A coach puts a day code on the whiteboard or the projector, and students check in on school Chromebooks or phones.
- Activities like the escape room run during FLEX time: groups of 2 or 3 share one Chromebook, the teacher shows a projector page, and groups report their time and finish code back through the check-in page.
- The site is static, built by `build.py` and published on GitHub Pages. The check-in depends on a Google Apps Script web app; school networks and district Google Workspace settings can block that.

## Capabilities and Constraints

- English, Chinese and Korean on every page except the English-only resources page and the activities (inferred for the activities).
- No accounts and no database beyond the Google Sheet. Activities save progress in the browser only.
- The day announcement in `Dashboard!C1` can ask students questions whose answers land in sheet columns.
- No build-time framework: Python, Jinja templates, plain CSS and JavaScript.

## Brand Commitments

- Club name "Rancho MATHCOUNTS"; logo is a navy circle with one continuous gold stroke.
- Voice: a coach talking to a student, plain, warm, specific. The escape room's copy is the maintainer's own casual voice (lowercase texts from Brandon C., jokes) and should stay that way.
- Every user-facing string longer than two words on the main site needs maintainer approval, in all three languages (from SKILL.md).

## Evidence on Hand

- Real photographs in `assets/`, real copy in `content/`.
- No testimonials, statistics or results beyond what `content/home.yml` already states; do not invent any.

## Product Principles

1. Legibility and longevity over cleverness: a page that loads in one request and can be edited by someone new.
2. Internationalization is structural, never bolted on.
3. Nothing a student sees should need an adult to explain it.
4. Fail soft: a coach's typo shows up on the page rather than breaking it.

## Accessibility & Inclusion

WCAG AA as the floor: visible focus, keyboard operation, touch targets of 44px, errors announced politely, no meaning carried by colour alone (from SKILL.md).
