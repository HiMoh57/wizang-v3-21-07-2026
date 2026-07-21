import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { CheckCircle2, Shield, Activity, Users, ArrowLeft } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function Trust() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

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

                    <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-8 leading-[1.1]">
                        Built on <span className="text-primary">transparency.</span>
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                        Trust isn't given; it's verified. We provide full visibility into our uptime, security, and decision-making.
                    </p>
                </div>
            </section>

            <section className="py-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Activity className="w-8 h-8 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">99.9% Uptime</h3>
                            <p className="text-muted-foreground mb-6">
                                We guarantee high availability. Our status page provides real-time updates on system health.
                            </p>
                            <a href="https://status.wizang.ai" className="text-sm font-mono text-primary hover:underline flex items-center gap-2">
                                View Status Page &rarr;
                            </a>
                        </div>
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Shield className="w-8 h-8 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Data Integrity</h3>
                            <p className="text-muted-foreground mb-6">
                                We cryptographically verify the provenance of every fact we serve. You don't have to trust us; you can verify the chain.
                            </p>
                        </div>
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Users className="w-8 h-8 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Human Support</h3>
                            <p className="text-muted-foreground mb-6">
                                Enterprise customers get a dedicated Slack channel with our engineering team. No bots, just engineers.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-24">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight mb-12">Our Commitments</h2>
                    <div className="space-y-4 text-left max-w-2xl mx-auto">
                        {[
                            "We will never sell your data to third parties.",
                            "We will notify you of any security incidents within 24 hours.",
                            "We will maintain our 99.9% uptime SLA or provide 10x credits.",
                            "We will default to open-sourcing our non-core infrastructure.",
                            "We will always prioritize correctness over latency."
                        ].map((commitment, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 rounded-lg hover:bg-secondary/30 transition-colors">
                                <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                                <p className="text-lg text-foreground font-light">{commitment}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
