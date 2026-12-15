"use client";

import { useRouter } from "next/navigation";

/* Catches errors thrown by the root layout itself, so it replaces the whole
   document — styles are inlined because globals.css may not have loaded. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1rem",
          background: "#05070D",
          color: "#F8FAFC",
          fontFamily: "system-ui, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: "28rem",
            width: "100%",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "1rem",
            background: "#0E121C",
            padding: "2rem",
          }}
        >
          <p
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "3.5rem",
              height: "3.5rem",
              borderRadius: "9999px",
              background: "rgba(239,68,68,0.1)",
              color: "#F87171",
              fontSize: "1.5rem",
              fontWeight: 600,
              margin: "0 auto",
            }}
          >
            !
          </p>

          <h1 style={{ fontSize: "1.25rem", marginTop: "1.25rem" }}>
            Something went wrong
          </h1>

          <p style={{ fontSize: "0.875rem", lineHeight: 1.6, color: "#94A3B8", marginTop: "0.75rem" }}>
            The app hit an unexpected error. Try again, or reload the page.
          </p>

          {error?.message ? (
            <p
              style={{
                marginTop: "1rem",
                padding: "0.75rem 1rem",
                borderRadius: "0.75rem",
                background: "rgba(0,0,0,0.35)",
                color: "#64748B",
                fontSize: "0.75rem",
                textAlign: "left",
                wordBreak: "break-word",
              }}
            >
              {error.message}
            </p>
          ) : null}

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              marginTop: "1.75rem",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                border: "none",
                borderRadius: "0.75rem",
                background: "#2563EB",
                color: "#fff",
                padding: "0.625rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>

            <button
              type="button"
              onClick={() => router.push("/")}
              style={{
                borderRadius: "0.75rem",
                background: "transparent",
                color: "#CBD5E1",
                padding: "0.625rem 1.25rem",
                fontSize: "0.875rem",
                border: "1px solid rgba(255,255,255,0.15)",
                cursor: "pointer",
              }}
            >
              Go to home
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
