import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
    type: 'sales' | 'support';
    data: any;
}

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        if (!RESEND_API_KEY) {
            console.error("RESEND_API_KEY is missing");
            // We don't fail the request to the user, but we log it.
            // Or we can return a 500 if email is critical.
            throw new Error("Server misconfiguration: Missing email API key");
        }

        const { type, data } = await req.json() as EmailRequest;

        let subject = "";
        let html = "";
        const to = "ideopark.help@gmail.com"; // Replace with your actual admin email or env var

        if (type === 'sales') {
            subject = `New Sales Inquiry: ${data.company}`;
            html = `
        <h2>New Sales Lead</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Company:</strong> ${data.company}</p>
        <p><strong>Role:</strong> ${data.role}</p>
        <p><strong>Use Case:</strong> ${data.use_case}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background: #f9f9f9; padding: 10px; border-left: 3px solid #ccc;">
          ${data.message}
        </blockquote>
      `;
        } else if (type === 'support') {
            subject = `Support Request: ${data.subject || 'New Ticket'}`;
            html = `
        <h2>New Support Ticket</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Priority:</strong> ${data.priority}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background: #f9f9f9; padding: 10px; border-left: 3px solid #ccc;">
          ${data.message}
        </blockquote>
      `;
        } else if (type === 'quota_warning') {
            subject = `Warning: 80% of Monthly Quota Used`;
            html = `
        <h2>Quota Warning</h2>
        <p>You have used <strong>${data.usage}</strong> requests this month, which is <strong>${data.percent}%</strong> of your limit.</p>
        <p>If you exceed your limit of <strong>${data.limit}</strong>, your API access will be paused until next month.</p>
        <p>Consider upgrading to a Pro plan for higher limits.</p>
        <p><a href="https://wizang.ai/developer" style="background: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Manage Quota</a></p>
      `;
        } else {
            throw new Error("Invalid email type");
        }

        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: "Wizang Notifications <onboarding@resend.dev>", // Update this once you have a domain
                to: [to],
                subject: subject,
                html: html,
                reply_to: data.email
            }),
        });

        const responseData = await res.json();

        if (!res.ok) {
            console.error("Resend API Error:", responseData);
            throw new Error(`Failed to send email: ${JSON.stringify(responseData)}`);
        }

        return new Response(JSON.stringify(responseData), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
        });

    } catch (error) {
        console.error("Email Function Error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 500,
        });
    }
});
