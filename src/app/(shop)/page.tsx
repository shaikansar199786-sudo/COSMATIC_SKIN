// Allowed APIs: /api/bootstrap (logged-in), /api/cart (logged-in), /api/wishlist (heart toggle)
import { HomeView } from "@/features/shop/home";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <HomeView />;
}
