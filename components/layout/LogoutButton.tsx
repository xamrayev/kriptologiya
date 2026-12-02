"use client";

export function LogoutButton() {
  return (
    <button
      className="linkbtn"
      title="Chiqish"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        location.href = "/";
      }}
    >
      ⎋ Chiqish
    </button>
  );
}
