import Link from "next/link";
import { navigation } from "@/lib/content";

export function Footer() {
  const solutions = navigation.find((group) => group.path === "/solutions");
  const explore = ["/products", "/industries", "/capabilities", "/resources/case-studies", "/resources/technology-insights", "/resources/solution-demonstrations"];
  const company = ["/about/corporate-profile", "/about/infrastructure", "/about/engineering-teams", "/about/careers", "/about/contact-us"];
  const links = (paths: string[]) => paths.map((path) => {
    const page = navigation.flatMap((group) => [{ title: group.title, path: group.path }, ...group.children]).find((item) => item.path === path);
    const titles: Record<string, string> = {
      "/resources/case-studies": "Case Studies",
      "/resources/technology-insights": "Technology Insights",
      "/resources/solution-demonstrations": "Solution Demonstrations"
    };
    return <li key={path}><Link href={path}>{page?.title ?? titles[path] ?? path}</Link></li>;
  });

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/">
            <span className="brand-name">Myanmar World<span>Telecom</span></span>
          </Link>
          <p>Enterprise AI, data engineering, cloud and digital infrastructure. Connecting business requirements with practical engineering and technology solutions.</p>
          <Link className="footer-contact-link" href="/about/contact-us">Talk to a Solution Expert <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="footer-column">
          <h2>Solutions</h2>
          <ul>{links(solutions?.children.map((child) => child.path) ?? [])}</ul>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <ul>{links(explore)}</ul>
        </div>
        <div className="footer-column">
          <h2>Company</h2>
          <ul>{links(company)}</ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Myanmar World Telecom. All rights reserved.</span>
        <nav aria-label="Legal"><Link href="/privacy">Privacy Notice</Link><Link href="/terms">Terms of Use</Link></nav>
      </div>
    </footer>
  );
}
