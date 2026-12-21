"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation } from "@/lib/content";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openNavigationGroup, setOpenNavigationGroup] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setOpenNavigationGroup(null);
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenNavigationGroup(null);
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Myanmar World Telecom home">
          <span className="brand-name">Myanmar World<span>Telecom</span></span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => {
            setMenuOpen((open) => !open);
            setOpenNavigationGroup(null);
          }}
        >
          <span className={menuOpen ? "menu-lines is-open" : "menu-lines"} aria-hidden="true"><i /><i /></span>
        </button>
        <nav id="primary-navigation" className={menuOpen ? "primary-navigation is-open" : "primary-navigation"} aria-label="Main navigation">
          <ul className="navigation-groups">
            {navigation.map((group) => (
              <li key={group.path} className="navigation-group">
                <details className="nav-details" open={openNavigationGroup === group.path}>
                  <summary
                    aria-current={pathname === group.path ? "page" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      setOpenNavigationGroup((current) => current === group.path ? null : group.path);
                    }}
                  >
                    {group.title}<span aria-hidden="true" className="chevron">⌄</span>
                  </summary>
                  <div className="nav-panel">
                    <Link className="nav-all" href={group.path} onClick={() => setOpenNavigationGroup(null)}>{`Explore ${group.title}`}<span aria-hidden="true">→</span></Link>
                    <ul>
                      {group.children.map((child) => (
                        <li key={child.path}>
                          <Link href={child.path} aria-current={pathname === child.path ? "page" : undefined} onClick={() => setOpenNavigationGroup(null)}>{child.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </li>
            ))}
          </ul>
          <Link className="button button-small header-cta" href="/about/contact-us">Talk to a Solution Expert <span aria-hidden="true">↗</span></Link>
        </nav>
      </div>
    </header>
  );
}
