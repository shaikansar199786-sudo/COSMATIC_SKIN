import { AccountLayout } from "@/features/shop/account/AccountLayout";

export default function AccountSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountLayout>{children}</AccountLayout>;
}

