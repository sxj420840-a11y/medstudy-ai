import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Summary } from "@/lib/documents-api";

const SUMMARY_TYPES = [
  { key: "bullets", label: "Bullet Points" },
  { key: "simplified", label: "Simplified" },
  { key: "definitions", label: "Definitions" },
  { key: "key_concepts", label: "Key Concepts" },
];

function renderContent(type: string, content: string) {
  try {
    const parsed = JSON.parse(content);

    if (type === "bullets" && parsed.bullets) {
      return (
        <ul className="space-y-3">
          {(parsed.bullets as string[]).map((b, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-foreground leading-relaxed">
              <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-2" />
              {b}
            </li>
          ))}
        </ul>
      );
    }

    if (type === "simplified" && parsed.paragraphs) {
      return (
        <div className="space-y-4">
          {(parsed.paragraphs as string[]).map((p, i) => (
            <p key={i} className="text-sm text-foreground leading-relaxed">{p}</p>
          ))}
        </div>
      );
    }

    if (type === "definitions" && parsed.definitions) {
      return (
        <div className="grid gap-3">
          {(parsed.definitions as { term: string; definition: string }[]).map((d, i) => (
            <div key={i} className="p-4 rounded-xl bg-secondary/50 border border-border/40">
              <p className="text-sm font-semibold text-primary mb-1">{d.term}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{d.definition}</p>
            </div>
          ))}
        </div>
      );
    }

    if (type === "key_concepts" && parsed.concepts) {
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {(parsed.concepts as { concept: string; description: string }[]).map((c, i) => (
            <div key={i} className="p-4 rounded-xl bg-accent/5 border border-accent/20">
              <p className="text-sm font-semibold text-accent mb-1">{c.concept}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>
      );
    }

    return <pre className="text-sm text-foreground whitespace-pre-wrap">{content}</pre>;
  } catch {
    return <p className="text-sm text-foreground">{content}</p>;
  }
}

interface Props {
  summaries: Summary[];
  onGenerate: (type: string) => void;
  isGenerating: boolean;
  generatingType?: string;
}

export function SummaryTab({ summaries, onGenerate, isGenerating, generatingType }: Props) {
  const [activeType, setActiveType] = useState("bullets");
  const existing = summaries.find((s) => s.type === activeType);

  return (
    <div>
      <div className="flex gap-2 flex-wrap mb-6">
        {SUMMARY_TYPES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveType(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeType === key
                ? "bg-primary/20 text-primary border border-primary/30"
                : "bg-card text-muted-foreground border border-border/40 hover:border-primary/20 hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-card border border-border/40 min-h-[300px]">
        {existing ? (
          <motion.div
            key={activeType}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent(activeType, existing.content)}
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold font-syne mb-2">
              Generate {SUMMARY_TYPES.find((t) => t.key === activeType)?.label}
            </h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              AI will analyze your lecture and create a{" "}
              {activeType === "bullets" ? "bullet-point summary"
                : activeType === "simplified" ? "simplified explanation"
                : activeType === "definitions" ? "list of key definitions"
                : "key concepts overview"}.
            </p>
            <Button
              onClick={() => onGenerate(activeType)}
              disabled={isGenerating}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            >
              {isGenerating && generatingType === activeType ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate with AI
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
