import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, Lock, Eye, ArrowLeft, Bot } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function Safety() {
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
                        Safety in <span className="text-primary">systems.</span>
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                        Safety isn't a policy; it's an engineering constraint. We build guardrails directly into the retrieval pipeline.
                    </p>
                </div>
            </section>

            <section className="py-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid md:grid-cols-2 gap-12">
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Shield className="w-12 h-12 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Hallucination Prevention</h3>
                            <p className="text-muted-foreground mb-6 leading-relaxed">
                                Our core mechanism forces models to ground their responses in verified facts. If we can't verify a fact, we don't return it. We prefer "I don't know" over a hallucination.
                            </p>
                        </div>
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Bot className="w-12 h-12 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Prompt Injection Defense</h3>
                            <p className="text-muted-foreground mb-6 leading-relaxed">
                                We sanitize all inputs before they hit the LLM layer. Our improved intent detection classifiers reject malicious prompt engineering attempts at the edge.
                            </p>
                        </div>
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <AlertTriangle className="w-12 h-12 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Rate Limiting & Abuse</h3>
                            <p className="text-muted-foreground mb-6 leading-relaxed">
                                We enforce strict rate limits per IP and API key. Anomaly detection algorithms monitor for scraping or abusive patterns and automatically throttle offenders.
                            </p>
                        </div>
                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <Eye className="w-12 h-12 text-primary mb-6" />
                            <h3 className="text-2xl font-bold tracking-tight mb-3">Source Attribution</h3>
                            <p className="text-muted-foreground mb-6 leading-relaxed">
                                Every claim returned by Wizang comes with a source citation. We believe transparency is the ultimate safety mechanism for information retrieval.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-24">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight mb-12">Our Safety Principles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                        {[
                            { title: "Accuracy First", desc: "We prioritize factual accuracy and provide source citations for verification." },
                            { title: "Bias Mitigation", desc: "We actively work to reduce bias in our search and ranking algorithms." },
                            { title: "User Control", desc: "Users have full control over their data and can opt out of any features." },
                            { title: "Continuous Improvement", desc: "We regularly audit our systems and update our safety measures." }
                        ].map((principle, i) => (
                            <div key={i} className="bg-background p-6 rounded-xl border border-border/50">
                                <h3 className="font-bold mb-2">{principle.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{principle.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
