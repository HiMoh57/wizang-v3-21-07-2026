import { motion } from 'motion/react';
import { Zap, Globe, Code, ShieldCheck } from 'lucide-react';

export default function FeaturesBento() {
  const features = [
    {
      icon: Zap,
      title: 'Semantic Caching',
      description: '~200ms cached response time. Our edge HNSW index uses a >0.90 similarity threshold to understand query intent, bypassing the LLM entirely for similar requests.',
    },
    {
      icon: Globe,
      title: 'Web Grounding',
      description: 'Live web search data fed directly into your LLM contexts. Eliminate training cutoffs and ensure your models always speak the current truth.',
    },
    {
      icon: Code,
      title: 'One API Call',
      description: 'Replace your entire RAG stack — vector database, proxy scraper, HTML parser, and ranker — with a single developer-first REST endpoint.',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Claims',
      description: 'Every fact retrieval includes precise source URLs, extraction timestamps, and confidence scores. Real-time grounding with full provenance.',
    },
  ];

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="container mx-auto px-6 max-w-5xl">
        {/* Section Header */}
        <div className="text-center mb-20 max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-[48px] font-bold tracking-tight mb-6 text-foreground leading-[1.1]">
            Built for agentic performance.
          </h2>
          <p className="text-[18px] text-muted-foreground font-medium">
            Everything your LLM needs to connect with the real-time web, simplified into infrastructure.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="bg-card border border-border/15 rounded-[10px] p-8 transition-colors hover:border-border/30 shadow-sm"
              >
                <div className="w-12 h-12 rounded-[8px] bg-background border border-border/15 flex items-center justify-center text-foreground mb-6 shadow-sm">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-[18px] font-bold mb-3 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
