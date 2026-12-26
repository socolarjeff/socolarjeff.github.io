// Project logos, gallery image paths, dimensions and captions.
// Paths are relative to index.html.

const projectLogos = {
  "squishy": "assets/squishyverse/logo.webp",
  "isa": "assets/one-isa-run/logo.webp",
  "opisina": "assets/the-opisina/logo.webp",
  "kommune": "assets/kommune-tiger/logo.webp"
};

const workAssets = {
  "01-creator-hub-redacted": {
    "src": "assets/squishyverse/creator-hub-redacted.webp",
    "w": 2048,
    "h": 1442,
    "title": "Creator Hub",
    "caption": "Actual Notion creator database; identifying fields redacted."
  },
  "01-executive-dashboard-redacted": {
    "src": "assets/squishyverse/executive-dashboard-redacted.webp",
    "w": 2048,
    "h": 1579,
    "title": "Executive Dashboard",
    "caption": "Partnership and pipeline visibility."
  },
  "01-engagement-and-shipment-tracker-redacted": {
    "src": "assets/squishyverse/engagement-and-shipment-tracker-redacted.webp",
    "w": 2048,
    "h": 1568,
    "title": "Engagement and shipment tracking",
    "caption": "Weekly content, engagement statuses and product deliveries."
  },
  "01-creator-records-by-market": {
    "src": "assets/squishyverse/creator-records-by-market.webp",
    "w": 1168,
    "h": 652,
    "title": "Creator records by market",
    "caption": "Historical identified-creator snapshot."
  },
  "01-creator-records-by-deal-type": {
    "src": "assets/squishyverse/creator-records-by-deal-type.webp",
    "w": 1468,
    "h": 1150,
    "title": "Collaboration classifications",
    "caption": "Creator pipeline breakdown by market and partnership type. Historical tracking snapshot."
  },
  "02-internal-presentation-cover": {
    "src": "assets/kommune-tiger/internal-presentation-cover.webp",
    "w": 1920,
    "h": 1080,
    "title": "Management presentation",
    "caption": "Original sales and planning deck cover."
  },
  "02-bootcamp-proposal-section-cover": {
    "src": "assets/kommune-tiger/bootcamp-proposal-section-cover.webp",
    "w": 1920,
    "h": 1080,
    "title": "Bootcamp proposal section",
    "caption": "Original internal planning presentation."
  },
  "02-bootcamp-proposal-mechanics-excerpt": {
    "src": "assets/kommune-tiger/bootcamp-proposal-mechanics-excerpt.webp",
    "w": 1920,
    "h": 550,
    "title": "Proposed mechanics",
    "caption": "Selected excerpt; confidential commercial details excluded."
  },
  "02-bootcamp-proposal-purpose": {
    "src": "assets/kommune-tiger/bootcamp-proposal-purpose.webp",
    "w": 1920,
    "h": 1080,
    "title": "Proposed program purpose",
    "caption": "Original planning excerpt; not a claim of achieved results."
  },
  "02-bootcamp-published-promo": {
    "src": "assets/kommune-tiger/bootcamp-published-promo.webp",
    "w": 1253,
    "h": 1245,
    "title": "Published bootcamp promotion",
    "caption": "Campaign promotional material from Kommune & Tiger; shown as campaign context, not solely my design."
  },
  "02-membership-flyer": {
    "src": "assets/kommune-tiger/membership-flyer.webp",
    "w": 733,
    "h": 1061,
    "title": "Membership flyer",
    "caption": "Print collateral designed for the club."
  },
  "03-more-than-just-a-run": {
    "src": "assets/one-isa-run/more-than-just-a-run.webp",
    "w": 1080,
    "h": 1350,
    "title": "More Than Just a Run",
    "caption": "Campaign purpose and beneficiary announcement."
  },
  "03-registration-extension": {
    "src": "assets/one-isa-run/registration-extension.webp",
    "w": 912,
    "h": 1132,
    "title": "Registration extension",
    "caption": "Updated registration announcement."
  },
  "03-10km-race-route": {
    "src": "assets/one-isa-run/10km-race-route.webp",
    "w": 1080,
    "h": 1350,
    "title": "10K route graphic",
    "caption": "Participant information; organizers supplied the race details."
  },
  "03-race-kit-claiming-announcement": {
    "src": "assets/one-isa-run/race-kit-claiming-announcement.webp",
    "w": 906,
    "h": 1132,
    "title": "Race-kit claiming announcement",
    "caption": "Final campaign communication."
  },
  "03-race-bib-1km": {
    "src": "assets/one-isa-run/race-bib-1km.webp",
    "w": 2000,
    "h": 1294,
    "title": "1K race bib",
    "caption": "Original print template."
  },
  "03-race-bib-3km": {
    "src": "assets/one-isa-run/race-bib-3km.webp",
    "w": 2000,
    "h": 1294,
    "title": "3K race bib",
    "caption": "Original print template."
  },
  "03-race-bib-5km": {
    "src": "assets/one-isa-run/race-bib-5km.webp",
    "w": 2000,
    "h": 1294,
    "title": "5K race bib",
    "caption": "Original print template."
  },
  "03-race-bib-10km": {
    "src": "assets/one-isa-run/race-bib-10km.webp",
    "w": 2000,
    "h": 1294,
    "title": "10K race bib",
    "caption": "Original print template."
  },
  "03-installed-race-arch": {
    "src": "assets/one-isa-run/installed-race-arch.webp",
    "w": 2048,
    "h": 1365,
    "title": "Race arch in place",
    "caption": "ONE ISA RUN 2026 event photograph; original watermark retained."
  },
  "03-installed-photo-wall": {
    "src": "assets/one-isa-run/installed-photo-wall.webp",
    "w": 2048,
    "h": 1365,
    "title": "Event photo wall",
    "caption": "ONE ISA RUN 2026 event photograph; original watermark retained."
  },
  "03-race-day-cover": {
    "src": "assets/one-isa-run/race-day-cover.webp",
    "w": 2048,
    "h": 1365,
    "title": "The race in motion",
    "caption": "Official race-day photography; visual evidence of the campaign in use."
  },
  "04-instagram-relaunch-creative": {
    "src": "assets/the-opisina/instagram-relaunch-creative.webp",
    "w": 1129,
    "h": 1406,
    "title": "Instagram relaunch creative",
    "caption": "Published creative."
  },
  "04-website-homepage": {
    "src": "assets/the-opisina/website-homepage.webp",
    "w": 2048,
    "h": 1052,
    "title": "Homepage",
    "caption": "Webflow build preview; not a live website."
  },
  "04-website-industry-research": {
    "src": "assets/the-opisina/website-industry-research.webp",
    "w": 2048,
    "h": 1053,
    "title": "Industry research",
    "caption": "Published third-party industry research, not agency campaign results."
  },
  "04-website-services": {
    "src": "assets/the-opisina/website-services.webp",
    "w": 2048,
    "h": 1052,
    "title": "Services",
    "caption": "Creator partnership offerings."
  },
  "04-website-our-work": {
    "src": "assets/the-opisina/website-our-work.webp",
    "w": 2048,
    "h": 1053,
    "title": "Selected work",
    "caption": "The agency’s project presentation."
  },
  "04-website-creator-recruitment": {
    "src": "assets/the-opisina/website-creator-recruitment.webp",
    "w": 2048,
    "h": 1055,
    "title": "Creator recruitment",
    "caption": "Creator and brand pathways."
  },
  "04-website-about-faq": {
    "src": "assets/the-opisina/website-about-faq.webp",
    "w": 2048,
    "h": 1053,
    "title": "About and FAQs",
    "caption": "Agency context and common questions."
  },
  "04-website-contact": {
    "src": "assets/the-opisina/website-contact.webp",
    "w": 2048,
    "h": 1055,
    "title": "Contact",
    "caption": "Closing call to action."
  },
  "04-asana-command-center-redacted": {
    "src": "assets/the-opisina/asana-command-center-redacted.webp",
    "w": 1699,
    "h": 1081,
    "title": "Asana Command Center",
    "caption": "Implemented internal workflow; personal details redacted."
  },
  "04-published-creator-network-form": {
    "src": "assets/the-opisina/published-creator-network-form.webp",
    "w": 862,
    "h": 1056,
    "title": "Creator network intake",
    "caption": "Published form, with no response records displayed."
  },
  "04-client-portal-prototype-demo-redacted": {
    "src": "assets/the-opisina/client-portal-prototype-demo-redacted.webp",
    "w": 2024,
    "h": 944,
    "title": "Client portal prototype",
    "caption": "Prototype with demonstration data only."
  }
};

const caseMarks = {
  "kommune": "assets/kommune-tiger/case-logo.webp",
  "opisina": "assets/the-opisina/case-logo.webp"
};
