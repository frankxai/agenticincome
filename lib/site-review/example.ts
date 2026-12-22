import type { Review } from './types.ts'

/**
 * Real output of this review, with the reading step on, for a painting course that does not exist.
 * The site was made for testing and holds planted problems. Only the pictures were cropped.
 */
export const example: Review = {
  "site": "example",
  "date": "2026-12-22",
  "seconds": 47,
  "pages": [
    "/"
  ],
  "fixes": [
    {
      "title": "A window opens that is too tall for a phone and does not scroll",
      "why": "The button at its end cannot be reached, so the visitor cannot finish.",
      "fix": "Let the window scroll: give it a maximum height of the screen and overflow-y: auto.",
      "stops": 3,
      "basis": "measured",
      "where": "Home page, on a phone",
      "evidence": "opened \"Enrol\" on a phone: it is taller than the screen and does not scroll, so \"Enrol\" cannot be reached",
      "places": 1,
      "picture": {
        "src": "/site-review/example-1.webp",
        "width": 390,
        "height": 664
      }
    },
    {
      "title": "Course is for total beginners, but the FAQ turns them away",
      "why": "The top of the page says the course is for people who have never held a brush. \"Is this the right course for me?\" says you should already manage a flat wash and take an introductory class first, so a beginner is likely to leave.",
      "fix": "Decide who the course is for and make both texts say it. Week 1 teaches flat washes, so the FAQ answer looks like the wrong one.",
      "stops": 3,
      "basis": "tried",
      "where": "Home page, on a phone",
      "evidence": "\"You should already be comfortable laying a flat wash and mixing from a small palette. If those are new to you, take an introductory class first.\" against \"for people who have never held a brush\". Tried: pressed \"Is this the right course for me?\" on a phone. Result: showed \"First Washes picks up where a beginners' cla…",
      "places": 1,
      "picture": {
        "src": "/site-review/example-2.webp",
        "width": 390,
        "height": 460,
        "mark": {
          "x": 24,
          "y": 147,
          "w": 342,
          "h": 165
        }
      }
    },
    {
      "title": "No course start date anywhere",
      "why": "A visitor is asked to pay €140 without knowing when the six weeks begin, whether places are left in the group of 40, or whether a posted kit will arrive in time.",
      "fix": "Show the next start date and the last day to enrol next to the price and in the enrolment form. Say when the kit is posted.",
      "stops": 3,
      "basis": "read",
      "where": "Home page, on a phone",
      "evidence": "\"All six weeks, with personal feedback\"",
      "places": 1,
      "picture": {
        "src": "/site-review/example-3.webp",
        "width": 390,
        "height": 460,
        "mark": {
          "x": 48,
          "y": 214,
          "w": 294,
          "h": 31
        }
      }
    }
  ],
  "more": [
    "No explanation of how lessons work or how long they take",
    "Enrolment form offers only EU countries, without warning",
    "Materials list does not give the paper size"
  ],
  "tried": 5,
  "read": "yes",
  "notChecked": [
    "interaction delay (INP), login, checkout: not measured; forms, menus and dialogs are tried in the reading pass, with nothing sent"
  ]
}
