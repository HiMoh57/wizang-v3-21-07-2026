import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function Signup() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                navigate("/developer");
            }
        });
    }, [navigate]);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/welcome`,
                },
            });

            if (error) throw error;

            if (data.session) {
                navigate("/welcome");
            } else {
                toast.success("Identity Created. Check email for verification link.");
            }
        } catch (error: any) {
            toast.error(error.message || "Initialization Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
            <Link to="/" className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors absolute top-8 left-8">
                <ArrowLeft className="w-4 h-4" />
                Back to Platform
            </Link>

            <div className="w-full max-w-sm space-y-8">
                <div className="text-center space-y-2">
                    <div className="mx-auto w-10 h-10 bg-primary mb-4 rounded flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Initialize Access</h1>
                    <p className="text-sm text-muted-foreground">Create a new Wizang Identity</p>
                </div>

                <div className="border border-border bg-card rounded-lg p-8 shadow-sm">
                    <form onSubmit={handleSignup} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-medium font-mono text-muted-foreground uppercase">Work Email</label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                                className="font-mono text-sm"
                                placeholder="name@company.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium font-mono text-muted-foreground uppercase">Password</label>
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                                minLength={6}
                                className="font-mono text-sm"
                            />
                            <p className="text-[10px] text-muted-foreground font-mono">MIN_LENGTH: 6_CHARS</p>
                        </div>
                        <Button
                            type="submit"
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-md h-10 font-medium"
                            disabled={loading}
                        >
                            {loading ? "Generating Identity..." : "Create Authority"}
                        </Button>
                    </form>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    Already have an identity?{" "}
                    <Link to="/login" className="text-foreground font-medium underline underline-offset-4 hover:text-primary">
                        Authenticate
                    </Link>
                </div>
            </div>
        </div>
    );
}
