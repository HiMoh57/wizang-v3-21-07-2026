import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Mail, MessageSquare, CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function ContactSales() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        role: '',
        useCase: '',
        message: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const { error } = await supabase
                .from('contact_requests')
                .insert([{
                    name: formData.name,
                    email: formData.email,
                    company: formData.company,
                    role: formData.role,
                    use_case: formData.useCase,
                    message: formData.message
                }]);

            if (error) throw error;

            supabase.functions.invoke('send-email', {
                body: {
                    type: 'sales',
                    data: { ...formData }
                }
            });

            setIsSuccess(true);
            toast.success("Message sent successfully!");
        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error("Failed to send message. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="text-center max-w-md space-y-6">
                        <div className="w-16 h-16 bg-verified/10 text-verified rounded-full flex items-center justify-center mx-auto ring-1 ring-verified/20">
                            <CheckCircle className="w-8 h-8" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">Request Received</h2>
                        <p className="text-muted-foreground">
                            Our team will review your requirements and follow up at <strong>{formData.email}</strong> shortly.
                        </p>
                        <Link to="/">
                            <Button variant="outline" className="w-full h-12">Return to Console</Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            <Navbar />

            <section className="pt-32 pb-12 border-b border-border/40">
                <div className="container mx-auto px-6 max-w-4xl text-center">
                    <h1 className="text-4xl font-bold tracking-tight mb-4">Contact Sales</h1>
                    <p className="text-xl text-muted-foreground font-light">
                        Deploy Wizang on your private cloud or discuss volume pricing.
                    </p>
                </div>
            </section>

            <section className="py-24">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="grid lg:grid-cols-2 gap-16">
                        {/* Form */}
                        <div className="space-y-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Full Name</label>
                                        <Input
                                            required
                                            className="h-11"
                                            placeholder="John Doe"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Work Email</label>
                                        <Input
                                            required
                                            type="email"
                                            className="h-11"
                                            placeholder="john@company.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Company</label>
                                    <Input
                                        required
                                        className="h-11"
                                        placeholder="Acme Inc."
                                        value={formData.company}
                                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Role</label>
                                        <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                                            <SelectTrigger className="h-11"><SelectValue placeholder="Select role" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ceo">Founder / C-Level</SelectItem>
                                                <SelectItem value="cto">VP Engineering</SelectItem>
                                                <SelectItem value="product">Product</SelectItem>
                                                <SelectItem value="developer">Developer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">UseCase</label>
                                        <Select value={formData.useCase} onValueChange={(value) => setFormData({ ...formData, useCase: value })}>
                                            <SelectTrigger className="h-11"><SelectValue placeholder="Project Type" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="chatbot">AI Agent</SelectItem>
                                                <SelectItem value="research">RAG Pipeline</SelectItem>
                                                <SelectItem value="compliance">Compliance</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Message</label>
                                    <Textarea
                                        placeholder="Tell us about your infrastructure needs..."
                                        rows={4}
                                        className="resize-none"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    />
                                </div>

                                <Button type="submit" className="w-full h-12 text-base font-medium" disabled={isSubmitting}>
                                    {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</> : 'Send Request'}
                                </Button>
                            </form>
                        </div>

                        {/* Sidebar Info */}
                        <div className="space-y-12 lg:pl-12 border-l border-border/40">
                            <div>
                                <h3 className="font-bold text-lg mb-2">Enterprise Support</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    For high-volume contracts (&gt;1M claims/mo), we offer dedicated Slack channels and architecture reviews.
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <Mail className="w-5 h-5 text-muted-foreground mt-1" />
                                    <div>
                                        <div className="font-medium mb-1">Email Sales</div>
                                        <a href="mailto:sales@wizang.ai" className="text-sm text-primary hover:underline">sales@wizang.ai</a>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <Building2 className="w-5 h-5 text-muted-foreground mt-1" />
                                    <div>
                                        <div className="font-medium mb-1">Headquarters</div>
                                        <p className="text-sm text-muted-foreground">San Francisco, CA</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
