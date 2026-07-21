import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Code2, Zap, Shield, BarChart3, Terminal, Book, ArrowLeft, Cpu, Globe } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function PlatformOverview() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

            {/* Hero */}
            <section className="pt-32 pb-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="mb-8">
                        <Link to="/">
                            <Button variant="ghost" size="sm" className="pl-0 hover:pl-2 transition-all">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Console
                            </Button>
                        </Link>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-mono mb-8 text-muted-foreground">
                        <Terminal className="w-3 h-3" />
                        Build on Truth
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
                        The API for <br /><span className="text-primary">verified intelligence.</span>
                    </h1>

                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-light mb-12">
                        A simple, type-safe interface to the world's knowledge. Integrate real-time, verified facts into your AI applications in minutes.
                    </p>

                    <div className="flex flex-col md:flex-row gap-4 mb-16">
                        <Link to="/login">
                            <Button size="lg" className="h-12 px-8 text-base">Get API Key</Button>
                        </Link>
                        <Link to="/developer/docs">
                            <Button size="lg" variant="outline" className="h-12 px-8 text-base">Read Documentation</Button>
                        </Link>
                    </div>

                    {/* Code Example */}
                    <div className="rounded-xl border border-border/50 bg-secondary/10 overflow-hidden shadow-2xl">
                        <div className="flex items-center px-4 py-2 border-b border-border/50 bg-secondary/20">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                            </div>
                            <div className="ml-4 text-xs font-mono text-muted-foreground">example.ts</div>
                        </div>
                        <div className="p-6 overflow-x-auto">
                            <pre className="text-sm font-mono leading-relaxed">
                                <span className="text-purple-400">import</span> {"{ Wizang }"} <span className="text-purple-400">from</span> <span className="text-green-400">'wizang-js'</span>;

                                <span className="text-muted-foreground">// Initialize client</span>
                                <span className="text-purple-400">const</span> client = <span className="text-purple-400">new</span> Wizang(process.env.WIZANG_API_KEY);

                                <span className="text-purple-400">const</span> result = <span className="text-purple-400">await</span> client.enrich({"{"}
                                query: <span className="text-green-400">"Latest stock price of Tesla"</span>,
                                verificationLevel: <span className="text-green-400">"strict"</span>
                                {"}"});

                                console.log(result.answer);
                                <span className="text-muted-foreground">// "Tesla (TSLA) is trading at $242.50..."</span>
                            </pre>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-24 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="text-left mb-16">
                        <h2 className="text-3xl font-bold tracking-tight mb-4">Infrastructure primitives</h2>
                        <p className="text-muted-foreground text-lg">Everything you need to ship reliable agents.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: <Zap className="w-6 h-6" />, title: "Low Latency", desc: "Global edge network ensures sub-50ms verified responses." },
                            { icon: <Shield className="w-6 h-6" />, title: "Type Safety", desc: "End-to-end type safety with our official TypeScript SDK." },
                            { icon: <Globe className="w-6 h-6" />, title: "Global Index", desc: "Access to real-time data from financial, news, and weather sources." },
                            { icon: <BarChart3 className="w-6 h-6" />, title: "Observability", desc: "Built-in tracing and analytics for all your AI interactions." },
                            { icon: <Cpu className="w-6 h-6" />, title: "Semantic Caching", desc: "Automatic semantic caching reduces costs and latency." },
                            { icon: <Book className="w-6 h-6" />, title: "Developer First", desc: "World-class documentation, active Discord community, and 24/7 support." }
                        ].map((feature, i) => (
                            <div key={i} className="p-6 rounded-xl border border-border/50 bg-background hover:border-primary/50 transition-colors">
                                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                                <p className="text-muted-foreground leading-relaxed text-sm">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* API Endpoints */}
            <section className="py-24 bg-secondary/20">
                <div className="container mx-auto px-6 max-w-5xl">
                    <h2 className="text-3xl font-bold tracking-tight mb-12 text-center">Core Endpoints</h2>

                    <div className="space-y-4">
                        {[
                            { method: "POST", endpoint: "/v1/enrich", desc: "Retrieve verified answers with citations" },
                            { method: "POST", endpoint: "/v1/search", desc: "Semantic search over the live web" },
                            { method: "GET", endpoint: "/v1/usage", desc: "Programmatic access to usage stats" }
                        ].map((api, i) => (
                            <div key={i} className="group bg-background border border-border/50 rounded-xl p-6 flex items-center gap-6 hover:border-primary/50 transition-colors cursor-pointer">
                                <Badge variant="outline" className="font-mono text-xs py-1 px-2 border-primary/20 text-primary bg-primary/5">
                                    {api.method}
                                </Badge>
                                <div className="flex-1">
                                    <div className="font-mono text-sm font-semibold tracking-tight">{api.endpoint}</div>
                                    <div className="text-muted-foreground text-sm mt-1">{api.desc}</div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link to="/developer/docs">
                                        <Button variant="ghost" size="sm" className="h-8 text-xs">Docs &rarr;</Button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
