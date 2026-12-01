import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturedStudios from "@/components/FeaturedStudios";
import CategorySection from "@/components/CategorySection";
import HowItWorks from "@/components/HowItWorks";
import HostGuarantee from "@/components/HostGuarantee";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-950">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CategorySection />
        <FeaturedStudios />
        <HowItWorks />
        <HostGuarantee />
      </main>
      <Footer />
    </div>
  );
}
