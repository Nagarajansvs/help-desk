import type { ReactNode } from "react";

// Puts a small form in the middle of the screen. Used by the login and register pages.
export default function CenteredPage({ children }: { children: ReactNode }) {
  return (
    // 110px is the space the navbar and the page padding already use
    <div
      className="row justify-content-center align-items-center"
      style={{ minHeight: "calc(100dvh - 110px)" }}
    >
      <div
        className="col-md-5 col-lg-5 card p-4"
        style={{ background: "#171c26" }}
      >
        {children}
      </div>
    </div>
  );
}
