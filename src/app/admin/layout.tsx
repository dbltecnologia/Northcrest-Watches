import type { Metadata } from "next";

// Applies to /admin and /admin/login (the login page is a client component and cannot export metadata).
export const metadata: Metadata = {
  title: "Admin | Northcrest Watches",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
