import Link from "next/link";
import { LogoutButton } from "./LogoutButton";
import { initials } from "./initials";

export function TopBar({ right, who }: { right?: React.ReactNode; who?: string | null }) {
  return (
    <header className="top">
      <Link href="/" className="logo" style={{ color: "inherit", textDecoration: "none" }}>
        <i>🔐</i>
        <span>KriptoLab</span>
      </Link>
      <div style={{ flex: 1 }} />
      {right}
      {who && (
        <div className="user">
          <div className="avatar">
            <span>{initials(who)}</span>
            <em>{who}</em>
          </div>
          <LogoutButton />
        </div>
      )}
    </header>
  );
}
