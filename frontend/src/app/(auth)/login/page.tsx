import { redirect } from "next/navigation";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata = { title: "Login · Atlas" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const params = await searchParams;
  const message = params.message;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-6">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="text-[var(--ink)] text-2xl mb-2"
            style={{ fontFamily: "var(--font-ui)", fontWeight: 700 }}
          >
            Atlas
          </h1>
          <p
            className="text-sm"
            style={{ fontFamily: "var(--font-body)", color: "var(--ink-secondary)", lineHeight: 1.6 }}
          >
            Investment intelligence, not stock recommendations.
          </p>
        </div>

        {/* Card */}
        <div
          className="section-card"
          style={{ padding: "32px", marginBottom: 0 }}
        >
          <LoginForm />
          {message && (
            <p
              className="text-sm mt-5 text-center"
              style={{ color: "var(--accent)", fontFamily: "var(--font-ui)" }}
            >
              {message}
            </p>
          )}
          <p
            className="text-sm mt-5 text-center"
            style={{ fontFamily: "var(--font-ui)", color: "var(--ink-muted)" }}
          >
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              style={{ color: "var(--accent)", textDecoration: "none" }}
              className="hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
