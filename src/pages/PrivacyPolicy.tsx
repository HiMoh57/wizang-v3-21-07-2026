import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <Navbar />

      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="mb-8">
            <Link to="/">
              <Button variant="ghost" size="sm" className="pl-0 hover:pl-2 transition-all">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Console
              </Button>
            </Link>
          </div>

          <h1 className="text-4xl font-bold tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground font-mono text-sm mb-12">Last updated: January 18, 2026</p>

          <div className="prose prose-zinc dark:prose-invert max-w-none">
            <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">1. Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              To operate our verified truth infrastructure, we collect:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-6">
              <li>**Identity Data**: Name, email, company affiliation.</li>
              <li>**Technical Data**: IP address, browser fingerprint, API access logs.</li>
              <li>**Usage Data**: Queries submitted to the API, timestamps, and verification status.</li>
              <li>**Payment Data**: Processed securely via our payment processor (we do not store card details).</li>
            </ul>

            <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">2. Zero-Training Policy</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              We fundamentally believe your queries are your intellectual property. **We do not use your API queries or private data to train our foundational models.** Your data is used solely to retrieve and verify the information you requested.
            </p>

            <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">3. Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              We retain API query logs for 30 days to facilitate debugging and provide provenance audit trails. After 30 days, logs are rotated or permanently anonymized, unless you have opted into an extended enterprise retention policy.
            </p>

            <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">4. Data Security</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              We employ SOC-2 compliant security measures, including TLS 1.3 encryption for data in transit and AES-256 for data at rest. Access to production data is strictly limited to engineering staff on a need-to-know basis.
            </p>

            <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">5. Contact</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              For privacy concerns or GDPR/CCPA data requests, contact <a href="mailto:privacy@wizang.ai" className="text-primary hover:underline">privacy@wizang.ai</a>.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
