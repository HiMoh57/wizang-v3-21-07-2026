import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/landing/Hero";
import SocialProof from "@/components/landing/SocialProof";
import FeaturesBento from "@/components/landing/FeaturesBento";
import CTA from "@/components/landing/CTA";

export default function Landing() {
  return (
    <div className="bg-background text-foreground min-h-screen font-sans selection:bg-primary/20">
      <Navbar />
      <main>
        <Hero />
        <SocialProof />
        <FeaturesBento />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
