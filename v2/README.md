# FEB UGM Modern UI V2 — immersive static preview

Original FEB-inspired interface, designed to test the cinematic experience without replacing V1. This is an unofficial design prototype, not the official FEB UGM site. All inherited program claims, rankings, tuition, and dates must be independently validated before institutional publication.

## Features
- Four original AI-generated illustrative campus/learning/leadership/graduation scenes with a 20.8-second total cycle, synchronized bilingual headline, crossfades, subtle camera motion, chapter selection, pause/resume, off-screen pause and reduced-motion support. This montage is animated still imagery, not documentary footage. Scroll-linked layer motion, image mask reveal and staggered content entrances. Legacy video files are retained but no longer loaded.
- Responsive mega navigation, seven profile switches, bilingual interface, program filter and up-to-three comparator inherited from V1.
- Three-question program advisor using deterministic filtering, not eligibility decisions.
- Editorial introduction and original campus explorer. Existing event/admissions examples are retained as demo data.
- Demo forms do not collect contact information or send email. Use official FEB and UM UGM links for real enquiries and admissions.

## WordPress
This is a static design preview, not an installable PHP plugin. The `data-wp-block` map identifies hero, editorial story, advisor, rankings, finder, departments, campus, admissions, and events modules. Production integration should register Gutenberg blocks, scope styles, use WP posts/query and validated data, and integrate real forms separately. The theme may require a companion theme/header template.

## Auditing
`node v2/tests/logic.test.cjs` tests 315 filter combinations and comparator behavior. `v2/tests/browser.test.cjs` is an independent browser test script requiring Playwright, Chromium and a local HTTP server on port 8765. No tests or dependencies are necessary to view the website.
