import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, MessageCircle, Book, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactSupport() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [ticketId, setTicketId] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        priority: '',
        message: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const ticketNum = crypto.randomUUID();
            setTicketId(ticketNum);
            const fullMessage = `Subject: ${formData.subject}\nPriority: ${formData.priority}\nTicket ID: ${ticketNum}\n\n${formData.message}`;

            const { error } = await supabase
                .from('contact_requests')
                .insert([{
                    name: formData.name,
                    email: formData.email,
                    use_case: 'support',
                    message: fullMessage
                }]);

            if (error) throw error;

            // Trigger email notification (non-blocking)
            supabase.functions.invoke('send-email', {
                body: {
                    type: 'support',
                    data: {
                        name: formData.name,
                        email: formData.email,
                        subject: formData.subject,
                        priority: formData.priority,
                        message: formData.message,
                        ticketId: ticketNum
                    }
                }
            });

            setIsSuccess(true);
            toast.success("Support request submitted!");
        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error("Failed to submit request. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="text-center max-w-md">
                        <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-8 h-8" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight mb-4">Request Received</h2>
                        <p className="text-muted-foreground mb-8 text-lg">
                            We've received your support request. Ticket #{ticketId} has been created. We'll email you at <strong>{formData.email}</strong> shortly.
                        </p>
                        <Link to="/">
                            <Button size="lg" variant="outline">Return Home</Button>
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            <Navbar />

            <section className="pt-32 pb-12 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <div className="mb-8 flex justify-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-mono text-muted-foreground">
                            Support
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Contact Support</h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto font-light">
                        We typically respond within 24 hours. Enterprise customers get priority support.
                    </p>
                </div>
            </section>

            <section className="py-12 pb-24">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* Form */}
                        <div className="rounded-xl border border-border/50 bg-secondary/5 p-8">
                            <h2 className="text-2xl font-bold mb-6">Submit a request</h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Name *</label>
                                    <Input
                                        required
                                        placeholder="Your name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="bg-background border-border"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Email *</label>
                                    <Input
                                        required
                                        type="email"
                                        placeholder="you@company.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="bg-background border-border"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Subject *</label>
                                    <Input
                                        required
                                        placeholder="Brief description of your issue"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="bg-background border-border"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Priority</label>
                                    <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                                        <SelectTrigger className="bg-background border-border">
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low - General question</SelectItem>
                                            <SelectItem value="medium">Medium - Issue affecting work</SelectItem>
                                            <SelectItem value="high">High - Service disruption</SelectItem>
                                            <SelectItem value="critical">Critical - Complete outage</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Message *</label>
                                    <Textarea
                                        required
                                        placeholder="Describe your issue in detail..."
                                        rows={6}
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="bg-background border-border"
                                    />
                                </div>

                                <Button type="submit" className="w-full h-12" disabled={isSubmitting}>
                                    {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Request'}
                                </Button>
                            </form>
                        </div>

                        {/* Other Support Options */}
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-2xl font-bold mb-4">Other ways to get help</h3>
                                <p className="text-muted-foreground mb-6">
                                    Choose the option that works best for you.
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4 p-6 rounded-xl border border-border/50 bg-secondary/5">
                                    <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-foreground">
                                        <Book className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="font-semibold mb-1">Documentation</div>
                                        <p className="text-muted-foreground text-sm mb-3">Find answers in our comprehensive docs</p>
                                        <Link to="/developer/docs">
                                            <Button variant="outline" size="sm">View Docs →</Button>
                                        </Link>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-6 rounded-xl border border-border/50 bg-secondary/5">
                                    <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-foreground">
                                        <MessageCircle className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="font-semibold mb-1">Help Center</div>
                                        <p className="text-muted-foreground text-sm mb-3">Browse FAQs and common solutions</p>
                                        <Link to="/help">
                                            <Button variant="outline" size="sm">Visit Help Center →</Button>
                                        </Link>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-6 rounded-xl border border-border/50 bg-secondary/5">
                                    <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-foreground">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="font-semibold mb-1">Email Support</div>
                                        <p className="text-muted-foreground text-sm mb-1">ideopark.help@gmail.com</p>
                                        <p className="text-muted-foreground/60 text-xs">Response within 24-48 hours</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 rounded-xl border border-border/50 bg-secondary/10">
                                <h4 className="font-bold mb-3">Enterprise Support</h4>
                                <p className="text-muted-foreground text-sm mb-4">
                                    Get priority support with dedicated account managers, 24/7 availability, and custom SLAs.
                                </p>
                                <Link to="/contact-sales">
                                    <Button variant="outline" className="w-full">Contact Sales</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
