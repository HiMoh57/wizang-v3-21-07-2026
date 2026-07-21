import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function CookiePolicy() {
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

                    <h1 className="text-4xl font-bold tracking-tight mb-4">Cookie Policy</h1>
                    <p className="text-muted-foreground font-mono text-sm mb-12">Last updated: January 18, 2026</p>

                    <div className="prose prose-zinc dark:prose-invert max-w-none">
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            This Cookie Policy explains how Wizang AI Inc. uses cookies and similar technologies to recognize you when you visit our services.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">What Are Cookies?</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Cookies are small data files that are placed on your computer or mobile device when you visit a website. Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, as well as to provide reporting information.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">Strictly Necessary Cookies</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            These cookies are essential for you to browse the website and use its features, such as accessing secure areas of the site.
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-6">
                            <li>**Authentication**: We use Supabase auth tokens to identify you when you sign in.</li>
                            <li>**Security**: We use cookies to detect malicious traffic and enforce rate limits.</li>
                        </ul>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">Analytics Cookies</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            We use minimal, privacy-preserving analytics to understand how our API documentation and dashboard are being used. We do not track you across other websites.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">Managing Cookies</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            You have the right to decide whether to accept or reject cookies. You can exercise your cookie rights by setting your browser controls to accept or refuse cookies.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">Contact</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Questions about our use of cookies? Contact <a href="mailto:privacy@wizang.ai" className="text-primary hover:underline">privacy@wizang.ai</a>.
                        </p>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
