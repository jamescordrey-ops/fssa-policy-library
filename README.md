# Indiana FSSA Policy Library

*Unofficial reference library: not an official FSSA product.*

[![site: live](https://img.shields.io/badge/site-live-brightgreen)](https://jamescordrey-ops.github.io/fssa-medicaid-search/) ![documents: 6,209](https://img.shields.io/badge/documents-6%2C209-blue) ![corpus: g0020 · Nov 4, 2026](https://img.shields.io/badge/corpus-g0020_%C2%B7_Nov_4%2C_2026-informational) [![Built with AI](https://img.shields.io/badge/Built_with-AI-blueviolet)](#rebuilding) ![License](https://img.shields.io/badge/license-public%20records-green) ![Last commit](https://img.shields.io/github/last-commit/jamescordrey-ops/fssa-policy-library) ![Top language](https://img.shields.io/github/languages/top/jamescordrey-ops/fssa-policy-library) ![Stars](https://img.shields.io/github/stars/jamescordrey-ops/fssa-policy-library)

An Indiana search tool for FSSA, Medicaid, and Medicare policy
documents. One project with two faces, both working over the same
document corpus:

- **The website** (the pages in this repo): a fast static search
  over the document set. A search page, a policy manuals page, an
  eligibility screen, an FAQ, and one page per document. No server,
  no account, nothing to install. Open the page and search, from
  anywhere.
- **The server** ([SARA MCP](https://github.com/jamescordrey-ops/sara-mcp)):
  a Model Context Protocol plug-in that gives an AI assistant
  searchable access to the same manuals, with figures and source
  links. The earlier local question-answering prototype is kept
  under [`server/`](server/) for reference.

**Live site:**

- https://jamescordrey-ops.github.io/fssa-medicaid-search/
- The full library for offline use is a GitHub Release on this
  repo: see "Releases" (latest), or the download link in the
  site footer.

## What this is for

The rules that govern Indiana Medicaid, waiver life, and Medicare
coverage are scattered across hundreds of manuals, PDFs, and agency
pages that do not talk to each other. This tool puts the document set
in one searchable place, so questions like burial trusts, vehicle
exclusions, community spouse allowances, disaster payments, and the
5-year lookback can be checked against the actual policy text in
seconds.

## The site

- **Search** (index.html): BM25-ranked full-text search with
  stemming, synonyms, quoted-phrase, OR and -exclusion operators,
  direct manual section-number lookup, best-bet pins and figure
  answer cards for common questions, and program and topic filters
  that compose with the search text. Ranking is Indiana-first on
  near-ties, and every result shows its source link.
- **Policy Manuals** (manuals.html): the policy manuals in the
  corpus, by chapter.
- **Am I Eligible** (screen.html): rough screens for HIP, SNAP, and
  Medicaid waivers. The waiver screen is validated against a
  2,560-case determinations bank with zero failures. The screen
  never says no: unclear or over-limit results point to a
  caseworker.
- **FAQ** (faq.html): 50 expandable answers.
- **Document pages** (doc/...): one page per document, with the
  text reflowed for reading and the source link at the top.
  Documents that cannot be made readable show title, citation, and
  source link only.
- **Offline**: there is no service worker. The offline route is
  the release bundle: the full site plus local copies of the
  original source documents, linked page to file.

## Corpus v2 (Oct 23, 2026)

- **Federal regulations**: 595 Code of Federal Regulations sections and subparts as link-only entries, taken from the eCFR versioner API: Medicaid state plan and services rules (42 CFR 435, 440, 441, 447), Social Security and SSI (20 CFR 404, 416, at subpart level), SNAP (7 CFR 273), and TANF (45 CFR 260-265).
- **Medicare manuals**: the CMS Pub 100-01, 100-04, and 100-05 chapter PDFs (52 chapters), Medicare & You 2026, and the Medicare Coverage Database as link-only entries.
- **Indiana law**: all 17 articles of 460 IAC and Indiana Code Title 12 as link-only entries (405 and 470 IAC were already in the library in full text).
- **Yearly figures and neighbors**: the HHS poverty guidelines page and the 2026 Federal Register notice, the SSA 2026 COLA fact sheet, Medicaid.gov spousal impoverishment, HUD and IHCDA housing vouchers, VA Aid and Attendance, Indiana SHIP, Indiana 211, and all 15 Indiana Area Agencies on Aging.

## What's inside

**6,209 documents published** (corpus generation g0020,
November 4, 2026), from a 6,440-record corpus. The corpus also
holds 55 synthetic verified-answer records; those are baked
answers, not source documents, and the library does not publish
them. A build-time hygiene pass removes dead pages and exact
duplicates.

- **Indiana FSSA and Medicaid** - FSSA and DFR policy manuals
  (including the DFR chapter PDFs), Medicaid program and member pages,
  waiver documents, PathWays pages, and a year of IHCP provider
  bulletins
- **Medicare** (added October 18, 2026) - CMS Benefit Policy Manual
  chapters, 42 CFR Part 414, Medicare coverage determinations for
  durable medical equipment (power wheelchairs, support surfaces,
  CPAP, oxygen), and an IHCP durable medical equipment module
- **Supporting federal material** - Medicaid.gov and CMS guidance,
  including spousal impoverishment standards, and FEMA disaster
  assistance docs
- **Supporting Social Security and SNAP material** - SSI rules and the
  Understanding SSI series, the Red Book work-incentive guide, Ticket
  to Work / Choose Work beneficiary pages, appeals and representative
  payee rules (added October 12, 2026); 529 sections of SSA's POMS
  operations manual, overpayment process pages, the IRS
  difficulty-of-care guidance, and SNAP categorical-eligibility rules
  (added October 13, 2026)

## Rebuilding

The library refreshes on a weekly cycle. Every registered source
is fingerprinted against the previous cycle's baseline; changed
sources are extracted and folded into a new corpus generation.
The phase-one builder renders the site from the corpus export and
the figures registry, and a probe gate (search yardstick, figure
verification, layout and screen validations) must pass before
anything publishes. Publishes are committed and pushed here;
GitHub Pages serves the result within a few minutes. Each publish
also refreshes an archive of the original source documents and
rebuilds the offline bundle release. The figures registry only
changes with the maintainer's approval: a cycle that moves a
registered figure is held, not published.

## Limits

The documents are a snapshot refreshed weekly (corpus generation
g0020, November 4, 2026). Anything affecting benefits or
eligibility should be confirmed with a caseworker or FSSA.
