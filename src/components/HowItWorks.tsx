import { Search, Database, Cpu, Sparkles } from "lucide-react";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Ask Your Question",
    description: "Type your query in natural language - just like talking to a colleague.",
  },
  {
    icon: Database,
    step: "02",
    title: "Real-Time Data Retrieval",
    description: "Our system instantly scans thousands of sources across the web.",
  },
  {
    icon: Cpu,
    step: "03",
    title: "AI Processing",
    description: "Advanced AI models analyze and synthesize the most relevant information.",
  },
  {
    icon: Sparkles,
    step: "04",
    title: "Get Your Answer",
    description: "Receive a clear, accurate answer with verified sources in seconds.",
  },
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="relative py-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <span className="text-sm font-semibold text-primary">How It Works</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold gradient-text">
            From question to answer in seconds
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our intelligent pipeline combines real-time data with advanced AI reasoning
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" style={{ transform: 'translateY(-50%)' }} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {/* Card */}
                  <div className="relative glass-card p-8 rounded-2xl hover:glass-card-elevated transition-all duration-500 group">
                    {/* Step Number */}
                    <div className="absolute -top-4 -left-4 w-12 h-12 rounded-xl bg-gradient-hero flex items-center justify-center font-display font-bold text-white shadow-glow">
                      {step.step}
                    </div>

                    {/* Icon */}
                    <div className="relative inline-flex mb-6 mt-4">
                      <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full group-hover:bg-primary/30 transition-all duration-500" />
                      <div className="relative w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-blue-500/20 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Icon className="w-8 h-8 text-primary" />
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-display font-bold text-xl text-foreground mb-3 group-hover:text-primary transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
