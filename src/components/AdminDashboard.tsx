import Link from "next/link";
import type { AdminViewServerProps } from "payload";
import styles from "./AdminDashboard.module.css";

type DashboardCard = {
  number: string;
  category: string;
  title: string;
  description: string;
  href: string;
  action: string;
};

function getUserDetails(user: unknown): { role: string; email: string } {
  if (typeof user !== "object" || user === null) return { role: "", email: "" };

  return {
    role: "role" in user && typeof user.role === "string" ? user.role : "",
    email: "email" in user && typeof user.email === "string" ? user.email : ""
  };
}

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  editor: "Content editor",
  "technical-reviewer": "Technical reviewer",
  publisher: "Publisher",
  "lead-handler": "BD lead handler"
};

export default function AdminDashboard({
  initPageResult
}: Pick<AdminViewServerProps, "initPageResult">) {
  const { role, email } = getUserDetails(initPageResult.req.user);
  const cards: DashboardCard[] = [];

  if (["admin", "editor", "technical-reviewer", "publisher", "lead-handler"].includes(role)) {
    cards.push({
      number: "01",
      category: "Content operations",
      title: "Website pages",
      description: "Edit page content, review SEO details, and follow the publishing checklist.",
      href: "/admin/collections/pages",
      action: "Manage pages"
    });
  }

  if (role === "admin" || role === "lead-handler") {
    cards.push({
      number: "02",
      category: "Business development",
      title: "Enquiry inbox",
      description: "Review customer requests submitted through the Myanmar World website.",
      href: "/admin/enquiries",
      action: "View enquiries"
    });
  }

  if (role === "admin") {
    cards.push({
      number: "03",
      category: "Administration",
      title: "Team & access",
      description: "Manage CMS accounts and assign the right content workflow role.",
      href: "/admin/collections/users",
      action: "Manage users"
    });
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Myanmar World Telecom · Admin workspace</span>
          <h1>Welcome to your workspace</h1>
          <p>Manage website content, coordinate reviews, and keep customer enquiries moving.</p>
        </div>
        <div className={styles.accountCard}>
          <span className={styles.accountMark} aria-hidden="true">MW</span>
          <span className={styles.accountLabel}>Signed in as</span>
          <strong>{email || "Team member"}</strong>
          <span className={styles.roleBadge}>{roleLabels[role] ?? "CMS user"}</span>
        </div>
        <span className={styles.heroOrbit} aria-hidden="true" />
      </header>

      <section className={styles.workspace} aria-labelledby="workspace-heading">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>Quick access</span>
            <h2 id="workspace-heading">Your workspaces</h2>
          </div>
          <p>Choose an area to continue.</p>
        </div>
        {cards.length > 0 ? (
          <div className={styles.cardGrid}>
            {cards.map((card) => (
              <article className={styles.workspaceCard} key={card.number}>
                <div className={styles.cardTopline}>
                  <span className={styles.cardNumber}>{card.number}</span>
                  <span className={styles.cardCategory}>{card.category}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <Link className={styles.cardLink} href={card.href}>
                  {card.action} <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.noAccess}>
            <h3>No workspace assigned</h3>
            <p>Ask a site administrator to review the role assigned to your account.</p>
          </div>
        )}
      </section>

      <section className={styles.workflow} aria-labelledby="workflow-heading">
        <div className={styles.workflowIntro}>
          <span className={styles.sectionEyebrow}>A clear review process</span>
          <h2 id="workflow-heading">From draft to published</h2>
          <p>Content moves through review before it can appear on the public website.</p>
        </div>
        <ol className={styles.workflowSteps}>
          <li><span>01</span><strong>Draft</strong><small>Prepare content</small></li>
          <li><span>02</span><strong>Review</strong><small>Check quality and readiness</small></li>
          <li><span>03</span><strong>Publish</strong><small>Approve for the website</small></li>
        </ol>
      </section>
    </div>
  );
}
