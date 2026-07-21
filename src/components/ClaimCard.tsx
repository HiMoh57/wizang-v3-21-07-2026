
import { ShieldCheck, Fingerprint, Globe, Clock, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface ClaimCardProps {
    id?: string;
    query: string;
    timestamp?: string;
    hash?: string;
    sourceCount?: number;
    status?: "verified" | "pending";
    className?: string;
}

export function ClaimCard({
    id = "claim_8f92a3",
    query,
    timestamp = new Date().toISOString(),
    hash = "sha256:e3b0c442...985a",
    sourceCount = 3,
    status = "verified",
    className,
}: ClaimCardProps) {
    return (
        <div
            className={cn(
                "group relative overflow-hidden rounded-lg border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md",
                className
            )}
        >
            {/* Decorative Gradient Line */}
            <div className={cn(
                "absolute top-0 left-0 h-1 w-full",
                status === "verified" ? "bg-verified" : "bg-pending"
            )} />

            <div className="flex flex-col gap-4">
                {/* Header: ID and Status */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                        <Fingerprint className="h-3 w-3" />
                        <span>{id}</span>
                    </div>
                    <span
                        className={cn(
                            "flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold",
                            status === "verified"
                                ? "bg-verified/10 text-verified border border-verified/20"
                                : "bg-pending/10 text-pending border border-pending/20"
                        )}
                    >
                        {status === "verified" && <ShieldCheck className="h-3 w-3" />}
                        {status}
                    </span>
                </div>

                {/* Content: Query */}
                <div>
                    <h3 className="text-lg font-medium leading-tight text-foreground tracking-tight">
                        {query}
                    </h3>
                </div>

                {/* Footer: Metadata */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/50">
                    <div className="flex items-center gap-1.5" title="Sourced from trusted domains">
                        <Globe className="h-3 w-3" />
                        <span>{sourceCount} Sources</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono" title="Cryptographic Hash of Content">
                        <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-secondary-foreground/70">HASH</span>
                        <span className="truncate max-w-[120px]">{hash}</span>
                    </div>
                    <div className="flex items-center gap-1.5 ml-auto" title="Verification Timestamp">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
