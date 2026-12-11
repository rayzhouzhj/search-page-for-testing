import type { BugId } from "@/lib/bug-flags";

/**
 * The interviewer's answer key: one entry per planted bug, plus the
 * Part 2 roleplay script and grading rubric. Shown at /answer-key
 * (protected by ADMIN_TOKEN — see .env.example).
 */

export interface AnswerKeyEntry {
  id: BugId;
  label: string;
  severity: "Critical" | "High" | "Medium";
  layer: "client" | "server" | "both";
  requirement: string;
  symptom: string;
  repro: string[];
  rootCause: string;
  fix: string;
}

export const ANSWER_KEY: AnswerKeyEntry[] = [
  {
    id: "firefox-block",
    label: "Page silently broken on Firefox",
    severity: "Critical",
    layer: "client",
    requirement: "The search page will be widely used by users in different platforms",
    symptom:
      "In Firefox the article list never loads and clicking Search does nothing — with no error message.",
    repro: [
      "Open /search in Firefox (any recent version).",
      "Expected: the article list loads. Actual: the page stays blank below the search bar.",
      "Type a keyword and click the search icon. Actual: nothing happens.",
      "DevTools → Network: no request is fired at all (silent failure).",
    ],
    rootCause:
      "All data loading and search handling are gated behind a user-agent sniff that rejects Firefox. Any gate like this fails the 'all platforms' requirement, and the failure is silent.",
    fix: "Remove the user-agent check and rely on standard, cross-browser APIs; add cross-browser coverage to the test plan.",
  },
  {
    id: "digit-mangling",
    label: "Digits in search keywords are replaced with asterisks",
    severity: "Critical",
    layer: "client",
    requirement: "User should be able to search by article title or summary",
    symptom:
      "Any search containing digits returns no results even though matching articles are visible on the page. This is the Part 2 user-reported issue.",
    repro: [
      "Search '2027' → 'No results for “2027”' — the message looks legitimate, so the page itself gives nothing away.",
      "The URL reads ?keywords=**** — the first visible clue that the input was transformed before it was searched.",
      "DevTools → Network → the request payload is {\"keywords\":\"****\"}, while calling the API directly with \"2027\" returns matching articles. This isolates the defect to the client.",
    ],
    rootCause:
      "The client transforms the keyword before sending it: every digit is replaced with '*' (keywords.replace(/[0-9]/g, '*')).",
    fix: "Send the raw keyword. Sanitising input is reasonable, but destroying meaningful characters is not — and any transformation must be visible to the user.",
  },
  {
    id: "title-only",
    label: "Summary is excluded from search",
    severity: "High",
    layer: "server",
    requirement: "User should be able to search by article title or summary",
    symptom: "Keywords that appear only in article summaries return no results.",
    repro: [
      "Search 'supremacy' — the phrase appears in the fencing coach article's summary but not in any title → no results.",
      "Search 'Olympic' — appears in a title → 1 result.",
      "GET /api/search?keywords=supremacy confirms the server-side behavior.",
    ],
    rootCause:
      "The server-side filter matches article.title only; the summary is never searched.",
    fix: "Match against title and summary (case-insensitive).",
  },
  {
    id: "xss",
    label: "Reflected XSS — API echoes search input, client renders it raw",
    severity: "Critical",
    layer: "both",
    requirement: "Security / input handling",
    symptom:
      "HTML typed into the search box executes when the no-results message renders the query back. Nothing fires during normal use.",
    repro: [
      "In the search box type <img src=x onerror=alert('XSS')> and click the search button → the alert fires.",
      "Probe the API directly — the reflection is visible without the UI: POST /api/search with {\"keywords\": \"<img src=x onerror=alert('XSS')>\"} returns {\"articles\": [], \"query\": \"<img src=x onerror=alert('XSS')>\"} — the raw input is echoed back unsanitized.",
      "It also fires from a crafted link, e.g. /search?keywords=%3Cimg%20src%3Dx%20onerror%3Dalert('XSS')%3E — the payload is shareable.",
      "DevTools → Elements: an <img onerror> node is injected into the no-results message.",
      "Payload variants — any self-contained element with an auto-firing event works: <img src=x onerror=...>, <video src=x onerror=...>, <details open ontoggle=...>; <a href=javascript:...> fires only on click.",
      "Grading notes: <script> tags do NOT execute (innerHTML-injected scripts are ignored by the HTML spec) — a candidate who tries only <script> and gives up should be coached, not penalized for the attempt. Attribute-escape payloads (' onerror=) don't apply — the injection lands in element content, not inside an attribute.",
    ],
    rootCause:
      "Two layers fail: the client injects the search input into the no-results message as raw HTML (dangerouslySetInnerHTML — the modern equivalent of the legacy app's eval() plus string concatenation) instead of output-encoding it, and the search API reflects the raw input back in its JSON response without sanitizing it.",
    fix: "Output-encode user-derived content on the client (render as plain text — React's default), and sanitize or drop the raw reflection in API responses.",
  },
  {
    id: "no-enter-submit",
    label: "Enter key does not submit the search",
    severity: "Medium",
    layer: "client",
    requirement: "Usability across platforms",
    symptom: "Pressing Enter in the search box does nothing; only the icon button works.",
    repro: [
      "Type a keyword and press Enter → nothing happens.",
      "Click the magnifier icon → search runs.",
    ],
    rootCause:
      "The input is not inside a <form>, so there is no implicit submission; only the button's click handler is wired.",
    fix: "Wrap the input in a form with an onSubmit handler (which also improves keyboard and screen-reader behavior).",
  },
  {
    id: "fixed-width",
    label: "Fixed-width layout breaks small screens",
    severity: "High",
    layer: "client",
    requirement: "The search page will be widely used by users in different platforms",
    symptom:
      "On screens narrower than ~466px the page scrolls horizontally and content is cut off.",
    repro: [
      "DevTools → responsive mode at 375px (iPhone SE/8) width.",
      "Expected: the layout adapts. Actual: horizontal scrolling; right edge cut off.",
    ],
    rootCause:
      "The page container has a fixed min-width (466px in the legacy CSS), so it cannot shrink on phones.",
    fix: "Use a fluid, responsive container (max-width + relative units) with no min-width.",
  },
  {
    id: "infinite-scroll-hang",
    label: "Infinite scroll gets stuck and never loads more",
    severity: "High",
    layer: "both",
    requirement: "Functional / resilience",
    symptom:
      "Scrolling to load the third batch of articles leaves the page stuck on the loading indicator forever, with no error message and no way to retry.",
    repro: [
      "Open /search — the first 10 articles load.",
      "Scroll to the bottom — 10 more articles load successfully.",
      "Scroll to the bottom again — 'Loading more articles…' spins forever.",
      "DevTools → Network: the request for page 3 fails with HTTP 500. Nothing is shown to the user; only a full page reload recovers.",
    ],
    rootCause:
      "The server errors on the third page, and the client's load-more path swallows the failure without leaving the loading state — no error handling, no retry.",
    fix: "Surface load-more failures with a retry action and always reset the loading state; fix the server-side 500 and alert on it.",
  },
  {
    id: "image-stretch",
    label: "Article thumbnails are stretched out of proportion",
    severity: "Medium",
    layer: "client",
    requirement: "Design fidelity / visual quality",
    symptom:
      "Every thumbnail is horizontally elongated — people and scenes look squashed.",
    repro: [
      "Open /search and look at the article thumbnails.",
      "Expected: square 80×80 crops. Actual: wide, distorted images (DevTools: the img box is 112×80 while the source is square, and object-fit is left at its default 'fill').",
    ],
    rootCause:
      "The thumbnail is forced into a non-square box without object-fit: cover, so the image is stretched to fill the box instead of being cropped.",
    fix: "Apply object-fit: cover (crop to fit) and keep the box square, or serve correctly sized assets.",
  },
  {
    id: "date-contrast",
    label: "Timestamps nearly unreadable (contrast failure)",
    severity: "Medium",
    layer: "client",
    requirement: "Accessibility (WCAG)",
    symptom:
      "The article dates are almost invisible against the white background — unreadable for low-vision users or in bright ambient light.",
    repro: [
      "Open /search — the '10 Dec 2026 - 9:20AM' lines are extremely faint.",
      "DevTools → inspect a timestamp: the gray on white measures roughly 1.6:1 contrast; WCAG AA requires 4.5:1 for normal text. (The answer-key page itself uses accessible grays for comparison.)",
    ],
    rootCause:
      "The timestamp color token is far too light for 14px text.",
    fix: "Use a gray with at least 4.5:1 contrast against white (e.g. zinc-500).",
  },
];

