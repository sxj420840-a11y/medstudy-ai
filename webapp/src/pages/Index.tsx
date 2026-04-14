import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Upload, BookOpen, Layers, Zap, ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: unknown = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: (typeof i === "number" ? i : 0) * 0.1, ease: "easeOut" },
  }),
};

export default function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <span className="text-base font-bold font-syne">MedStudy AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Sign in
            </Button>
          </Link>
          <Link to="/login">
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
              Get started free
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,255,255,0.1),transparent)]" />
        <div className="absolute top-40 left-1/4 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-60 right-1/4 h-72 w-72 rounded-full bg-accent/5 blur-3xl" />

        <div className="relative max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered study assistant
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold font-syne leading-tight mb-6"
          >
            Study smarter,
            <br />
            <span className="text-primary">not harder.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Upload your lecture PDFs and let AI generate summaries, flashcards, and quizzes instantly.
            Built for medicine, pharmacy, engineering, and beyond.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/login">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base h-12 px-8 gap-2">
                Start for free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-4 text-sm text-muted-foreground"
          >
            3 documents/day free · No credit card required
          </motion.p>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-syne mb-4">Everything you need to ace your exams</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              One upload. Three powerful study tools. Completely AI-powered.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Upload,
                title: "Upload Lectures",
                desc: "Upload any PDF up to 10MB. Supports lecture slides, textbook chapters, and handwritten notes.",
                color: "text-primary",
                bg: "bg-primary/10",
                border: "border-primary/20",
              },
              {
                icon: Zap,
                title: "Smart Summaries",
                desc: "Get bullet points, simplified explanations, key definitions, and core concepts — your choice.",
                color: "text-yellow-400",
                bg: "bg-yellow-400/10",
                border: "border-yellow-400/20",
              },
              {
                icon: Layers,
                title: "Flashcards",
                desc: "Auto-generated flashcards with difficulty ratings. Flip, shuffle, and memorize efficiently.",
                color: "text-accent",
                bg: "bg-accent/10",
                border: "border-accent/20",
              },
              {
                icon: BookOpen,
                title: "MCQ Quizzes",
                desc: "Multiple choice questions with explanations. Quiz yourself and track your score.",
                color: "text-green-400",
                bg: "bg-green-400/10",
                border: "border-green-400/20",
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.1}
                variants={fadeUp}
                className="p-6 rounded-2xl bg-card border border-border/40 hover:border-border transition-all group"
              >
                <div className={`h-11 w-11 rounded-xl ${f.bg} border ${f.border} flex items-center justify-center mb-5`}>
                  <f.icon className={`h-5 w-5 ${f.color}`} />
                </div>
                <h3 className="text-base font-semibold font-syne mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-card/20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-3xl md:text-4xl font-bold font-syne mb-4"
          >
            How it works
          </motion.h2>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0.1}
            variants={fadeUp}
            className="text-muted-foreground text-lg mb-16"
          >
            From upload to study-ready in under a minute.
          </motion.p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Upload your PDF", desc: "Drop in your lecture notes, slides, or textbook chapters. Up to 10MB." },
              { step: "02", title: "AI processes it", desc: "Our AI reads the content and extracts key information, definitions, and concepts." },
              { step: "03", title: "Start studying", desc: "Choose summaries, flip through flashcards, or take a quiz — all in one place." },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.15}
                variants={fadeUp}
                className="relative"
              >
                <div className="text-5xl font-bold font-syne text-primary/20 mb-4">{s.step}</div>
                <h3 className="text-lg font-semibold font-syne mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-syne mb-4">Simple pricing</h2>
            <p className="text-muted-foreground text-lg">Start free, upgrade when you need more.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="p-8 rounded-2xl bg-card border border-border/40"
            >
              <h3 className="text-xl font-bold font-syne mb-1">Free</h3>
              <div className="text-3xl font-bold font-syne mb-6">$0 <span className="text-sm text-muted-foreground font-normal">/ month</span></div>
              <ul className="space-y-3 mb-8">
                {["3 documents per day", "All AI features included", "Summaries, flashcards, quizzes", "Email support"].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link to="/login">
                <Button variant="outline" className="w-full">Get started free</Button>
              </Link>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.1}
              variants={fadeUp}
              className="p-8 rounded-2xl bg-primary/5 border border-primary/30 relative overflow-hidden"
            >
              <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold">Coming soon</div>
              <h3 className="text-xl font-bold font-syne mb-1">Pro</h3>
              <div className="text-3xl font-bold font-syne mb-6 text-primary">$9 <span className="text-sm text-muted-foreground font-normal">/ month</span></div>
              <ul className="space-y-3 mb-8">
                {["Unlimited documents", "Priority AI processing", "Advanced exam-style questions", "Progress tracking", "Priority support"].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button disabled className="w-full opacity-60">Coming soon</Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold font-syne mb-6">
              Ready to study smarter?
            </h2>
            <Link to="/login">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12 px-8 gap-2">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 px-6 text-center">
        <p className="text-sm text-muted-foreground">© 2025 MedStudy AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
