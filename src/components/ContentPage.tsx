import Link from "next/link";
import { getBreadcrumbs, getPage, type SitePage } from "@/lib/content";
import { EnquiryForm } from "@/components/EnquiryForm";

const maturityLabels: Record<SitePage["maturity"], string> = {
  "staged-for-review": "Content staged for review",
  "demo-led": "Demo-led; availability to confirm",
  pilot: "Pilot scope to confirm",
  assessment: "Availability to confirm",
  consultative: "Illustrative sector scenario",
  developing: "Developing capability",
  "research-prototype": "Research / prototype",
  "evidence-led": "Approved references only",
  editorial: "Editorial content pending review",
  "corporate-review": "Corporate details awaiting approval"
};

function enquiryHref(page: SitePage, interest = page.id) {
  return `/about/contact-us?interest=${encodeURIComponent(interest)}&source=${encodeURIComponent(page.path)}`;
}

function CTA({ page, label, secondary = false }: { page: SitePage; label: string; secondary?: boolean }) {
  if (page.path === "/about/careers") {
    return <Link className={secondary ? "button button-outline" : "button"} href="#current-opportunities">{label}<span aria-hidden="true">→</span></Link>;
  }
  return (
    <Link className={secondary ? "button button-outline" : "button"} href={enquiryHref(page)}>
      {label}<span aria-hidden="true">→</span>
    </Link>
  );
}

function Breadcrumbs({ page }: { page: SitePage }) {
  return (
    <nav className="breadcrumbs wrap" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {getBreadcrumbs(page).map((crumb) => (
        <span key={crumb.path} className="breadcrumb-item">
          <span aria-hidden="true">/</span>
          {crumb.path === page.path ? <span aria-current="page">{crumb.title}</span> : <Link href={crumb.path}>{crumb.title}</Link>}
        </span>
      ))}
    </nav>
  );
}

function Maturity({ page }: { page: SitePage }) {
  return <span className="maturity"><span className="maturity-dot" aria-hidden="true" />{maturityLabels[page.maturity]}</span>;
}

