import { Link } from 'react-router-dom';
import { Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  const links = {
    product: [
      { name: 'Platform Overview', path: '/platform' },
      { name: 'Pricing', path: '/pricing' },
      { name: 'Status', path: 'https://wizang.betteruptime.com' },
    ],
    solutions: [
      { name: 'For Business', path: '/business' },
      { name: 'Use Cases', path: '/solutions' },
      { name: 'Contact Sales', path: '/contact-sales' },
    ],
    developers: [
      { name: 'Documentation', path: '/developer/docs' },
      { name: 'API Reference', path: '/developer/docs#api-reference' },
      { name: 'SDKs', path: '/developer/docs#sdks' },
      { name: 'Dashboard', path: '/developer' },
    ],
    company: [
      { name: 'About Us', path: '/about' },
      { name: 'Contact Support', path: '/contact-support' },
    ],
    legal: [
      { name: 'Terms of Use', path: '/terms' },
      { name: 'Privacy Policy', path: '/privacy' },
      { name: 'Cookie Policy', path: '/cookies' },
      { name: 'Security', path: '/security' },
      { name: 'Trust & Safety', path: '/trust' },
      { name: 'Safety Approach', path: '/safety' },
    ],
    resources: [
      { name: 'Help Center', path: '/help' },
      { name: 'Welcome Guide', path: '/welcome' },
    ],
  };

  const sections = [
    { title: 'Product', items: links.product },
    { title: 'Solutions', items: links.solutions },
    { title: 'Developers', items: links.developers },
    { title: 'Company', items: links.company },
    { title: 'Legal', items: links.legal },
    { title: 'Resources', items: links.resources },
  ];

  return (
    <footer className="bg-background border-t border-border pt-16 pb-12">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Link columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-16">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-[13px] font-semibold text-foreground uppercase tracking-wider mb-4">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.items.map((link) => (
                  <li key={link.name}>
                    {link.path.startsWith('http') ? (
                      <a
                        href={link.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        to={link.path}
                        className="text-[14px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <Link to="/" className="font-display font-bold text-xl tracking-tight text-foreground">
              WIZANG
            </Link>
            <span className="text-xs text-muted-foreground">
              Real-time data layer for AI
            </span>
          </div>

          <span className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Wizang AI
          </span>

          <div className="flex gap-6">
            <a
              href="https://x.com/wizang_dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Twitter className="w-5 h-5" />
            </a>
            <a
              href="https://linkedin.com/company/wizang-dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
