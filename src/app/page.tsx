import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Code2,
  Github,
  Heart,
  MessageCircle,
  Repeat2,
  Send,
  UserPlus,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "DevHub — The Developer's Social Terminal",
  description:
    "Share ideas, code, and projects. Discover developers, join conversations, and build your network on DevHub.",
};

const navItems = [
  { label: "About", href: "#about" },
  { label: "Community", href: "#community" },
  { label: "Open source", href: "#open-source" },
];

const values = [
  {
    icon: Code2,
    title: "Share what you build",
    description:
      "Post ideas, code snippets, project updates, and the lessons you learned along the way.",
  },
  {
    icon: Users,
    title: "Find your people",
    description:
      "Discover developers who share your interests and follow the work that keeps you inspired.",
  },
  {
    icon: MessageCircle,
    title: "Grow through conversation",
    description:
      "Turn a quick update into useful feedback, new connections, and better work.",
  },
];

function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-medium tracking-tight">
      <span className="inline-flex h-9 items-center rounded-md bg-primary px-2 font-mono text-sm font-semibold text-primary-foreground">
        DEV
      </span>
      <span className="text-foreground">hub</span>
    </span>
  );
}

function Avatar({ variant = "default" }: { variant?: "default" | "brand" }) {
  return (
    <Image
      src={variant === "brand" ? "/img/icon/main.svg" : "/img/pfp/default.webp"}
      alt=""
      width={44}
      height={44}
      className="size-11 rounded-xl bg-zinc-100 object-cover"
    />
  );
}

