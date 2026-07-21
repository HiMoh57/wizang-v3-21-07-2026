import { ExternalLink, Lightbulb } from "lucide-react";
import { TypewriterText } from "./TypewriterText";

interface Source {
  title: string;
  url: string;
  snippet: string;
}

interface ChatResultsProps {
  query: string;
  answer: string;
  sources?: Source[];
  isStreaming?: boolean;
}

const getHostname = (urlStr: string) => {
  try { return new URL(urlStr).hostname; }
  catch { return urlStr; }
};

export const ChatResults = ({ query, answer, sources = [], isStreaming = false }: ChatResultsProps) => {
  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
        {/* Query Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{query}</h1>

        {/* Sources Section */}
        {sources && sources.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h2 className="text-lg font-semibold text-foreground">Sources</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
              {sources.slice(0, 3).map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-border/50 bg-secondary/30 hover:bg-secondary/50 hover:border-primary/30 transition-all group"
                >
                  <h3 className="font-medium text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                    {source.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    <span className="truncate">{getHostname(source.url)}</span>
                  </div>
                </a>
              ))}
              
              {sources.length > 3 && (
                <button className="p-4 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/40 transition-all flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary">
                  <ExternalLink className="w-4 h-4" />
                  <span>View {sources.length - 3}+ more external sources</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Answer Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-foreground" />
            <h2 className="text-lg font-semibold text-foreground">Answer</h2>
          </div>

          <div className="prose prose-lg max-w-none">
            {isStreaming ? (
              <TypewriterText text={answer} speed={20} />
            ) : (
              <div className="text-foreground/90 leading-relaxed whitespace-pre-wrap space-y-4">
                {answer.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
