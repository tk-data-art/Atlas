import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s · Atlas", default: "Atlas" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
