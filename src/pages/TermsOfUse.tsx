import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function TermsOfUse() {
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

                    <h1 className="text-4xl font-bold tracking-tight mb-4">Terms of Service</h1>
                    <p className="text-muted-foreground font-mono text-sm mb-12">Last updated: January 18, 2026</p>

                    <div className="prose prose-zinc dark:prose-invert max-w-none">
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            These Terms of Service ("Terms") cover your use of and access to the services, client software, and websites ("Services") provided by Wizang AI Inc.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">1. Acceptance of Terms</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            By accessing and using Wizang's services, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">2. API License</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Subject to your compliance with these Terms, we grant you a limited, non-exclusive, non-sublicensable, non-transferable license to access and use the API to develop, test, and support your Application.
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-6">
                            <li>You may not modify, distribute, or create derivative works based on the API.</li>
                            <li>You may not use the API for any illegal or unauthorized purpose.</li>
                            <li>You may not attempt to reverse engineer or attempt to derive source code.</li>
                        </ul>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">3. Usage Limits</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            You agree to comply with usage limits and quotas associated with your account tier. We reserve the right to enforce rate limits and/or suspend access for excessive usage that degrades service quality for others.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">4. Payment & Billing</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Fees are billed monthly in arrears based on usage or in advance for subscription tiers. All fees are non-refundable. You are responsible for all applicable taxes.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">5. Disclaimer</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            THE SERVICES ARE PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">6. Limitation of Liability</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            IN NO EVENT SHALL WIZANG BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES.
                        </p>

                        <h2 className="text-2xl font-bold tracking-tight mt-12 mb-4">7. Contact</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Questions about these Terms? Contact us at <a href="mailto:legal@wizang.ai" className="text-primary hover:underline">legal@wizang.ai</a>.
                        </p>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