export const ACCEPTABLE_EXTRA_FINDINGS: string[] = [
  "The URL is updated with the mangled query (?keywords=****), so sharing links propagates the digit bug.",
  "Thumbnails load from a third-party CDN; a failing image is a valid observation about external dependencies (a local placeholder fallback now covers it).",
  "Substring matching without relevance ranking — common words flood the results (product feedback, not a bug).",
  "No debounce on rapid consecutive searches (minor).",
];

export const PM_SCRIPT = {
  opener:
    "Hi, thanks for looking into this. A reader wrote in: 'When I search 2027 on your site I get no results, but your page is full of 2027 stories. Search works fine for other words though. I'm using Chrome on Windows.'",
  facts: [
    { q: "Exact keywords?", a: "'2027'. Also 'HK$90m' fails. 'Dune' works." },
    { q: "Which browser/OS?", a: "Chrome (latest) on Windows — but it happens in every browser they tried." },
    { q: "Since when?", a: "Started after the most recent release; before that search worked." },
    { q: "Does refreshing help?", a: "No, it fails every time." },
  ],
  expected:
    "The candidate asks clarifying questions, reproduces with '2027', checks the network payload ({\"keywords\":\"****\"}), calls the API directly to isolate the defect to the client, articulates the root cause, and writes a report with severity, environment, expected vs actual, evidence, and a suggested fix.",
};

export const RUBRIC: { area: string; lookFor: string }[] = [
  {
    area: "Clarifying questions (Part 2)",
    lookFor:
      "Asks for exact keywords, browser/OS, frequency, regression window, whether other users are affected.",
  },
  {
    area: "Bug report quality",
    lookFor:
      "Clear title, environment, minimal repro steps, expected vs actual, severity/priority, evidence, suggested fix.",
  },
  {
    area: "Troubleshooting",
    lookFor:
      "Methodical isolation: network inspection, calling the API directly, comparing browsers — pinpoints client vs server root cause.",
  },
  {
    area: "UI/UX feedback",
    lookFor:
      "Responsive behavior, keyboard/screen-reader support, loading/empty/error states, design fidelity.",
  },
  {
    area: "Communication",
    lookFor: "Prioritized summary of findings, clear articulation of impact.",
  },
];
