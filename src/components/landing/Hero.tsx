import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-32 pb-20">
      {/* Minimal grid background */}
      <div className="absolute inset-0 z-0 grid-pattern opacity-50 pointer-events-none" />

      <div className="relative z-10 container mx-auto px-6 max-w-5xl text-center">
        {/* Status Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-border/15 bg-muted/50 text-[13px] font-medium text-muted-foreground"
        >
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span>Wizang v3.0 — Production Ready</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-6xl md:text-[88px] font-bold tracking-tighter leading-[0.95] text-balance mb-8 text-foreground"
        >
          The real-time data layer
          <br />for AI that needs truth.
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-[18px] md:text-[20px] text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed text-pretty font-medium"
        >
          Connect your AI applications to live web data in milliseconds. 
          Cut token costs by 80% with semantic caching, and replace your entire RAG pipeline with a single API call.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24"
        >
          <Link to="/signup">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-[44px] px-8 rounded-full text-[16px] font-semibold transition-colors shadow-none">
              Get API Key
            </Button>
          </Link>
          <Link to="/developer/docs">
            <Button variant="outline" className="border-border/15 bg-card hover:bg-muted text-foreground h-[44px] px-8 rounded-full text-[16px] font-semibold transition-colors shadow-none">
              Read Docs
            </Button>
          </Link>
        </motion.div>

        {/* Code Demo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto max-w-3xl"
        >
          <div className="rounded-[10px] border border-border/15 bg-[#202020] overflow-hidden text-left shadow-lg">
             <div className="flex items-center px-4 py-3 border-b border-[#ffffff33]">
               <div className="flex gap-1.5">
                 <div className="w-2.5 h-2.5 rounded-full bg-[#ffffff33]" />
                 <div className="w-2.5 h-2.5 rounded-full bg-[#ffffff33]" />
                 <div className="w-2.5 h-2.5 rounded-full bg-[#ffffff33]" />
               </div>
               <div className="mx-auto text-[12px] text-[#888] font-mono font-medium">app.ts</div>
             </div>
             <div className="p-6 font-mono text-[14px] leading-relaxed overflow-x-auto text-[#fcfcfc]">
               <span className="text-[#ea2804]">import</span> <span className="text-[#fcfcfc]">{'{ Wizang }'}</span> <span className="text-[#ea2804]">from</span> <span className="text-[#bbbbbb]">'wizang-js'</span>;<br/>
               <br/>
               <span className="text-[#ea2804]">const</span> <span className="text-[#fcfcfc]">wizang</span> = <span className="text-[#ea2804]">new</span> <span className="text-[#fcfcfc]">Wizang</span>(process.env.WIZANG_KEY);<br/>
               <br/>
               <span className="text-[#8d8d8d]"># Fetch real-time, grounded data</span><br/>
               <span className="text-[#ea2804]">const</span> <span className="text-[#fcfcfc]">{'{ answer, sources }'}</span> = <span className="text-[#ea2804]">await</span> wizang.<span className="text-[#fcfcfc]">enrich</span>({'{'}<br/>
               &nbsp;&nbsp;query: <span className="text-[#bbbbbb]">"Latest breakthroughs in quantum computing"</span>,<br/>
               {'});'}<br/>
               <br/>
               <span className="text-[#8d8d8d]"># Verified answer in ~200ms (cached)</span><br/>
               console.<span className="text-[#fcfcfc]">log</span>(answer);
             </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
