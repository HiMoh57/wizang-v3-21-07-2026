import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, ShieldCheck } from "lucide-react"
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function Pricing() {
    const tiers = [
        {
            name: "Developer",
            price: "$0",
            description: "For rapid prototyping and hobby projects.",
            features: [
                "1,000 Verified Claims / month",
                "Standard Global Latency",
                "Community Discord Support",
                "1 API Key"
            ],
            cta: "Start Building",
            href: "/signup",
            variant: "outline" as const
        },
        {
            name: "Production",
            price: "$49",
            period: "/month",
            description: "For scaling applications requiring high throughput.",
            features: [
                "100,000 Verified Claims / month",
                "Priority Edge Network",
                "Direct Email Support",
                "10 API Keys",
                "Advanced Provenance Logs"
            ],
            cta: "Go Production",
            href: "/signup",
            variant: "default" as const,
            popular: true
        },
        {
            name: "Enterprise",
            price: "Custom",
            description: "For mission-critical infrastructure.",
            features: [
                "Unlimited Volume",
                "Dedicated Edge Nodes",
                "99.99% Uptime SLA",
                "SSO & Custom Audit Retention",
                "Slack Connect Channel"
            ],
            cta: "Contact Sales",
            href: "/contact-sales",
            variant: "outline" as const
        }
    ]

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/20">
            <Navbar />

            <main className="flex-1 py-32 px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-24">
                    <div className="text-center space-y-6 max-w-3xl mx-auto">
                        <h1 className="text-5xl md:text-[64px] font-bold tracking-tighter leading-[1.0]">Predictable infrastructure pricing.</h1>
                        <p className="text-xl text-muted-foreground font-medium">
                            Pay only for the verified claims you generate. No hidden fees for "search" or "indexing".
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {tiers.map((tier) => (
                            <Card key={tier.name} className={`relative flex flex-col border border-border/15 shadow-sm rounded-[16px] overflow-hidden ${tier.popular ? 'bg-[#202020] text-[#fcfcfc]' : 'bg-card text-foreground'}`}>
                                {tier.popular && (
                                    <div className="absolute top-0 right-0 p-5">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-primary text-primary-foreground uppercase tracking-widest">
                                            Recommended
                                        </span>
                                    </div>
                                )}
                                <CardHeader className="pb-8 pt-10">
                                    <CardTitle className="text-[28px] font-bold">{tier.name}</CardTitle>
                                    <CardDescription className={`text-[16px] mt-3 ${tier.popular ? 'text-[#bbbbbb]' : 'text-muted-foreground'}`}>{tier.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 space-y-8">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-6xl font-bold tracking-tighter">{tier.price}</span>
                                        {tier.period && <span className={`font-mono text-[14px] ${tier.popular ? 'text-[#8d8d8d]' : 'text-muted-foreground'}`}>{tier.period}</span>}
                                    </div>
                                    <div className="space-y-4">
                                        <div className={`text-[15px] font-semibold ${tier.popular ? 'text-[#fcfcfc]' : 'text-foreground'}`}>Includes:</div>
                                        <ul className="space-y-4">
                                            {tier.features.map((feature) => (
                                                <li key={feature} className={`flex items-start gap-3 text-[15px] ${tier.popular ? 'text-[#bbbbbb]' : 'text-muted-foreground'}`}>
                                                    <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-8 pb-10">
                                    <Link to={tier.href} className="w-full">
                                        <Button 
                                            className={`w-full h-12 text-[16px] font-semibold shadow-none rounded-full ${tier.variant === 'outline' ? 'border-border/15 hover:bg-muted text-foreground' : 'bg-primary hover:bg-primary/90 text-primary-foreground'}`} 
                                            variant={tier.variant === 'outline' ? 'outline' : 'default'}
                                        >
                                            {tier.cta}
                                        </Button>
                                    </Link>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>

                    {/* FAQ Section */}
                    <div className="max-w-3xl mx-auto pt-24">
                        <h2 className="text-3xl font-bold mb-10 text-center tracking-tight">Frequently Asked Questions</h2>
                        <div className="space-y-6">
                            <div className="border border-border/15 rounded-[10px] p-8 bg-card shadow-sm">
                                <h3 className="font-bold mb-3 text-[18px]">What counts as a "Claim"?</h3>
                                <p className="text-muted-foreground text-[16px] leading-relaxed">
                                    A claim is a single verified fact retrieval. If you ask "Who is the CEO of Apple?", that is one claim. Follow-up clarifications are also counted as claims.
                                </p>
                            </div>
                            <div className="border border-border/15 rounded-[10px] p-8 bg-card shadow-sm">
                                <h3 className="font-bold mb-3 text-[18px]">Do you offer volume discounts?</h3>
                                <p className="text-muted-foreground text-[16px] leading-relaxed">
                                    Yes, for volumes exceeding 1M claims/month, please contact our enterprise sales team for reserved instance pricing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
