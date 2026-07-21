import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Shield, Zap, Users, BarChart3, Lock, Globe, ArrowLeft, ArrowRight } from 'lucide-react';
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function BusinessOverview() {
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
                Back to Home
              </Button>
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-mono mb-8 text-muted-foreground">
            <Building2 className="w-3 h-3" />
            For Enterprise
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
            Intelligence at <br /><span className="text-primary">global scale.</span>
          </h1>

          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl font-light mb-12">
            Power your mission-critical applications with verifiable, real-time data.
            SOC 2 Type II compliant, 99.9% uptime SLA, and dedicated engineering support.
          </p>

          <div className="flex flex-col md:flex-row gap-4">
            <Link to="/contact-sales">
              <Button size="lg" className="h-12 px-8 text-base">Book a Demo</Button>
            </Link>
            <Link to="/solutions">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base">Explore Solutions</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-b border-border/40 bg-secondary/10">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "99.9%", label: "Uptime SLA" },
              { value: "50ms", label: "Global Latency" },
              { value: "ISO/SOC2", label: "Compliance" },
              { value: "24/7", label: "Support" }
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-bold tracking-tight mb-1">{stat.value}</div>
                <div className="text-xs font-mono uppercase text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 border-b border-border/40">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-left mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Enterprise primitives</h2>
            <p className="text-muted-foreground text-lg">Built for organizations that cannot afford hallucinations.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <Shield className="w-6 h-6" />, title: "Security First", desc: "SOC 2 Type II certified. Encryption at rest and in transit. Private VPC peering available." },
              { icon: <Zap className="w-6 h-6" />, title: "High Throughput", desc: "Process millions of requests per minute without degradation. Auto-scaling infrastructure." },
              { icon: <BarChart3 className="w-6 h-6" />, title: "Audit & Compliance", desc: "Full audit trails of every query and response for regulatory compliance." },
              { icon: <Users className="w-6 h-6" />, title: "Dedicated Support", desc: "Shared Slack channel with our engineering team for instant resolution." },
              { icon: <Lock className="w-6 h-6" />, title: "Data Privacy", desc: "Zero retention options. We never train on your data. GDPR & CCPA compliant." },
              { icon: <Globe className="w-6 h-6" />, title: "Data Sovereignty", desc: "Regional routing options to ensure data stays within specific jurisdictions." }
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

      {/* Use Cases */}
      <section className="py-24">
        <div className="container mx-auto px-6 max-w-6xl">
          <h2 className="text-3xl font-bold tracking-tight mb-12">Industry Solutions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { industry: "Financial Services", use: "Real-time market data for trading algorithms and risk assessment." },
              { industry: "Legal Tech", use: "Current case law, regulations, and multi-jurisdictional compliance." },
              { industry: "Healthcare", use: "Up-to-date medical research retrieval and drug interaction databases." },
              { industry: "Defense", use: "Secure, on-premise deployment options for classified environments." }
            ].map((item, i) => (
              <div key={i} className="group p-6 rounded-xl border border-border/50 bg-background hover:bg-secondary/20 transition-all cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-foreground">{item.industry}</h3>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <p className="text-muted-foreground leading-relaxed">{item.use}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
