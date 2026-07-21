import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TypewriterText } from "./TypewriterText";

interface Source {
  title: string;
  url: string;
  snippet: string;
}

interface SearchResultsProps {
  query: string;
  answer: string;
  sources?: Source[];
  timestamp: string;
  isStreaming?: boolean;
}

export const SearchResults = ({
  query,
  answer,
  sources = [],
  timestamp,
  isStreaming = false,
}: SearchResultsProps) => {
  const [showSources, setShowSources] = useState(false);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Query Display */}
      <div className="space-y-3 animate-in slide-in-from-left duration-500">
        <p className="text-sm font-medium text-primary/80 uppercase tracking-wide">Your Query</p>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">{query}</h2>
      </div>

      {/* AI Answer Card */}
      <Card className="glass-card-elevated border-primary/20 overflow-hidden animate-in slide-in-from-bottom-4 duration-500 delay-100">
        <CardHeader className="border-b border-primary/20 bg-gradient-to-r from-primary/10 via-blue-500/5 to-transparent pb-4">
          <CardTitle className="flex items-center gap-3">
            <div className="relative">
              <span className="text-3xl animate-pulse">✨</span>
              <div className="absolute inset-0 blur-lg opacity-50">
                <span className="text-3xl">✨</span>
              </div>
            </div>
            <span className="text-xl font-bold gradient-text">Wizang AI Answer</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8 pb-8">
          <div className="prose prose-lg prose-invert max-w-none">
            {isStreaming ? (
              <TypewriterText text={answer} speed={20} />
            ) : (
              <p className="text-foreground/95 text-lg leading-relaxed whitespace-pre-wrap">
                {answer}
              </p>
            )}
          </div>

          {/* Timestamp */}
          <div className="flex items-center gap-3 mt-8 pt-6 border-t border-border/30">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Clock className="w-4 h-4 text-primary" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground/70">Last updated:</span>
                <span className="text-sm font-medium text-foreground/90">
                  {new Date(timestamp).toLocaleString('en-US', { 
                    dateStyle: 'medium', 
                    timeStyle: 'short',
                    timeZone: 'UTC'
                  })} UTC
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sources Section */}
      {sources && sources.length > 0 && (
        <Card className="glass-card border-border/50 overflow-hidden animate-in slide-in-from-bottom-4 duration-500 delay-200">
          <CardHeader className="pb-4">
            <Button
              variant="ghost"
              onClick={() => setShowSources(!showSources)}
              className="w-full flex items-center justify-between p-0 hover:bg-transparent group"
            >
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <span className="text-primary">📚</span>
                Sources
                <span className="text-sm font-normal text-muted-foreground">({sources.length})</span>
              </CardTitle>
              <div className="flex items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
                <span className="text-sm font-medium">{showSources ? "Hide" : "Show"}</span>
                {showSources ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </div>
            </Button>
          </CardHeader>

          {showSources && (
            <CardContent className="space-y-3 pt-2">
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-5 rounded-xl bg-secondary/40 hover:bg-secondary/60 border border-border/40 hover:border-primary/40 transition-all duration-300 group hover:scale-[1.02] hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start gap-2">
                        <span className="text-xs font-bold text-primary/60 mt-1">#{index + 1}</span>
                        <h4 className="font-bold text-foreground group-hover:text-primary transition-colors text-base leading-snug">
                          {source.title}
                        </h4>
                      </div>
                      <p className="text-sm text-muted-foreground/90 line-clamp-2 leading-relaxed">
                        {source.snippet}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="px-2 py-1 rounded-md bg-primary/10 border border-primary/20">
                          <p className="text-xs font-medium text-primary/90 truncate max-w-[300px]">
                            {new URL(source.url).hostname}
                          </p>
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
                  </div>
                </a>
              ))}
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
};
