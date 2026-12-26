import type { ReactNode } from "react";
import { Lanyard } from "./lanyard";
import styles from "./id-card.module.css";

// The visitor sees the photo first. The other side shows the logo and what Rizky is open to.
export function IdCard({ photo, name, caption, role, status, label, still, className }: {
  photo: ReactNode;
  name: string;
  caption: string;
  role: string;
  status?: string;
  label: string;
  still?: boolean;
  className?: string;
}) {
  return (
    <Lanyard
      label={label}
      still={still}
      className={className}
      front={
        <span className={styles.front}>
          <span className={styles.photo}>{photo}</span>
          <span className={styles.name}>{name}</span>
          <span className={styles.caption}>{caption}</span>
        </span>
      }
      back={
        <span className={styles.back}>
          <svg viewBox="0 0 64 64" aria-hidden="true" className={styles.logo}>
            <path fill="currentColor" d="M9 8H35.5a16.5 16.5 0 0 1 0 33H20.5V56H9Z" />
            <path fill="none" stroke="currentColor" strokeWidth="11.5" d="M27 35.25C42 35.25 39 50.25 57 50.25" />
            <circle cx="34.5" cy="24.5" r="8.5" fill="#dba548" />
          </svg>
          <span className={styles.role}>{role}</span>
          {status && <span className={styles.status}>{status}</span>}
        </span>
      }
    />
  );
}
