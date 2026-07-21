import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Eye, FileCheck, Server, AlertCircle, ArrowLeft } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function Security() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

            {/* Hero */}
            <section className="pt-32 pb-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-4xl">
                    <div className="mb-8">
                        <Link to="/">
                            <Button variant="ghost" size="sm" className="pl-0 hover:pl-2 transition-all">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Console
                            </Button>
                        </Link>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-mono mb-8 text-muted-foreground">
                        <Shield className="w-3 h-3" />
                        SOC 2 Type II Compliant
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-8 leading-[1.1]">
                        Security is <br /><span className="text-primary">existential.</span>
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                        We don't just secure your data; we secure the truth. Our infrastructure is built with a zero-trust architecture from the ground up.
                    </p>
                </div>
            </section>

            {/* Core Pillars */}
            <section className="py-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                                <Lock className="w-6 h-6 text-foreground" />
                            </div>
                            <h3 className="text-xl font-bold">End-to-End Encryption</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                All data is encrypted in transit via TLS 1.3 and at rest using AES-256. API keys are hashed using Argon2id.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                                <Server className="w-6 h-6 text-foreground" />
                            </div>
                            <h3 className="text-xl font-bold">Data Isolation</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Customer data is logically isolated. Enterprise customers can opt for single-tenant infrastructure for total physical isolation.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                                <Eye className="w-6 h-6 text-foreground" />
                            </div>
                            <h3 className="text-xl font-bold">Audit Trails</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Every API call, verification, and administrative action is logged to an immutable ledger for compliance and debugging.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Certifications */}
            <section className="py-24 bg-secondary/20 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-6xl">
                    <h2 className="text-3xl font-bold tracking-tight mb-12">Compliance & Standards</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            { name: "SOC 2 Type II", status: "Certified" },
                            { name: "GDPR", status: "Compliant" },
                            { name: "CCPA", status: "Compliant" },
                            { name: "ISO 27001", status: "In Progress" }
                        ].map((cert, i) => (
                            <div key={i} className="flex flex-col items-center justify-center p-8 bg-background border border-border/50 rounded-xl text-center">
                                <FileCheck className="w-8 h-8 text-primary mb-4" />
                                <div className="font-bold mb-1">{cert.name}</div>
                                <div className="text-xs font-mono text-muted-foreground uppercase">{cert.status}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Vulnerability Disclosure */}
            <section className="py-24">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-6" />
                    <h2 className="text-3xl font-bold tracking-tight mb-4">Responsible Disclosure</h2>
                    <p className="text-xl text-muted-foreground font-light mb-8 max-w-2xl mx-auto">
                        We value the research community. If you believe you have found a vulnerability, please report it to us immediately.
                    </p>
                    <a href="mailto:security@wizang.ai">
                        <Button className="h-12 px-8 text-base">
                            security@wizang.ai
                        </Button>
                    </a>
                </div>
            </section>

            <Footer />
        </div>
    );
}