function PageHero({ page, dark = false }: { page: SitePage; dark?: boolean }) {
  return (
    <section className={dark ? "page-hero page-hero-dark" : "page-hero"}>
      <div className="wrap page-hero-inner">
        <div className="page-hero-copy">
          <Maturity page={page} />
          <h1>{page.headline}</h1>
          <p>{page.intro}</p>
          <div className="button-row">
            <CTA page={page} label={page.primaryCta} />
            <CTA page={page} label={page.secondaryCta} secondary />
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({ page, compact = false }: { page: SitePage; compact?: boolean }) {
  return (
    <article className={compact ? "content-card content-card-compact" : "content-card"}>
      <span className="card-kicker">{page.template === "P" ? "Product" : page.template === "I" ? "Industry" : page.template === "C" ? "Capability" : page.template === "R" ? "Resource" : "Solution"}</span>
      <h3><Link href={page.path}>{page.title}<span aria-hidden="true">↗</span></Link></h3>
      <p>{page.description}</p>
      <div className="card-footer">
        <span>{maturityLabels[page.maturity]}</span>
        <Link aria-label={`Explore ${page.title}`} href={page.path}>Explore <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}

function HomePage({ page }: { page: SitePage }) {
  const solutionGroup = getPage("/solutions");
  const industryGroup = getPage("/industries");
  const solutions = solutionGroup?.cardPaths.map((path) => getPage(path)).filter((item): item is SitePage => Boolean(item)) ?? [];
  const industries = industryGroup?.cardPaths.map((path) => getPage(path)).filter((item): item is SitePage => Boolean(item)) ?? [];

  return (
    <>
      <section className="home-hero">
        <div className="wrap home-hero-grid">
          <div className="home-hero-copy">
            <span className="hero-eyebrow"><span /> Business technology, thoughtfully engineered</span>
            <h1>{page.headline}</h1>
            <p>{page.intro}</p>
            <div className="button-row">
              <Link className="button" href="/solutions">Explore Our Solutions <span aria-hidden="true">→</span></Link>
              <CTA page={page} label="Request an Executive Technology Review" secondary />
            </div>
            <div className="hero-note"><span className="note-line" /> A practical path from infrastructure to enterprise intelligence.</div>
          </div>
          <div className="hero-art-wrap">
            <div className="hero-art" role="img" aria-label="Illustrative diagram of business systems, trusted data, cloud infrastructure and enterprise AI">
              <div className="art-topline"><span>ILLUSTRATIVE TECHNOLOGY LANDSCAPE</span><span className="live-dot" /> CONCEPT</div>
              <div className="art-grid">
                <div className="art-sources">
                  <span className="art-label">BUSINESS SYSTEMS</span>
                  <div className="source-node"><b className="node-glyph">01</b><span>Applications</span><i /></div>
                  <div className="source-node"><b className="node-glyph">02</b><span>Documents</span><i /></div>
                  <div className="source-node"><b className="node-glyph">03</b><span>Locations</span><i /></div>
                </div>
                <div className="art-bridge" aria-hidden="true"><span /><span /><span /></div>
                <div className="art-platform">
                  <div className="platform-orbit orbit-one" /><div className="platform-orbit orbit-two" />
                  <div className="platform-core"><span className="core-mark"><i /><i /><i /></span><span>ENGINEERED<br />FOUNDATION</span></div>
                  <div className="platform-tags"><span>DATA</span><span>CLOUD</span><span>NETWORK</span></div>
                </div>
                <div className="art-outcome">
                  <span className="art-label">BUSINESS OUTCOMES</span>
                  <div className="outcome-node"><span className="outcome-icon">↗</span><span>Knowledge access</span></div>
                  <div className="outcome-node"><span className="outcome-icon">⌁</span><span>Useful insight</span></div>
                  <div className="outcome-node"><span className="outcome-icon">◈</span><span>Connected teams</span></div>
                </div>
              </div>
              <div className="art-caption"><span>Conceptual architecture</span><span>Designed around your requirements</span></div>
              <div className="art-decoration decor-a" /><div className="art-decoration decor-b" />
            </div>
            <div className="hero-art-caption"><span className="caption-mark">✳</span><span><b>Built around your context</b><small>Infrastructure · Data · AI · Connectivity</small></span></div>
          </div>
        </div>
        <div className="hero-bottom-line" aria-hidden="true"><div className="wrap"><span>Myanmar World Telecom</span><span>Enterprise technology, from the ground up</span></div></div>
      </section>

      <section className="section section-solutions" aria-labelledby="solutions-heading">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Solutions</span><h2 id="solutions-heading">Technology for your next stage of growth</h2></div>
            <p>Start with a business need. Explore an approach, its readiness and the right next conversation.</p>
          </div>
          <div className="card-grid solution-grid">{solutions.map((solution, index) => <Card key={solution.path} page={solution} />)}</div>
          <div className="section-end-link"><Link className="text-link" href="/solutions">View all solutions <span aria-hidden="true">→</span></Link></div>
        </div>
      </section>

      <section className="section proof-section">
        <div className="wrap proof-grid">
          <div className="proof-copy">
            <span className="eyebrow eyebrow-light">A thoughtful approach</span>
            <h2>Engineering that starts with understanding.</h2>
            <p>Bring together local infrastructure expertise and multidisciplinary engineering. Assess requirements, evaluate options and agree the evidence and responsibilities needed for a sound next step.</p>
            <Link className="button button-light" href="/about/corporate-profile">Get to know Myanmar World <span aria-hidden="true">→</span></Link>
          </div>
          <div className="approach-list">
            {[
              ["01", "Understand the requirement", "Start with the business outcome, existing systems and operating context."],
              ["02", "Evaluate suitable options", "Review infrastructure, information, access and delivery considerations."],
              ["03", "Validate what is ready", "Use an agreed assessment, demonstration or scoped pilot where needed."],
              ["04", "Agree the way forward", "Confirm scope, evidence, ownership and commercial terms before delivery."]
            ].map(([number, title, copy]) => (
              <div className="approach-step" key={number}><span>{number}</span><div><h3>{title}</h3><p>{copy}</p></div><b aria-hidden="true">↗</b></div>
            ))}
          </div>
        </div>
        <div className="proof-orb proof-orb-one" aria-hidden="true" /><div className="proof-orb proof-orb-two" aria-hidden="true" />
      </section>

      <section className="section ai-feature">
        <div className="wrap ai-feature-grid">
          <div className="ai-visual" aria-label="Illustrative private knowledge assistant workflow">
            <div className="ai-visual-label"><span className="live-dot" /> ILLUSTRATIVE WORKFLOW</div>
            <div className="ai-document"><span className="doc-icon">▤</span><span><b>Approved information</b><small>Policies · procedures · reports</small></span><i>01</i></div>
            <div className="ai-flow" aria-hidden="true"><span /><span /><span /></div>
            <div className="ai-assistant">
              <div className="assistant-top"><span className="assistant-logo">mw</span><span>Knowledge assistant</span><span className="assistant-status">DEMO CONCEPT</span></div>
              <p>Where can I find the current procedure?</p>
              <div className="assistant-answer"><span className="answer-check">↳</span><span>Review an answer with its supporting source before use.</span></div>
            </div>
            <p className="visual-footnote">Concept only · functionality and availability require validation</p>
          </div>
          <div className="ai-feature-copy">
            <span className="eyebrow">Enterprise AI</span>
            <h2>Your data.<br /><span>Your AI.</span> Your control.</h2>
            <p>Explore a private enterprise AI environment and knowledge assistant designed around approved information and deployment requirements.</p>
            <ul className="check-list"><li>Start with an agreed use case and authorised sources</li><li>Evaluate answers, sources and access during a demonstration</li><li>Discuss deployment boundaries before considering a pilot</li></ul>
            <div className="button-row"><Link className="button" href="/products/world-knowledge-ai">Explore World Knowledge AI <span aria-hidden="true">→</span></Link><CTA page={getPage("/products/world-knowledge-ai")!} label="Request a Private AI Demo" secondary /></div>
          </div>
        </div>
      </section>

      <section className="section industry-section">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Industry perspectives</span><h2>Different challenges. A considered approach.</h2></div>
            <p>Illustrative use cases show where technology may help; they are not claims of completed work or customer deployments.</p>
          </div>
          <div className="industry-grid">{industries.map((industry, index) => <Link className="industry-card" href={industry.path} key={industry.path}><span className="industry-index">0{index + 1}</span><span className="industry-card-title">{industry.title}</span><span className="industry-arrow" aria-hidden="true">↗</span></Link>)}</div>
          <p className="illustrative-note"><span aria-hidden="true">ⓘ</span> Sector scenarios are illustrative and subject to authorised data, defined scope and appropriate acceptance criteria.</p>
        </div>
      </section>

      <section className="closing-cta">
        <div className="wrap closing-cta-inner">
          <div><span className="eyebrow eyebrow-light">Start with a conversation</span><h2>Ready to discuss your business technology requirements?</h2><p>Tell us what you are working toward. We will help identify an appropriate next step.</p></div>
          <CTA page={page} label="Request an Executive Technology Review" />
        </div>
      </section>
    </>
  );
}

function LandingPage({ page }: { page: SitePage }) {
  const cards = page.cardPaths.map((path) => getPage(path)).filter((item): item is SitePage => Boolean(item));
  return (
    <>
      <Breadcrumbs page={page} />
      <PageHero page={page} />
      <section className="section landing-section">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Explore {page.title}</span><h2>Find the right place to start</h2></div>
            <p>{page.path === "/industries" ? "These sector use cases are illustrative opportunities, not claims of completed projects." : "Explore the problem each page addresses, its current maturity and a suitable next step."}</p>
          </div>
          <div className={`card-grid card-count-${cards.length}`}>{cards.map((child) => <Card page={child} key={child.path} />)}</div>
        </div>
      </section>
      <section className="landing-cta-band"><div className="wrap landing-cta-inner"><div><span className="eyebrow eyebrow-light">Your next step</span><h2>Discuss what is appropriate for your organisation.</h2></div><CTA page={page} label={page.primaryCta} /></div></section>
    </>
  );
}

function EmptyResource({ page }: { page: SitePage }) {
  const copy = page.path.endsWith("case-studies")
    ? "More project references will be available as approved content is published. In the meantime, ask our team about an approved example relevant to your requirements."
    : page.path.endsWith("technology-insights")
      ? "Practical technology insights will be added after author and technical review. Contact our team to discuss a topic relevant to your organisation."
      : "Demonstration availability and tested scope are confirmed for each request. No live demo or production performance is represented on this page.";
  return <div className="empty-resource"><span className="empty-icon" aria-hidden="true">✳</span><div><span className="eyebrow">Approved content only</span><h3>More information is being prepared.</h3><p>{copy}</p><Link className="text-link" href={enquiryHref(page)}>Discuss your requirements <span aria-hidden="true">→</span></Link></div></div>;
}

function DetailPage({ page }: { page: SitePage }) {
  const isContact = page.path === "/about/contact-us";
  const isCareers = page.path === "/about/careers";
  const isResource = page.template === "R";
  return (
    <>
      <Breadcrumbs page={page} />
      <PageHero page={page} />
      {isContact ? <section className="section contact-section"><div className="wrap contact-layout">      <div className="contact-side"><span className="eyebrow">A useful first step</span><h2>Tell us the context, not confidential details.</h2><p>Share your organisation, the area you are exploring and a short, non-sensitive description. Receipt is confirmed only after the configured enquiry service durably stores a submission.</p><div className="contact-note"><span>✓</span><p><b>No sensitive uploads</b><small>Do not include passwords, private documents or personal customer data.</small></p></div><div className="contact-note"><span>↗</span><p><b>Clear next steps</b><small>Your enquiry can be directed to an appropriate specialist after the service is configured.</small></p></div></div><EnquiryForm /></div></section> :
      <section className="section detail-section">
        <div className="wrap detail-layout">
          <main className="detail-main">
            {page.challenge && <section className="detail-block challenge-block"><span className="eyebrow">The business challenge</span><h2>Start with what needs to change.</h2><p>{page.challenge}</p></section>}
            {page.overview && <section className="detail-block"><span className="eyebrow">A considered approach</span><h2>{page.title}, scoped to your requirements.</h2><p>{page.overview}</p></section>}
            {page.keyCapabilities.length > 0 && <section className="detail-block"><span className="eyebrow">{page.template === "A" ? "What to explore" : "Areas to assess"}</span><h2>Designed around the right questions.</h2><div className="capability-list">{page.keyCapabilities.map((capability, index) => <div key={capability}><span>0{index + 1}</span><p>{capability}</p><b aria-hidden="true">↗</b></div>)}</div></section>}
            {page.process && <section className="process-card"><span className="eyebrow">How it may work</span><h2>Agree the scope before the commitment.</h2><p>{page.process}</p><span className="process-qualifier">Illustrative process · project scope and availability require confirmation</span></section>}
            {page.illustrative && <section className="illustrative-block"><span className="illustrative-tag"><span aria-hidden="true">✳</span> {page.template === "R" ? "Editorial note" : "Illustrative scenario"}</span><p>{page.illustrative}</p></section>}
            {isCareers && <div className="empty-resource careers-empty" id="current-opportunities" role="status"><span className="empty-icon" aria-hidden="true">↗</span><div><span className="eyebrow">Current opportunities</span><h3>No approved vacancies are listed here.</h3><p>Only current, HR-approved vacancies will appear. A separate HR application route must be approved before expressions of interest can be collected.</p></div></div>}
            {isResource && <EmptyResource page={page} />}
            {page.faqs.length > 0 && <section className="faq-section"><span className="eyebrow">Frequently asked questions</span><h2>Questions worth asking early.</h2><div className="faq-list">{page.faqs.map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div></section>}
          </main>
          <aside className="detail-aside">
            <div className="aside-card"><span className="eyebrow">The right next step</span><h2>Explore this with your team.</h2><p>Start with a short discussion about your goals, current environment and the evidence you need.</p><CTA page={page} label={page.primaryCta} /><span className="aside-divider" /><Maturity page={page} /><p className="aside-footnote">Details, availability and delivery scope are confirmed before any commitment.</p></div>
            {page.relatedPaths.length > 0 && <div className="related-card"><span className="eyebrow">Related pages</span>{page.relatedPaths.map((path) => { const related = getPage(path); return related ? <Link key={path} href={path}>{related.title}<span aria-hidden="true">→</span></Link> : null; })}</div>}
          </aside>
        </div>
      </section>}
    </>
  );
}

export function ContentPage({ page }: { page: SitePage }) {
  if (page.template === "H") return <HomePage page={page} />;
  if (page.template === "L") return <LandingPage page={page} />;
  return <DetailPage page={page} />;
}
