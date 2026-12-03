// Allowed APIs: /api/bootstrap (logged-in), /api/cart (logged-in), /api/wishlist (heart toggle)
import { HomeView } from "@/features/shop/home";

export const revalidate = 300;

export default function HomePage() {
  return <HomeView />;
}
