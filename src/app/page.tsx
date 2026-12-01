import Link from "next/link";
import { ArrowRight, BookOpenCheck, ChartNoAxesCombined, Sparkles, Trophy } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const features = [
  [BookOpenCheck, "Playful quizzes", "Turn curriculum into focused challenges students enjoy completing."],
  [Sparkles, "Visible progress", "XP, levels, and achievements reward consistent learning."],
  [Trophy, "Friendly competition", "Private class leaderboards celebrate growth without exposing student data."],
  [ChartNoAxesCombined, "Useful insight", "See results and difficult questions, not invented vanity metrics."],
] as const;

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,oklch(0.93_0.08_205),transparent_35%),linear-gradient(180deg,oklch(0.99_0.01_205),oklch(0.96_0.025_205))] dark:bg-[radial-gradient(circle_at_top_left,oklch(0.28_0.1_205),transparent_36%),linear-gradient(180deg,oklch(0.18_0.03_205),oklch(0.12_0.02_205))]">
      <header className="cq-motion-fade-up mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-center gap-3 font-bold tracking-tight" aria-label="ClassQuest home">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary text-sm text-primary-foreground shadow-lg shadow-primary/20">CQ</span>
          <span className="text-lg">ClassQuest</span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-2 sm:flex">
          <Button variant="ghost" size="sm" asChild><Link href="/register">Start Teaching</Link></Button>
          <Button variant="ghost" size="sm" asChild><Link href="/register">Join Class</Link></Button>
          <Button variant="outline" size="sm" asChild><Link href="/login">Login</Link></Button>
          <ThemeToggle />
        </nav>
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <Button size="sm" asChild><Link href="/login">Login</Link></Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-16 lg:px-10 lg:pb-28 lg:pt-24">
        <div className="flex flex-col items-start justify-center">
          <span className="cq-motion-fade-up mb-5 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-sm font-semibold text-primary backdrop-blur">For teachers who make math feel possible</span>
          <h1 className="cq-motion-fade-up cq-delay-1 max-w-2xl text-5xl font-bold tracking-[-0.05em] text-balance sm:text-6xl lg:text-7xl">Turn lessons into quests.</h1>
          <p className="cq-motion-fade-up cq-delay-2 mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">Create focused classroom challenges, help students build confidence, and see the learning story behind every result.</p>
          <div className="cq-motion-fade-up cq-delay-3 mt-8 grid w-full max-w-xl gap-3 sm:flex sm:flex-wrap">
            <Button size="lg" className="group w-full sm:w-auto" asChild><Link href="/register">Start Teaching <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link></Button>
            <Button size="lg" variant="outline" className="w-full bg-background/60 sm:w-auto" asChild><Link href="/register">Join Class</Link></Button>
            <Button size="lg" variant="ghost" className="w-full sm:w-auto" asChild><Link href="/login">Login</Link></Button>
          </div>
          <p className="cq-motion-fade-up cq-delay-4 mt-5 text-sm text-muted-foreground">Start small. Grow one class at a time.</p>
        </div>

        <div className="cq-motion-fade-up cq-delay-2 relative lg:pt-6">
          <div className="cq-float absolute -right-2 top-0 z-10 rounded-2xl border bg-card px-4 py-3 shadow-xl shadow-primary/10 sm:-right-5" role="status">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Class momentum</p>
            <p className="mt-1 font-bold text-primary">+18% this week</p>
          </div>
          <div className="rounded-[2rem] border border-primary/15 bg-card/85 p-4 shadow-2xl shadow-primary/15 backdrop-blur sm:p-7">
            <div className="flex items-start justify-between gap-4"><div><p className="text-sm text-muted-foreground">Today&apos;s quest</p><h2 className="mt-1 text-xl font-semibold">Solar System Sprint</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">+80 XP</span></div>
            <div className="mt-8 h-2 overflow-hidden rounded-full bg-muted"><div className="cq-progress h-full w-3/4 rounded-full bg-primary" /></div>
            <div className="mt-8 rounded-2xl border bg-background p-5"><p className="text-sm font-medium text-primary">Question 6 of 8</p><p className="mt-3 text-lg font-semibold">Which planet has the shortest year?</p><div className="mt-5 grid grid-cols-2 gap-3">{["Venus", "Mercury", "Mars", "Jupiter"].map((answer, index) => <div key={answer} className={`cq-hover-lift rounded-xl border p-3 text-sm font-medium ${index === 1 ? "border-primary bg-primary/10 text-primary" : "bg-card"}`}>{answer}</div>)}</div></div>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-muted/70 p-4"><div><p className="text-xs uppercase tracking-wider text-muted-foreground">Class rank</p><p className="font-semibold">#3 · Level 7</p></div><Trophy className="text-amber-500" aria-hidden="true" /></div>
          </div>
        </div>
      </section>

      <section aria-label="ClassQuest features" className="mx-auto grid max-w-7xl gap-4 px-5 pb-20 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">{features.map(([Icon, title, text], index) => <article key={title} className={`cq-motion-fade-up cq-delay-${index + 1} cq-hover-lift rounded-2xl border bg-card/80 p-5 shadow-sm backdrop-blur`}><Icon className="mb-4 text-primary" aria-hidden="true" /><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></article>)}</section>
    </main>
  );
}