function ActivityPreview() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <p className="text-sm font-medium">Live from the community</p>
          <p className="mt-0.5 text-xs text-zinc-500">Builders sharing what they ship</p>
        </div>
        <span className="flex items-center gap-2 font-mono text-xs text-zinc-400">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          live
        </span>
      </div>

      <article className="relative px-5 py-5 sm:px-6">
        <span className="absolute bottom-0 left-[43px] top-5 w-px bg-violet-500/50 sm:left-[47px]" />
        <div className="relative flex gap-3.5">
          <Avatar variant="brand" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
              <span className="font-semibold">bytecraft</span>
              <span className="text-zinc-500">@bytecraft · 12m</span>
            </div>
            <span className="mt-2 inline-flex rounded-md bg-violet-500/10 px-2 py-1 font-mono text-[11px] text-violet-300">
              PROJECT UPDATE
            </span>
            <p className="mt-3 text-sm leading-6 text-zinc-200 sm:text-[15px]">
              Shipped a smaller, faster activity feed today. Less noise, more useful conversations.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-black/60 p-4 font-mono text-xs leading-6 text-zinc-300 sm:text-sm">
              <code>
                <span className="text-fuchsia-400">export</span>{" "}
                <span className="text-sky-300">function</span> ship(feature: Feature) {"{"}
                {"\n  "}<span className="text-fuchsia-400">return</span> deploy(feature)
                {"\n"}{"}"}
              </code>
            </pre>
            <div className="mt-4 flex items-center gap-5 text-xs text-zinc-500">
              <span className="flex items-center gap-1.5"><MessageCircle className="size-4" /> 8</span>
              <span className="flex items-center gap-1.5"><Repeat2 className="size-4" /> 3</span>
              <span className="flex items-center gap-1.5"><Heart className="size-4" /> 24</span>
              <Bookmark className="ml-auto size-4" />
            </div>
          </div>
        </div>
      </article>

      <article className="relative border-t border-white/10 px-5 py-4 sm:px-6">
        <div className="relative flex gap-3.5">
          <Avatar />
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-x-2 text-sm">
              <span className="font-semibold">saurabh</span>
              <span className="text-zinc-500">@notsaurabh · 4m</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-zinc-300">
              Love the focus. The new feed feels much easier to scan—and the types are clean.
            </p>
          </div>
        </div>
      </article>

      <div className="grid border-t border-white/10 text-sm sm:grid-cols-2">
        <div className="flex items-center gap-3 px-5 py-4 text-zinc-300 sm:border-r sm:border-white/10 sm:px-6">
          <span className="grid size-9 place-items-center rounded-lg bg-violet-500/10 text-violet-300">
            <UserPlus className="size-4" />
          </span>
          <span><strong className="font-medium text-white">New connection</strong><br /><span className="text-xs text-zinc-500">A developer followed your work</span></span>
        </div>
        <div className="flex items-center gap-3 border-t border-white/10 px-5 py-4 text-zinc-300 sm:border-t-0 sm:px-6">
          <span className="grid size-9 place-items-center rounded-lg bg-violet-500/10 text-violet-300">
            <Send className="size-4" />
          </span>
          <span><strong className="font-medium text-white">New message</strong><br /><span className="text-xs text-zinc-500">Keep the conversation going</span></span>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground selection:bg-primary/30">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" aria-label="DevHub home">
            <Brand />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-zinc-400 md:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="transition-colors hover:text-white">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white">
              Sign in
            </Link>
            <Link href="/signup" className="rounded-md bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-4">
              Join DevHub
            </Link>
          </div>
        </div>
      </header>

      <section className="relative border-b border-white/10" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:min-h-[760px] lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-10 lg:py-28">
          <div className="max-w-xl">
            <p className="font-mono text-sm tracking-[0.14em] text-violet-400">SHIP. SHARE. GROW.</p>
            <h1 id="hero-title" className="mt-6 text-balance text-5xl font-semibold tracking-[-0.045em] sm:text-6xl lg:text-7xl lg:leading-[1.02]">
              The Developer&apos;s <span className="text-violet-500">Social Terminal.</span>
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-8 text-zinc-400">
              Share ideas, code, and projects. Discover developers, join conversations, and build a network around the work you care about.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Join DevHub <ArrowRight className="size-4" />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500">
                Sign in
              </Link>
            </div>
            <a href="https://github.com/oyesaurabh/dev_hub" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-200">
              <Github className="size-4" /> Star on GitHub <ArrowRight className="size-3.5" />
            </a>
          </div>

          <ActivityPreview />
        </div>
      </section>

      <section id="about" className="border-b border-white/10 py-20 sm:py-24" aria-labelledby="about-title">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.18em] text-violet-400">BUILT FOR DEVELOPERS</p>
            <h2 id="about-title" className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">A useful community, without the noise.</h2>
            <p className="mt-4 text-base leading-7 text-zinc-400">DevHub keeps the focus on thoughtful updates, useful feedback, and genuine developer connections.</p>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
            {values.map(({ icon: Icon, title, description }) => (
              <article key={title} className="bg-background p-7 sm:p-8">
                <Icon className="size-5 text-violet-400" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="community" className="border-b border-white/10 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-10">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-violet-400">ONE PLACE TO KEEP BUILDING</p>
            <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">From first idea to useful feedback.</h2>
          </div>
          <div className="grid gap-6 text-sm text-zinc-400 sm:grid-cols-2">
            <p className="border-l border-violet-500/60 pl-5 leading-7">Share progress before it is polished. The best conversations often start while the work is still taking shape.</p>
            <p className="border-l border-white/15 pl-5 leading-7">Bookmark the ideas that help, message the people behind them, and keep your network close to your craft.</p>
          </div>
        </div>
      </section>

      <section id="open-source" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-8 rounded-2xl border border-white/10 bg-zinc-950 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-violet-400">OPEN SOURCE. ALWAYS.</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">Built by developers, for developers.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">DevHub is open source and community-first. Explore the code, suggest improvements, or help shape what comes next.</p>
            </div>
            <a href="https://github.com/oyesaurabh/dev_hub" target="_blank" rel="noreferrer" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-5 text-sm font-medium transition-colors hover:bg-white/5">
              <Github className="size-4" /> View on GitHub
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 py-20 text-center sm:py-24">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Your next good conversation starts here.</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-zinc-400">Join developers sharing what they know, what they are learning, and what they are building next.</p>
          <Link href="/signup" className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Create your account <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <Brand />
        <p>Made for people who build.</p>
        <div className="flex items-center gap-5">
          <Link href="/login" className="hover:text-zinc-200">Sign in</Link>
          <a href="https://github.com/oyesaurabh/dev_hub" target="_blank" rel="noreferrer" className="hover:text-zinc-200">GitHub</a>
        </div>
      </footer>
    </main>
  );
}
