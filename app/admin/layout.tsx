import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Panel | Swarmayi Music Academy',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
