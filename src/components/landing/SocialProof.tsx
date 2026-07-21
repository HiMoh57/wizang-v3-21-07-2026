import { motion } from 'motion/react';

export default function SocialProof() {
  const stats = [
    { value: '< 200ms', label: 'Cached Response Latency' },
    { value: '80%', label: 'Token Cost Reduction' },
    { value: '99.9%', label: 'API Uptime SLA' },
  ];

  return (
    <section className="relative py-16 border-t border-b border-border/15 bg-muted/50 z-10">
      <div className="container mx-auto px-6 max-w-5xl">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-border/15 text-center"
        >
          {stats.map((stat, index) => (
            <div 
              key={stat.label} 
              className={`flex flex-col items-center justify-center ${index > 0 ? 'pt-8 md:pt-0' : ''}`}
            >
              <span className="font-mono text-5xl md:text-[64px] font-bold tracking-tighter text-foreground mb-2 leading-none">
                {stat.value}
              </span>
              <span className="text-[12px] font-bold text-muted-foreground tracking-widest uppercase mt-2">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
