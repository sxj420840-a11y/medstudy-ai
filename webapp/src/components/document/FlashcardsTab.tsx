import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, RotateCcw, Loader2, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Flashcard } from "@/lib/documents-api";

interface Props {
  flashcards: Flashcard[];
  onGenerate: () => void;
  isGenerating: boolean;
}

const difficultyColors: Record<string, string> = {
  easy: "text-green-400 bg-green-400/10 border-green-400/20",
  medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  hard: "text-red-400 bg-red-400/10 border-red-400/20",
};

export function FlashcardsTab({ flashcards, onGenerate, isGenerating }: Props) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const displayCards = cards.length > 0 ? cards : flashcards;
  const card = displayCards[index];

  if (flashcards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="h-14 w-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-4">
          <Sparkles className="h-7 w-7 text-accent" />
        </div>
        <h3 className="text-lg font-semibold font-syne mb-2">Generate Flashcards</h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-xs">
          AI will create 15-20 study flashcards from your lecture content with difficulty ratings.
        </p>
        <Button
          onClick={onGenerate}
          disabled={isGenerating}
          className="bg-accent text-white hover:bg-accent/90 gap-2"
        >
          {isGenerating ? (
            <><Loader2 className="h-4 w-4 animate-spin" />Generating...</>
          ) : (
            <><Sparkles className="h-4 w-4" />Generate Flashcards</>
          )}
        </Button>
      </div>
    );
  }

  if (!card) return null;

  const shuffle = () => {
    const shuffled = [...displayCards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
  };

  const prev = () => {
    if (index > 0) { setIndex(index - 1); setFlipped(false); }
  };

  const next = () => {
    if (index < displayCards.length - 1) { setIndex(index + 1); setFlipped(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground font-medium">
          {index + 1} / {displayCards.length} cards
        </p>
        <div className="flex items-center gap-4">
          <button onClick={shuffle} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <Shuffle className="h-3.5 w-3.5" /> Shuffle
          </button>
          <button onClick={() => { setCards([]); setIndex(0); setFlipped(false); }} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div
        className="relative cursor-pointer select-none mb-6"
        onClick={() => setFlipped(!flipped)}
        style={{ perspective: "1000px" }}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.4 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative min-h-[240px]"
        >
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-8 rounded-2xl bg-card border border-border/40 text-center"
            style={{ backfaceVisibility: "hidden" }}
          >
            <p className="text-xs text-muted-foreground mb-6 uppercase tracking-wider">Question / Term</p>
            <p className="text-xl font-semibold text-foreground leading-relaxed">{card.front}</p>
            <p className="text-xs text-muted-foreground mt-8">Tap to reveal answer</p>
          </div>

          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-8 rounded-2xl bg-primary/5 border border-primary/30 text-center"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <p className="text-xs text-muted-foreground mb-6 uppercase tracking-wider">Answer / Definition</p>
            <p className="text-lg text-foreground leading-relaxed">{card.back}</p>
            <span className={`mt-6 text-xs px-3 py-1 rounded-full border ${difficultyColors[card.difficulty] ?? difficultyColors["medium"]}`}>
              {card.difficulty}
            </span>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Button variant="outline" size="icon" onClick={prev} disabled={index === 0} className="h-10 w-10 rounded-xl">
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <div className="flex gap-1.5 overflow-hidden max-w-[200px]">
          {displayCards.slice(Math.max(0, index - 4), Math.min(displayCards.length, index + 5)).map((_, i) => {
            const realIndex = Math.max(0, index - 4) + i;
            return (
              <button
                key={realIndex}
                onClick={() => { setIndex(realIndex); setFlipped(false); }}
                className={`h-1.5 rounded-full transition-all ${realIndex === index ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-muted-foreground"}`}
              />
            );
          })}
        </div>

        <Button variant="outline" size="icon" onClick={next} disabled={index === displayCards.length - 1} className="h-10 w-10 rounded-xl">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
