# Test report, version 7.0.1

Run on 31 December 2026 against the built file, in headless Chromium unless stated.

| Test | Result |
|---|---|
| Unit tests (`unit.test.js`, `flavour.test.js`) | 45 passed, 0 failed |
| Reference comparisons with NumPy and SciPy (`reference.py`) | 9,670 compared, 0 failures |
| Lab checks (`labs.js`) | 144 passed |
| 98 routes at 320, 360, 768, 1366 and 1920 px (`all.js`) | no errors, no sideways scroll, no network requests |
| Every control (`every.js`) | 911 buttons, 104 sliders, 81 menus exercised; no broken links, no errors |
| Button readability (`readable.js`) | 1,822 presses, 0 unreadable |
| Settings kept across theme changes (`keeps.js`) | 0 problems |
| Accessibility, axe-core, both themes (`ax.js`) | one known false positive (knowledge map skip links) |
| WebKitGTK 2.52.6 (`webkit.py`) | 98 routes at 447 and 1366 px, 0 problems (its window would not go down to phone width) |
| Deep links, back, forward, refresh, theme, filters, search, reduced motion, no-WebGL fallback | passed (one-off browser script) |
| Bookmarks and recent pages | passed (one-off browser script) |
| Animations viewed on screen, dark, light and phone width | done by eye |
| Lighthouse 12, mobile, local server | accessibility 100, best practices 100, SEO 100, performance 67 to 68 with software 3D (85 to 89 with 3D switched off); first paint 1.4 s |

**Not run:** real phones, real Safari, Firefox, screen readers, performance or memory profiling on weak hardware, independent scientific review.
