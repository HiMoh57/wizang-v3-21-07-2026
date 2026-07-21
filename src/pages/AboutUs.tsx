import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function AboutUs() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

            {/* Hero */}
            <section className="pt-32 pb-24 border-b border-border/15">
                <div className="container mx-auto px-6 max-w-5xl">
                    <h1 className="text-6xl md:text-[88px] font-bold tracking-tighter mb-8 leading-[0.95]">
                        We are indexing <br className="hidden md:block" />
                        <span className="text-primary">the world's truth.</span>
                    </h1>
                    <p className="text-[20px] text-muted-foreground leading-relaxed max-w-2xl font-medium">
                        Wizang is the infrastructure layer that grounds Artificial Intelligence in reality.
                        We believe that for AI to be useful, it must be accountable.
                    </p>
                </div>
            </section>

            {/* Infrastructure Stats */}
            <section className="py-24 bg-muted/50 border-b border-border/15">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
                        <div className="space-y-2">
                            <div className="text-4xl md:text-5xl font-bold font-mono tracking-tighter">2-3<span className="text-muted-foreground text-[24px]">s</span></div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono font-bold">Fresh Query Latency</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-4xl md:text-5xl font-bold font-mono tracking-tighter">10B<span className="text-primary text-[24px]">+</span></div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono font-bold">Facts Indexed</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-4xl md:text-5xl font-bold font-mono tracking-tighter">99.99<span className="text-muted-foreground text-[24px]">%</span></div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono font-bold">Uptime SLA</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-4xl md:text-5xl font-bold font-mono tracking-tighter">SOC-2</div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono font-bold">Compliance</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Narrative / Mission */}
            <section className="py-24">
                <div className="container mx-auto px-6 max-w-4xl">
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <h2 className="text-4xl font-bold tracking-tight mb-8">The Hallucination Problem</h2>
                        <p className="text-muted-foreground text-[18px] leading-relaxed mb-8">
                            Large Language Models are probabilistic reasoning engines, not knowledge bases. They are frozen in time, hallucinate facts, and lack access to the changing world.
                            <br /><br />
                            We are solving this by building the world's most verifiable real-time knowledge API on Deno Edge. Powered by Groq's ultra-fast inference and Gemini's deep reasoning, we don't just scrape the web; we cryptographically verify the source of every claim, allowing developers to build AI agents that can cite their sources with mathematical certainty.
                        </p>
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="py-24 bg-muted/30 border-t border-border/15">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="mb-20">
                        <h2 className="text-4xl font-bold tracking-tight mb-4">Leadership</h2>
                        <p className="text-muted-foreground text-[18px]">Engineering looking for the truth.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                name: "Mohit Rai",
                                role: "Founder & CEO",
                                bio: "Previously scaled data infrastructure to 10M+ users.",
                                image: "https://media.licdn.com/dms/image/v2/D4E03AQHwlZuUxxbLww/profile-displayphoto-scale_200_200/B4EZkK5IH9GYAc-/0/1756824374431?e=1767225600&v=beta&t=7SA70GPlTqYqP8_9vtNhe2LLhRRDsEXOpPVs3rwK2Js"
                            },
                            {
                                name: "Sarah Chen",
                                role: "Chief Technology Officer",
                                bio: "Architecting the provenance layer and distributed crawler. Former staff engineer at large-scale search infrastructure platforms.",
                                image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400&h=400"
                            },
                        ].map((member, i) => (
                            <div key={i} className="group relative overflow-hidden rounded-[10px] border border-border/15 bg-card transition-colors hover:border-border/30 shadow-sm">
                                <div className="aspect-square overflow-hidden bg-muted">
                                    <img src={member.image} alt={member.name} className="w-full h-full object-cover grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:scale-105" />
                                </div>
                                <div className="p-8">
                                    <h3 className="font-bold text-[20px] mb-1">{member.name}</h3>
                                    <div className="text-primary text-[13px] font-mono font-bold mb-4">{member.role}</div>
                                    <p className="text-muted-foreground text-[15px] leading-relaxed">{member.bio}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Join Us CTA */}
            <section className="py-32 text-center border-t border-border/15 bg-background">
                <h2 className="text-4xl md:text-[56px] font-bold tracking-tighter mb-6">Build the future of truth.</h2>
                <p className="text-muted-foreground mb-10 text-[18px] font-medium">We are hiring engineers in San Francisco and Remote.</p>
                <a href="mailto:ideopark.help@gmail.com">
                    <Button variant="outline" className="h-[44px] px-8 rounded-full border-border/15 hover:bg-muted text-foreground shadow-none font-semibold">
                        Get in Touch
                    </Button>
                </a>
            </section>

            <Footer />
        </div>
    );
}
