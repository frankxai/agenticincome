import type { Review } from './types.ts'

/**
 * Real output for this website on 22 December 2026, with the reading step on, before we fixed what it found.
 * The words are the review's own. The pictures were cropped, `fixed` was added by hand, and the list of
 * checks that did not fit into the time was left out.
 */
export const example: Review = {
  "site": "www.agenticincome.ai",
  "date": "2026-12-22",
  "seconds": 182,
  "pages": [
    "/",
    "/offers/agent-team-pro",
    "/workbench/offer-brief"
  ],
  "fixes": [
    {
      "title": "Waitlist is closed, but visitors are still told to join it",
      "why": "The Agent Team Pro page says \"Join the waitlist\" and mentions requesting access, but the home page says the waitlist is closed and has no form. With checkout also closed, an interested buyer has no way to leave their details.",
      "fix": "Reopen the waitlist with a working form and link it from each closed product. Until then, remove the invitations to join or request access and offer another contact route.",
      "stops": 3,
      "basis": "read",
      "where": "/offers/agent-team-pro, on a phone",
      "evidence": "\"Join the waitlist\" against \"The waitlist is closed right now.\"",
      "places": 1,
      "picture": {
        "src": "/site-review/example-1.webp",
        "width": 390,
        "height": 460,
        "mark": {
          "x": 48,
          "y": 200,
          "w": 294,
          "h": 60
        }
      },
      "fixed": "The page no longer invites anyone to a waitlist. It says that nothing can be bought or reserved yet, and offers the free Starter Kit."
    },
    {
      "title": "Blueprint is shown as both on sale and closed",
      "why": "The build path says the catalog permits sale of the Agentic Income Blueprint, but its product card says checkout is closed. A buyer cannot tell whether they can buy it.",
      "fix": "Show one status for the Blueprint in both places, taken from the same catalog value.",
      "stops": 2,
      "basis": "read",
      "where": "Home page, on a phone",
      "evidence": "\"Agentic Income Blueprint\" against \"PREVIEW · CHECKOUT CLOSED\"",
      "places": 1,
      "picture": {
        "src": "/site-review/example-2.webp",
        "width": 390,
        "height": 460,
        "mark": {
          "x": 170,
          "y": 211,
          "w": 172,
          "h": 38
        }
      },
      "fixed": "The home page now says which products passed our own check. It no longer calls them on sale."
    },
    {
      "title": "Agent Team Pro lists three different sets of roles",
      "why": "The introduction names three roles, \"What you get\" names four including a copy auditor, and the specification lists five including Planner and Editorial Reviewer. A buyer cannot tell what $129 includes.",
      "fix": "Use the same list of role profiles, with the same names, in all three places.",
      "stops": 2,
      "basis": "read",
      "where": "/offers/agent-team-pro, on a phone",
      "evidence": "\"Role profiles for scout, builder, copy auditor, and reviewer\" against \"(5 Role Profiles):** Planner, Builder, Independent Reviewer, Research Scout, and Editorial Reviewer\" against \"scout, builder, and independent-reviewer roles\"",
      "places": 1,
      "picture": {
        "src": "/site-review/example-3.webp",
        "width": 390,
        "height": 460,
        "mark": {
          "x": 16,
          "y": 193,
          "w": 358,
          "h": 74
        }
      },
      "fixed": "All three places name the same five roles, taken from the product specification."
    }
  ],
  "more": [
    "Implementation Sprint invitation has nothing to click",
    "First screen does not say who the service is for",
    "Offer brief rejects a normally typed web address",
    "Body text is small",
    "Lines of text are very long",
    "The audit script appears under two different file names"
  ],
  "tried": 11,
  "read": "yes",
  "notChecked": []
}
