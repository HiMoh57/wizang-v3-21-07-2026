import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

export default function CTA() {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden border-t border-border">
      <div className="relative z-10 container mx-auto px-6 max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-[12px] p-12 md:p-16 border border-border bg-card shadow-sm relative overflow-hidden"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-foreground text-balance">
            Start building with verified intelligence.
          </h2>
          <p className="text-[16px] md:text-[18px] text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
            Free tier includes 1,000 verified claims per month. No credit card required. Up and running in under five minutes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-7 rounded-[6px] text-[14px] font-medium transition-colors shadow-none group">
                Get Started Free
                <ChevronRight className="w-4 h-4 ml-1.5 opacity-70 group-hover:opacity-100 transition-opacity" />
              </Button>
            </Link>
            <Link to="/contact-sales" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto border-border hover:bg-muted text-foreground h-11 px-7 rounded-[6px] text-[14px] font-medium transition-colors shadow-none">
                Talk to Us
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
