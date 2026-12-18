import GlowLayer from "../components/GlowLayer.jsx";
import useReveal from "../hooks/useReveal.js";
import RisingEmbers from "../components/RisingEmbers.jsx";
import useSanityData from "../hooks/useSanityData.js";
import { fetchEvents } from "../lib/sanity.js";
import { FALLBACK_EVENTS } from "./Events.jsx";
import { EVENTS } from "./Home.jsx";
import { EVENT_IMAGE_RULES } from "../lib/eventImages.js";
import zelleQR from "../assets/zelle-qr.png";

import { Helmet } from 'react-helmet-async';

const BUSINESS_TIERS = [
  { id: "iridium", name: "Iridium", price: "$2,000", badge: "Top Level" },
  { id: "platinum", name: "Platinum", price: "$1,500" },
  { id: "gold", name: "Gold", price: "$1,000" },
  { id: "silver", name: "Silver", price: "$750" },
];

// One row per benefit; values are in BUSINESS_TIERS order (Iridium, Platinum, Gold, Silver).
// true = included, false = not included, string = included with this detail.
const BUSINESS_BENEFITS = [
  {
    benefit: "Set up your own booth at the event",
    values: [true, false, false, false],
  },
  {
    benefit: "Two representatives attend free",
    values: [true, false, false, false],
  },
  {
    benefit: "Your logo on the Ankur website",
    values: ["All year round", "All year round", "All year round", "Up to 2 months after your event"],
  },
  {
    benefit: "Special mention during events",
    values: ["All Ankur events", "All Ankur events", "All Ankur events", "Your sponsored event"],
  },
  {
    benefit: "Word-of-mouth promotion through our members",
    values: [true, true, true, false],
  },
  {
    benefit: "Preferred vendor at Ankur events",
    values: ["All Ankur events", "All Ankur events", "2 Ankur events", false],
  },
];

