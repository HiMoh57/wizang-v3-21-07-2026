import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const Navbar = () => {
    const [session, setSession] = useState<Session | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });
        return () => subscription.unsubscribe();
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const navItems = [
        { label: 'Platform', href: '/platform' },
        { label: 'Solutions', href: '/business' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'Docs', href: '/developer/docs' },
    ];

    return (
        <>
            <nav className="sticky top-0 w-full z-50 border-b border-border bg-background">
                <div className="container mx-auto flex h-14 items-center justify-between px-6 max-w-7xl">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center gap-2 font-semibold text-[15px] tracking-tight transition-colors hover:opacity-80"
                    >
                        <div className="w-7 h-7 bg-foreground text-background flex items-center justify-center rounded-[6px]">
                            <span className="font-mono text-xs font-bold">W</span>
                        </div>
                        <span>Wizang</span>
                    </Link>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={`text-[14px] font-medium transition-colors ${
                                    location.pathname === item.href
                                        ? 'text-foreground'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop Auth / CTA */}
                    <div className="hidden md:flex items-center gap-4">
                        {session ? (
                            <Link to="/developer">
                                <Button
                                    variant="outline"
                                    className="h-10 px-5 rounded-full gap-2 font-mono text-[13px] font-semibold border-border/15 bg-surface-card hover:bg-muted transition-colors"
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    CONSOLE
                                </Button>
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-[15px] font-semibold text-foreground hover:opacity-70 transition-opacity duration-200"
                                >
                                    Log in
                                </Link>
                                <Link to="/signup">
                                    <Button
                                        className="h-[44px] px-6 font-semibold text-[15px] bg-primary hover:bg-primary/90 text-primary-foreground shadow-none rounded-full"
                                    >
                                        Get API Key
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="md:hidden relative z-50 p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {mobileOpen ? (
                                <motion.div
                                    key="close"
                                    initial={{ opacity: 0, rotate: -90 }}
                                    animate={{ opacity: 1, rotate: 0 }}
                                    exit={{ opacity: 0, rotate: 90 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <X className="w-5 h-5" />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="menu"
                                    initial={{ opacity: 0, rotate: 90 }}
                                    animate={{ opacity: 1, rotate: 0 }}
                                    exit={{ opacity: 0, rotate: -90 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <Menu className="w-5 h-5" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </nav>

            {/* Mobile Full-Screen Overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        key="mobile-menu"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-40 md:hidden bg-background/95 backdrop-blur-2xl"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 16 }}
                            transition={{ duration: 0.25, delay: 0.05 }}
                            className="flex flex-col items-center justify-center h-full gap-2 px-6"
                        >
                            {navItems.map((item, i) => (
                                <motion.div
                                    key={item.href}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.08 + i * 0.05 }}
                                >
                                    <Link
                                        to={item.href}
                                        className={`block text-2xl font-display font-semibold tracking-tight py-3 transition-colors duration-200 ${
                                            location.pathname === item.href
                                                ? 'text-primary'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                </motion.div>
                            ))}

                            {/* Mobile Auth Buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.08 + navItems.length * 0.05 }}
                                className="flex flex-col items-center gap-4 mt-8 pt-8 border-t border-border/50 w-full max-w-xs"
                            >
                                {session ? (
                                    <Link to="/developer" className="w-full">
                                        <Button
                                            variant="outline"
                                            className="w-full h-12 gap-2 font-mono text-sm border-border"
                                        >
                                            <ShieldCheck className="w-4 h-4" />
                                            CONSOLE
                                        </Button>
                                    </Link>
                                ) : (
                                    <>
                                        <Link to="/login" className="w-full">
                                            <Button
                                                variant="outline"
                                                className="w-full h-12 text-sm font-medium border-border"
                                            >
                                                Sign In
                                            </Button>
                                        </Link>
                                        <Link to="/signup" className="w-full">
                                            <Button className="w-full h-12 text-sm font-medium bg-primary hover:bg-primary/90 text-primary-foreground">
                                                Get API Key
                                            </Button>
                                        </Link>
                                    </>
                                )}
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
