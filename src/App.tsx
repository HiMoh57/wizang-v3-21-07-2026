import { Component, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Analytics } from "@vercel/analytics/react";

// Main Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Pricing from "./pages/Pricing";
import AboutUs from "./pages/AboutUs";
import ContactSales from "./pages/ContactSales";
import ContactSupport from "./pages/ContactSupport";
import HelpCenter from "./pages/HelpCenter";
import NotFound from "./pages/NotFound";
import Welcome from "./pages/Welcome";

// Solutions & Overview
import BusinessOverview from "./pages/BusinessOverview";
import PlatformOverview from "./pages/PlatformOverview";
import Solutions from "./pages/Solutions";

// Legal & Trust
import Security from "./pages/Security";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import CookiePolicy from "./pages/CookiePolicy";
import Trust from "./pages/Trust";
import Safety from "./pages/Safety";

// Misc
import Admin from "./pages/Admin";
import Index from "./pages/Index"; // Keeping as /demo or /app

// Developer Portal
import DeveloperOverview from "./pages/developer/Overview";
import DeveloperKeys from "./pages/developer/Keys";
import DeveloperBilling from "./pages/developer/Billing";
import DeveloperUsage from "./pages/developer/Usage";
import DeveloperDocs from "./pages/developer/Docs";
import DeveloperLayout from "./pages/developer/Layout";

// ErrorBoundary to catch runtime errors and show a fallback UI
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen items-center justify-center bg-background px-4">
          <div className="text-center space-y-4 max-w-md">
            <h1 className="text-2xl font-bold text-foreground">Something went wrong</h1>
            <p className="text-muted-foreground">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <p className="text-sm text-destructive font-mono">
              {this.state.error?.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              {/* Core Pages */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/welcome" element={<Welcome />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/help" element={<HelpCenter />} />

              {/* Contact */}
              <Route path="/contact-sales" element={<ContactSales />} />
              <Route path="/contact-support" element={<ContactSupport />} />

              {/* Product & Solutions */}
              <Route path="/business" element={<BusinessOverview />} />
              <Route path="/platform" element={<PlatformOverview />} />
              <Route path="/solutions" element={<Solutions />} />

              {/* Trust & Legal */}
              <Route path="/security" element={<Security />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfUse />} />
              <Route path="/cookies" element={<CookiePolicy />} />
              <Route path="/trust" element={<Trust />} />
              <Route path="/safety" element={<Safety />} />

              {/* Admin & Demo */}
              <Route path="/admin" element={<Admin />} />
              <Route path="/demo" element={<Index />} />



              {/* Developer Portal */}
              <Route path="/developer" element={<DeveloperLayout />}>
                <Route index element={<DeveloperOverview />} />
                <Route path="keys" element={<DeveloperKeys />} />
                <Route path="billing" element={<DeveloperBilling />} />
                <Route path="usage" element={<DeveloperUsage />} />
                <Route path="docs" element={<DeveloperDocs />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
        <Analytics />
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;