// Decorative corner flourish for Business Sponsor cards (rotated per corner via CSS).
function BizCorner({ pos }) {
  return (
    <svg className={`biz-corner biz-corner-${pos}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M3 37V15Q3 3 15 3h22" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 30V17q0-8 8-8h13" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <circle cx="15" cy="15" r="2.2" fill="currentColor" />
      <circle cx="37" cy="3" r="1.4" fill="currentColor" />
      <circle cx="3" cy="37" r="1.4" fill="currentColor" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// TODO (auth): This page is intentionally open for now. When real member
// login exists, gate it — e.g. wrap the returned JSX in <RequireAuth> or
// redirect unauthenticated visitors before render. Nothing else here needs
// to change when that happens.
// ---------------------------------------------------------------------------

const MEMBERSHIP_TIERS = [
  {
    id: "annual-family",
    title: "Annual Membership",
    price: "$400",
    period: "/ year",
    for:"/ family",
    description: "Includes admission to every Ankur event for the full year.",
    recommended: true,
  },
  {
    id: "annual-individual",
    title: "Annual Membership",
    price: "$200",
    period: "/ year",
    for:"/ individual",
    description: "Includes admission to every Ankur event for the full year.",
    recommended: true,
  },
   {
    id: "student-family",
    title: "Student Family Annual Membership",
    price: "$300",
    period: "/ year",
    for:"/ family",
    description: "Includes admission to every Ankur event for the full year.",
    recommended: true,
  },
  {
    id: "student-individual",
    title: "Student Annual Membership",
    price: "$150",
    period: "/ year",
    for:"/ individual",
    description: "Includes admission to every Ankur event for the full year.",
    recommended: true,
  },
  {
    id: "per-event",
    title: "Per-Event Participation Fee",
    price: "$150",
    period: "/ event",
    for:"/ family",
    description: "Covers a single event of your choice.",
    recommended: false,
  },

];

// ---------------------------------------------------------------------------
// EVENTS (imported above) holds fixed, hand-written text — same as the
// homepage's "Our Main Celebrations" cards. It is NOT edited via Sanity.
// The only thing that comes from Sanity per event is the Member Flyer file,
// so this helper matches each fixed EVENTS entry to its live Sanity event
// using the same keyword table Events.jsx uses for images — one shared
// source of truth instead of a third copy of event-name matching logic.
//
// KNOWN COLLISION: "New Year" (English) and "Poila Boishak" (Bengali New
// Year) both contain "new year" once a Sanity name like
// "Poila Baishakh (New Year)" is lowercased, so the generic "new year"
// keyword would otherwise match the wrong event. Fixed below by excluding
// Poila/Boishak-named events from that specific keyword's match.
// ---------------------------------------------------------------------------
function findMatchingSanityEvent(staticEvent, sanityEvents) {
  const staticLower = staticEvent.name.toLowerCase();
  const rule = EVENT_IMAGE_RULES.find((r) => staticLower.includes(r.keyword));
  if (!rule) return null;
  return (
    sanityEvents.find((se) => {
      const name = se.name?.toLowerCase() || "";
      if (rule.keyword === "new year" && (name.includes("poila") || name.includes("boishak") || name.includes("baishak"))) {
        return false;
      }
      return name.includes(rule.keyword);
    }) || null
  );
}

function ZelleBlock({ label }) {
  return (
    <div className="zelle-block">
      <img src={zelleQR} alt="Scan to pay Ankur via Zelle" className="zelle-qr-img" />
      <div className="zelle-details">
        <p className="zelle-label">{label}</p>
        <p className="zelle-name">ANKUR</p>
        <p className="zelle-email">ankursc.treasurer@gmail.com</p>
        <p className="zelle-note">
          After paying, please email us your name and which membership / event
          this is for, so we can confirm it on our end.
        </p>
      </div>
    </div>
  );
}

function ZelleBlockDonate({ label }) {
  return (
    <div className="zelle-block">
      <img src={zelleQR} alt="Scan to pay Ankur via Zelle" className="zelle-qr-img" />
      <div className="zelle-details">
        <p className="zelle-label">{label}</p>
        <p className="zelle-name">ANKUR</p>
        <p className="zelle-email">ankursc.treasurer@gmail.com</p>
        <p className="zelle-note">
          After your donation, please email us your name. Thank you for your donation to Ankur
        </p>
      </div>
    </div>
  );
}
export default function MemberDashboard() {
  useReveal();
  const { data: events } = useSanityData(fetchEvents, FALLBACK_EVENTS);

  return (
    <>
          <Helmet>
              <title> Our Members | Ankur Bengali Association SC</title>
              <meta name="description" content="Ankur is the Bengali cultural association of South Carolina, hosting Durga Puja, Poila Boishakh, and community events for Bengalis across SC." />
          </Helmet>
      <header className="page-header">
        <GlowLayer />
        <RisingEmbers count={35} />
        <span className="kicker">Members Only</span>
        <h1>Member & Sponsor Dashboard</h1>
         <h1 className="headline font-bangla">সদস্য তথ্যফলক</h1>
        <p>Event flyers, membership dues, and ways to support Ankur.</p>
      </header>

      <section className="section dark-text">
        <span className="kicker">For Members</span>
        <h2 className="dark-text">Events Included in Membership</h2>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem" }}>
          Download the member flyer for any event below, if one's been posted.
        </p>

        <div className="card-row reveal">
          {EVENTS.map((e) => {
            const match = findMatchingSanityEvent(e, events);
            return (
              <div key={e._id} className={`card ${match?.featured ? "highlight" : ""}`}>
                <h3>{e.name}</h3>
                <p>{e.blurb}</p>
                {match?.memberFlyerUrl ? (
                  <p style={{ marginTop: 12 }}>
                    <a
                      href={match.memberFlyerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                      style={{ borderColor: "var(--vermillion)", color: "var(--vermillion)" }}
                    >
                      Download Member Flyer →
                    </a>
                  </p>
                ) : (
                  <p style={{ marginTop: 12, opacity: 0.6, fontStyle: "italic" }}>
                    No member flyer uploaded yet
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="section dark-text">
        <span className="kicker">Every Year</span>
        <h2 className="dark-text">Membership Dues</h2>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem" }}>
          We highly recommend the Annual Membership — one payment covers every
          Ankur event for the year.
        </p>

        <div className="membership-cards">
          {MEMBERSHIP_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`membership-card${tier.recommended ? " recommended" : ""}`}
            >
              {tier.recommended && <span className="recommended-badge">Recommended</span>}
              <h3>{tier.title}</h3>
              <p className="membership-price">
                {tier.price}
                <span className="membership-period">{tier.period}</span>
                <span className="membership-period">{tier.for}</span>
              </p>
              <p style={{ opacity: 0.85 }}>{tier.description}</p>
            </div>
          ))}
        </div>

        <ZelleBlock label="Pay membership dues with Zelle" />
      </section>

      
      <section className="section dark-text">
        <span className="kicker">Full Rate Card</span>
        <h2 className="dark-text">Membership, Donation &amp; Entry Fees  2026 - 2027</h2>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem", maxWidth: 720 }}>
          Here's the complete breakdown — and why the <strong>Member Family</strong> plan
          is our recommended option. At $400, it bundles your full year of membership{" "}
          <em>and</em> your Durga Puja donation into a single payment — less than a
          non-member family would pay just to attend one weekend of Durga Puja on its own.
        </p>

        <div className="rate-card-wrap">
          <h3 className="rate-card-title">Ankur Members</h3>
          <div className="rate-card-table-scroll">
            <table className="rate-card-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Membership</th>
                  <th>Durga Puja Donation</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="recommended-row">
                  <td>
                    Member Family
                    <span className="best-value-tag">Best Value</span>
                  </td>
                  <td>$250</td>
                  <td>$150</td>
                  <td>$400</td>
                </tr>
                <tr>
                  <td>Member Single</td>
                  <td>$100</td>
                  <td>$100</td>
                  <td>$200</td>
                </tr>
                <tr>
                  <td>Member Student Family</td>
                  <td>$200</td>
                  <td>$100</td>
                  <td>$300</td>
                </tr>
                <tr>
                  <td>Member Student Single</td>
                  <td>$75</td>
                  <td>$75</td>
                  <td>$150</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="rate-card-title" style={{ marginTop: "2.5rem" }}>
            Durga Puja — Non-Members
          </h3>
          <div className="rate-card-table-scroll">
            <table className="rate-card-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>2 Days</th>
                  <th>1 Day</th>
                  <th>Saturday Morning</th>
                  <th>Saturday Evening</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Non-Member Entry Per Adult*</td>
                  <td>$150</td>
                  <td>$100</td>
                  <td>$50</td>
                  <td>$50</td>
                </tr>
                <tr>
                  <td>Non-Member Student Entry Per Adult*</td>
                  <td>$100</td>
                  <td>$75</td>
                  <td>$40</td>
                  <td>$40</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="rate-card-footnote">
            * Children under 18 years old, when accompanied by an adult, can enter free of charge.
          </p>

          <div className="rate-card-cultural-fee">
            <span>Cultural Program Participation Fee for Non-Members^</span>
            <strong>$30</strong>
          </div>
          <p className="rate-card-footnote">
            ^ This is in addition to the entry fee. The entry fee must be paid to
            participate in the cultural program.
          </p>
        </div>
      </section>



      <section className="section dark-text">
        <span className="kicker">Become a Member Sponsor</span>
        <h2 className="dark-text">Sponsorship Levels</h2>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem", maxWidth: 720 }}>
          Sponsors help make every Ankur event possible. Choose a tier below,
          then pay using the Zelle details below.
        </p>

        <div className="sponsor-cards">
          <div className="sponsor-card tier-platinum">
            <div className="sponsor-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
                <path d="M12 2l2.9 6.26L21 9.27l-4.5 4.38L17.8 21 12 17.77 6.2 21l1.3-7.35L3 9.27l6.1-1.01z" />
              </svg>
            </div>
            <h3>Platinum</h3>
            <p className="sponsor-price">$1,000</p>
          </div>
          <div className="sponsor-card tier-gold">
            <div className="sponsor-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
                <path d="M12 2l2.9 6.26L21 9.27l-4.5 4.38L17.8 21 12 17.77 6.2 21l1.3-7.35L3 9.27l6.1-1.01z" />
              </svg>
            </div>
            <h3>Gold</h3>
            <p className="sponsor-price">$750</p>
          </div>
          <div className="sponsor-card tier-silver">
            <div className="sponsor-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
                <path d="M12 2l2.9 6.26L21 9.27l-4.5 4.38L17.8 21 12 17.77 6.2 21l1.3-7.35L3 9.27l6.1-1.01z" />
              </svg>
            </div>
            <h3>Silver</h3>
            <p className="sponsor-price">$500</p>
          </div>
        </div>
      </section>

      <section className="section dark-text">
        <span className="kicker">Become a Business Sponsor</span>
        <h2 className="dark-text">Business Sponsorship Levels</h2>
        <div className="biz-rule" aria-hidden="true">
          <span className="biz-rule-line" />
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          </svg>
          <span className="biz-rule-line" />
        </div>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem", maxWidth: 720 }}>
          Partner with Ankur and showcase your business to our community.
          Choose a tier below, then pay using the Zelle details below.
        </p>

        <div className="sponsor-cards biz-tier-grid">
          {BUSINESS_TIERS.map((tier) => (
            <div key={tier.id} className={`sponsor-card biz-card tier-${tier.id}`}>
              {["tl", "tr", "bl", "br"].map((pos) => (
                <BizCorner key={pos} pos={pos} />
              ))}
              {tier.badge && <span className="biz-badge">{tier.badge}</span>}
              <div className="sponsor-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                  <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
                </svg>
              </div>
              <h3>{tier.name}</h3>
              <div className="biz-divider" aria-hidden="true">
                <span />◆<span />
              </div>
              <p className="sponsor-price">{tier.price}</p>
            </div>
          ))}
        </div>

        <div className="biz-benefits">
          {["tl", "tr", "bl", "br"].map((pos) => (
            <BizCorner key={pos} pos={pos} />
          ))}
          <h3 className="biz-benefits-title">Why Sponsor Ankur?</h3>
          <div className="biz-divider" aria-hidden="true">
            <span />◆<span />
          </div>
          <p className="biz-benefits-intro">
            Put your business in front of a close-knit community of Bengali
            families across the Midlands. Here's what each level includes:
          </p>

          <p className="biz-swipe-hint" aria-hidden="true">Swipe to compare levels →</p>
          <div className="biz-benefits-scroll">
            <table className="biz-benefits-table">
              <thead>
                <tr>
                  <th scope="col">Benefit</th>
                  {BUSINESS_TIERS.map((t) => (
                    <th scope="col" key={t.id} className={`biz-th tier-${t.id}`}>
                      {t.name}
                      <span className="biz-th-price">{t.price}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BUSINESS_BENEFITS.map((row) => (
                  <tr key={row.benefit}>
                    <th scope="row">{row.benefit}</th>
                    {row.values.map((v, i) => (
                      <td key={BUSINESS_TIERS[i].id}>
                        {v === true ? (
                          <span className="biz-check" aria-label="Included">✓</span>
                        ) : v === false ? (
                          <span className="biz-cross" aria-label="Not included">✕</span>
                        ) : (
                          v
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="biz-brochure">
          <p>
            Looking for other levels of sponsorship? Download our sponsorship
            brochure for all levels, benefits and payment details.
          </p>
          <a
            className="btn btn-primary"
            href="/Ankur-Business-Sponsorship-Brochure.pdf"
            target="_blank"
            rel="noopener"
            onClick={() => {
              // The link itself opens the PDF in a new tab; this also saves a copy.
              const a = document.createElement("a");
              a.href = "/Ankur-Business-Sponsorship-Brochure.pdf";
              a.download = "Ankur-Business-Sponsorship-Brochure.pdf";
              document.body.appendChild(a);
              a.click();
              a.remove();
            }}
          >
            Download Sponsorship Brochure (PDF)
          </a>
        </div>
      </section>

      <section className="section dark-text">
        <span className="kicker">Give Back</span>
        <h2 className="dark-text">Support Ankur</h2>
        <p style={{ opacity: 0.85, marginBottom: "1.5rem" }}>
          Want to contribute beyond your membership? Donations of any amount
          help fund our events throughout the year.
        </p>
        <ZelleBlockDonate label="Donate to Ankur with Zelle" />
      </section>
    </>
  );
}
