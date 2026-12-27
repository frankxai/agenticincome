# Comparison Maintenance Desk

A draft for technical publishers who repeat a vendor recommendation in several places. One changed term can leave a pricing table, an onboarding guide and an email sequence telling different stories.

## A pilot someone can run today

Run `node review.mjs sample.json 2026-12-21` with Node 24.2 or later. Open the two affected publications, check each passage against the same primary source, correct or withdraw it and keep the previous record. Replace the sample with a local copy containing your own work. Do not commit buyer data. Keep evidence in a directory you control. Run `node --test review.test.mjs` to check the examples.

One source has a unique ID, a current revision label you assign when you inspect it, and an ISO review date. Give each passage a publication location, the wording you actually printed, the source ID and the revision you used. If a source disappears, remove it from the current source list and preserve the history separately. The report holds all dependent passages. A future review date is a reminder, never evidence of accuracy. Recheck after a vendor announcement even if the review date is months away.

## Why this follows the two packs

Blueprint users produce a comparison and Claims Guard users record an editorial decision. Both face a new task after publication. An old claim can survive at a working URL. [Geniuslink](https://geniuslink.com/blog/guide-to-fix-broken-affiliate-links/) describes changing one destination everywhere, and [Google](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews) recommends original measurements and supporting evidence. Both pages were consulted on 21 December 2026. They support the problem hypothesis. Willingness to pay remains unknown.

The proposed product would connect a changed source to exact published passages, retain a dated correction history and issue a handoff for a human editor. The prototype only identifies passages. It reads a file locally. There are no scheduled checks, publishing rights, accounts, remote calls or price commitments.

## Decision rule

Recruit five publishers who already maintain at least three comparison pages. Ask each to bring one dated change. Have them locate all affected passages unaided and then repeat with a second equivalent change using the file. Record omissions and time, alternating the order between participants. Continue only if three independently find a missed passage and two return with a second change within 30 days. Otherwise offer this worksheet as a bonus. These are proposed thresholds. No invitations have been sent.
