import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Search, Book, MessageCircle, Code, ArrowLeft } from 'lucide-react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function HelpCenter() {
    const [searchQuery, setSearchQuery] = useState('');

    const faqs = [
        {
            category: "Getting Started",
            questions: [
                { q: "How do I get an API key?", a: "Sign up for a free account at wizang.ai/login, then navigate to the Developer Dashboard to generate your first API key." },
                { q: "What's included in the free tier?", a: "The free tier includes 1,000 API requests per month, access to all core endpoints, and community support." },
                { q: "How do I make my first API call?", a: "Install our SDK (npm install wizang-js) or make a POST request to /v1/enrich with your API key in the Authorization header." }
            ]
        },
        {
            category: "Billing & Pricing",
            questions: [
                { q: "How does billing work?", a: "We bill monthly based on your usage. You're charged only for requests beyond your plan's included quota." },
                { q: "Can I upgrade or downgrade my plan?", a: "Yes, you can change your plan at any time from the dashboard. Changes take effect immediately." },
                { q: "Do you offer refunds?", a: "We offer prorated refunds for annual plans within 30 days of purchase. Monthly plans are non-refundable." }
            ]
        },
        {
            category: "Technical",
            questions: [
                { q: "What's the API rate limit?", a: "Rate limits vary by plan: Free (60 req/min), Pro (600 req/min), Enterprise (custom)." },
                { q: "How do I handle errors?", a: "Our API returns standard HTTP status codes. Check the 'error' field in the response for details." },
                { q: "Can I cache responses?", a: "Yes! We recommend caching responses for 5-60 minutes depending on your use case." }
            ]
        },
        {
            category: "Security & Privacy",
            questions: [
                { q: "Is my data secure?", a: "Yes. All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We're SOC 2 Type II certified." },
                { q: "Do you use my queries to train models?", a: "No. We never use your API queries to train models or share them with third parties." },
                { q: "How long do you store my data?", a: "API logs are retained for 90 days for debugging. You can request deletion at any time." }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

            <section className="pt-32 pb-12 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <div className="mb-8 flex justify-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-mono text-muted-foreground">
                            Help Center
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">How can we help?</h1>
                    <div className="relative max-w-2xl mx-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search for answers..."
                            className="w-full pl-12 pr-4 py-6 text-lg bg-secondary/50 border-border focus-visible:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </section>

            <section className="py-12 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-4xl">
                    <div className="grid md:grid-cols-3 gap-6 mb-16">
                        {[
                            { icon: <Book className="w-6 h-6" />, title: "Documentation", desc: "API reference and guides", link: "/developer/docs" },
                            { icon: <MessageCircle className="w-6 h-6" />, title: "Contact Support", desc: "Get help from our team", link: "/contact-support" },
                            { icon: <Code className="w-6 h-6" />, title: "Status Page", desc: "Check system status", link: "https://status.wizang.ai" }
                        ].map((item, i) => (
                            <Link key={i} to={item.link} className="block group">
                                <div className="p-6 rounded-xl border border-border/50 bg-background hover:bg-secondary/20 transition-all">
                                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground mb-4 group-hover:scale-110 transition-transform">
                                        {item.icon}
                                    </div>
                                    <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <h2 className="text-3xl font-bold tracking-tight mb-8">Frequently Asked Questions</h2>

                    {faqs.map((category, i) => (
                        <div key={i} className="mb-12">
                            <h3 className="text-xl font-bold mb-4 text-foreground">{category.category}</h3>
                            <Accordion type="single" collapsible className="space-y-3">
                                {category.questions.map((faq, j) => (
                                    <AccordionItem key={j} value={`${i}-${j}`} className="border border-border/50 rounded-lg px-4 data-[state=open]:bg-secondary/10">
                                        <AccordionTrigger className="text-left font-medium hover:no-underline py-4">
                                            {faq.q}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                                            {faq.a}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    ))}
                </div>
            </section>

            <section className="py-24">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight mb-4">Still have questions?</h2>
                    <p className="text-muted-foreground mb-8 text-lg">Our support team is here to help.</p>
                    <Link to="/contact-support">
                        <Button size="lg" className="h-12 px-8">Contact Support</Button>
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    );
}
