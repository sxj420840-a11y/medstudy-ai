import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, ChevronRight, RotateCcw, Loader2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Quiz, Question } from "@/lib/documents-api";

interface Props {
  quizzes: Quiz[];
  onGenerate: (questionCount: number) => void;
  isGenerating: boolean;
}

type Phase = "config" | "quiz" | "results";

export function QuizTab({ quizzes, onGenerate, isGenerating }: Props) {
  const [phase, setPhase] = useState<Phase>(quizzes.length > 0 ? "quiz" : "config");
  const [questionCount, setQuestionCount] = useState(10);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<{ selected: number; correct: number }[]>([]);

  const quiz = quizzes[quizzes.length - 1];
  const questions = quiz?.questions ?? [];
  const question = questions[currentQ];

  const handleCheck = () => {
    if (selected === null) return;
    setChecked(true);
  };

  const handleNext = () => {
    if (selected === null || !question) return;
    const newAnswers = [...answers, { selected, correct: question.correctIndex }];
    setAnswers(newAnswers);
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setChecked(false);
    } else {
      setPhase("results");
    }
  };

  const handleRestart = () => {
    setPhase("quiz");
    setCurrentQ(0);
    setSelected(null);
    setChecked(false);
    setAnswers([]);
  };

  const handleNewQuiz = () => {
    setPhase("config");
    setCurrentQ(0);
    setSelected(null);
    setChecked(false);
    setAnswers([]);
  };

  const score = answers.filter((a) => a.selected === a.correct).length;
  const percent = answers.length > 0 ? Math.round((score / answers.length) * 100) : 0;

  if (phase === "config") {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="h-14 w-14 rounded-2xl bg-green-400/10 border border-green-400/20 flex items-center justify-center mb-4">
          <BookOpen className="h-7 w-7 text-green-400" />
        </div>
        <h3 className="text-lg font-semibold font-syne mb-2">
          {quizzes.length > 0 ? "Generate New Quiz" : "Generate Quiz"}
        </h3>
        <p className="text-muted-foreground text-sm mb-8 max-w-xs">
          Choose how many multiple choice questions to generate from your lecture.
        </p>

        <div className="flex gap-3 mb-4">
          {[5, 10, 15, 20].map((n) => (
            <button
              key={n}
              onClick={() => setQuestionCount(n)}
              className={`h-12 w-12 rounded-xl text-sm font-semibold border transition-all ${
                questionCount === n
                  ? "bg-green-400/10 text-green-400 border-green-400/30"
                  : "bg-card text-muted-foreground border-border/40 hover:border-green-400/20"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mb-6">{questionCount} questions selected</p>

        <div className="flex gap-3">
          <Button
            onClick={() => onGenerate(questionCount)}
            disabled={isGenerating}
            className="bg-green-500 text-white hover:bg-green-400 gap-2"
          >
            {isGenerating ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Generating...</>
            ) : (
              <><Sparkles className="h-4 w-4" />Generate Quiz</>
            )}
          </Button>
          {quizzes.length > 0 && (
            <Button variant="outline" onClick={handleRestart}>
              Use existing quiz
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (phase === "results") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-6">
        <div className="text-center mb-8">
          <div className={`text-6xl font-bold font-syne mb-2 ${percent >= 70 ? "text-green-400" : percent >= 50 ? "text-yellow-400" : "text-red-400"}`}>
            {percent}%
          </div>
          <p className="text-muted-foreground text-lg">{score} / {answers.length} correct</p>
          <p className="text-sm text-muted-foreground mt-1">
            {percent >= 80 ? "Excellent! You know this material well." : percent >= 60 ? "Good job! Review the missed questions." : "Keep studying — you'll get there!"}
          </p>
        </div>

        <div className="flex justify-center gap-3 mb-8">
          <Button onClick={handleRestart} variant="outline" className="gap-2">
            <RotateCcw className="h-4 w-4" /> Retry
          </Button>
          <Button onClick={handleNewQuiz} className="bg-green-500 text-white hover:bg-green-400 gap-2">
            <Sparkles className="h-4 w-4" /> New Quiz
          </Button>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground mb-3">Question Review</h3>
          {questions.map((q: Question, i: number) => {
            const ans = answers[i];
            if (!ans) return null;
            const isCorrect = ans.selected === ans.correct;
            return (
              <div key={q.id} className={`p-4 rounded-xl border ${isCorrect ? "bg-green-400/5 border-green-400/20" : "bg-red-400/5 border-red-400/20"}`}>
                <div className="flex items-start gap-3">
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isCorrect ? "bg-green-400/20" : "bg-red-400/20"}`}>
                    {isCorrect ? <Check className="h-3 w-3 text-green-400" /> : <X className="h-3 w-3 text-red-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">{q.question}</p>
                    {!isCorrect && (
                      <p className="text-xs text-muted-foreground mb-1">
                        Your answer: <span className="text-red-400">{q.options[ans.selected]}</span>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mb-2">
                      Correct: <span className="text-green-400">{q.options[ans.correct]}</span>
                    </p>
                    {q.explanation && (
                      <p className="text-xs text-muted-foreground italic">{q.explanation}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // Quiz phase
  if (!question) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">Question {currentQ + 1} of {questions.length}</span>
        <button onClick={handleNewQuiz} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          New quiz
        </button>
      </div>
      <div className="h-1.5 w-full bg-secondary rounded-full mb-6 overflow-hidden">
        <motion.div
          className="h-full bg-green-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${(currentQ / questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <motion.div
        key={currentQ}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="p-6 rounded-2xl bg-card border border-border/40 mb-5">
          <p className="text-base font-semibold text-foreground leading-relaxed">{question.question}</p>
        </div>

        <div className="space-y-3 mb-6">
          {question.options.map((option: string, i: number) => {
            let style = "border-border/40 text-foreground hover:border-primary/30";
            if (checked) {
              if (i === question.correctIndex) style = "border-green-400/50 bg-green-400/10 text-green-400";
              else if (i === selected) style = "border-red-400/50 bg-red-400/10 text-red-400";
              else style = "border-border/20 text-muted-foreground opacity-50";
            } else if (selected === i) {
              style = "border-primary/50 bg-primary/10 text-primary";
            }

            return (
              <button
                key={i}
                onClick={() => { if (!checked) setSelected(i); }}
                disabled={checked}
                className={`w-full p-4 rounded-xl border text-left text-sm font-medium transition-all ${style}`}
              >
                <span className="mr-3 opacity-60">{String.fromCharCode(65 + i)}.</span>
                {option}
              </button>
            );
          })}
        </div>

        {checked && question.explanation && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-secondary/50 border border-border/40 mb-4"
          >
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Explanation:</span> {question.explanation}
            </p>
          </motion.div>
        )}

        <div className="flex justify-end gap-3">
          {!checked ? (
            <Button
              onClick={handleCheck}
              disabled={selected === null}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            >
              Check Answer
            </Button>
          ) : (
            <Button onClick={handleNext} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
              {currentQ < questions.length - 1 ? "Next Question" : "See Results"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
