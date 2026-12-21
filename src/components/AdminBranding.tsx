import styles from "./AdminBranding.module.css";

export function AdminIcon() {
  return (
    <svg className={styles.mark} viewBox="0 0 42 42" role="img" aria-label="Myanmar World Telecom">
      <rect x="1" y="1" width="40" height="40" rx="10" fill="#0d2742" />
      <path d="M10 29V13l11 10 11-10v16" fill="none" stroke="#39c1b2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
    </svg>
  );
}

export function AdminLogo() {
  return (
    <div className={styles.logo}>
      <AdminIcon />
      <span className={styles.wordmark}>
        Myanmar World
        <strong>Telecom</strong>
      </span>
    </div>
  );
}
