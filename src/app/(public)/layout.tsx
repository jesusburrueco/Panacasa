import { SiteHeader } from "@/components/layout/SiteHeader";
import { CartRoot } from "@/components/cart/CartRoot";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { FloatingCartBar } from "@/components/cart/FloatingCartBar";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CartRoot>
      <div className="flex flex-1 flex-col pb-32 md:pb-0">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
      </div>
      <FloatingCartBar />
      <MobileNav />
    </CartRoot>
  );
}
