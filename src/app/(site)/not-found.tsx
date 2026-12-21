import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found wrap">
      <span className="not-found-code">404</span>
      <span className="eyebrow">Page not found</span>
      <h1>We could not find this page.</h1>
      <p>The link may be incorrect or the page may have moved. Explore our solutions or contact the team to discuss your requirements.</p>
      <div className="button-row">
        <Link className="button" href="/solutions">Explore Our Solutions <span aria-hidden="true">→</span></Link>
        <Link className="button button-outline" href="/about/contact-us">Contact Us <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  );
}
