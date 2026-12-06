# Reading analytics

Post pages send these custom events to the existing self-hosted Umami site. The browser sends no selected text, keystrokes, account ID, or new persistent identifier. Tracking runs only on `blog.endoftime.works` and only when the Umami script loads.

| Event | Data | What it means |
| --- | --- | --- |
| `read-scroll` | `percent` | The reading line, 80% down the viewport, reached 10, 25, 50, 75, 90, or 100% of the article body. Each threshold fires once. Jumping to the end crosses all thresholds. |
| `read-end-reached` | `activeSeconds` | The reading line reached the end of the article body. This is **not** proof of reading the whole article. |
| `read-heading` | `section` | An H2 or H3 heading entered the viewport. Each heading fires once per page load. |
| `read-section-time` | `section`, `seconds` | Active time attributed to the section under a line 40% down the viewport. Sent in chunks of about 15 seconds and when leaving the section. Sum `seconds` for a section to estimate active attention. |
| `read-section-pass` | `section`, `activeSeconds`, `words`, `pass`, `pace` | One continuous pass through a section. The `intro` section covers the text before the first H2. `words` is the approximate word count of that section. `pace` is `quick` below 5 active seconds per 100 words, `middle` from 5 to under 15, and `sustained` above that. These are rough time bands, not reading diagnoses. |
| `read-section-return` | `section`, `pass` | The reader returned to a section during this page load. A tab becoming active again can also start a new pass. |
| `read-time` | `minutes` | Active reading crossed 1, 5, 10, 20, 30, 45, 60, 90, or 120 minutes. Each milestone fires once. |
| `read-active` | `seconds` | Incremental active time, normally in 30-second chunks and with a final remainder on tab hide or exit. Sum these rather than summing cumulative summaries. |
| `read-pause` / `read-resume` | `reason`, `seconds` on resume | The tab became hidden or unfocused, or there was no scroll, key, touch, or pointer input for 60 seconds. The resume event reports the gap. |
| `read-summary` | `activeSeconds`, `maxScroll`, `headingsReached`, `pausedSeconds` | Cumulative snapshot when the tab hides or the page exits. A visit can have multiple summaries; do **not** sum their values. |

In Umami, open the site's **Events** page and use the **Properties** tab to inspect `section`, `pace`, `seconds`, and other event data. Filter the site to the post URL when comparing a particular article. Compare `read-heading` counts with post page views to find sections people reach less often; then inspect `read-section-pass` and `read-section-time` for sections people move through quickly. Do not compare raw section seconds without accounting for section length.

This is an approximation: visible text is not necessarily read; focus and recent input are imperfect signs of attention; brief visits, blocked JavaScript, rapid navigation, offline requests, and exit events that fail to send can leave gaps. Events are batched every 15–30 seconds to limit the amount lost on abrupt exits. Umami's built-in visit duration remains a different site-level metric.
