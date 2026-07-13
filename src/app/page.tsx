import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  Code2,
  Github,
  Hash,
  Heart,
  Home,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Repeat2,
  Search,
  Users,
  Zap,
} from "lucide-react";
import Reveal from "@/components/landing/Reveal";

export const metadata: Metadata = {
  title: "DevHub — The Developer's Social Terminal",
  description:
    "DevHub is an open-source social platform for developers. A real-time feed for your work, direct messages for your ideas, and a network that speaks your language.",
};

const GITHUB_URL = "https://github.com/oyesaurabh/dev_hub";

/* ---------------------------------- atoms --------------------------------- */

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <Image
        src="/img/icon/main.svg"
        alt="DevHub logo"
        width={26}
        height={30}
        className="h-[26px] w-auto"
      />
      <span className="text-[15px] font-semibold tracking-tight text-white">
        devhub
      </span>
    </span>
  );
}

/** Vercel-style "+" marker sitting on a border intersection. */
function Cross({ className }: { className: string }) {
  return (
    <Plus
      aria-hidden="true"
      strokeWidth={1}
      className={`absolute z-10 size-4 text-white/25 max-lg:hidden ${className}`}
    />
  );
}

function InitialAvatar({
  initial,
  className = "size-9",
}: {
  initial: string;
  className?: string;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border border-white/10 bg-gradient-to-b from-zinc-700 to-zinc-800 text-[11px] font-semibold text-zinc-200 ${className}`}
    >
      {initial}
    </span>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
      {children}
    </p>
  );
}

/* ----------------------------------- nav ---------------------------------- */

function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="DevHub home">
          <Brand />
        </Link>

        <nav
          className="hidden items-center gap-6 text-sm text-zinc-400 md:flex"
          aria-label="Main navigation"
        >
          <a href="#features" className="transition-colors hover:text-white">
            Features
          </a>
          <a href="#realtime" className="transition-colors hover:text-white">
            Real-time
          </a>
          <a href="#open-source" className="transition-colors hover:text-white">
            Open source
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-full border border-white/15 px-4 py-1.5 text-sm text-zinc-300 transition-colors hover:border-white/40 hover:text-white sm:block"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-black transition-colors hover:bg-zinc-300"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------- feed preview ------------------------------ */

function FeedPost({
  initial,
  name,
  handle,
  time,
  children,
  replies,
  reposts,
  likes,
}: {
  initial: string;
  name: string;
  handle: string;
  time: string;
  children: React.ReactNode;
  replies: number;
  reposts: number;
  likes: number;
}) {
  return (
    <article className="border-b border-white/[0.06] px-4 py-4 sm:px-6">
      <div className="flex gap-3">
        <InitialAvatar initial={initial} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="font-medium text-white">{name}</span>
            <span className="truncate text-zinc-500">
              @{handle} · {time}
            </span>
            <MoreHorizontal className="ml-auto size-4 shrink-0 text-zinc-700" />
          </div>
          <div className="mt-1.5 text-[13px] leading-6 text-zinc-300">
            {children}
          </div>
          <div className="mt-3 flex items-center gap-6 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              <MessageCircle className="size-3.5" /> {replies}
            </span>
            <span className="flex items-center gap-1.5">
              <Repeat2 className="size-3.5" /> {reposts}
            </span>
            <span className="flex items-center gap-1.5">
              <Heart className="size-3.5" /> {likes}
            </span>
            <Bookmark className="ml-auto size-3.5" />
          </div>
        </div>
      </div>
    </article>
  );
}

function AppPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-16 max-w-4xl sm:mt-20">
      {/* soft monochrome glow */}
      <div className="absolute -inset-x-10 -top-10 bottom-0 -z-10 bg-[radial-gradient(closest-side,rgb(255_255_255/0.06),transparent)] blur-2xl" />

      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl shadow-black/60">
        {/* window chrome */}
        <div className="flex items-center gap-4 border-b border-white/[0.06] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-zinc-800" />
            <span className="size-2.5 rounded-full bg-zinc-800" />
            <span className="size-2.5 rounded-full bg-zinc-800" />
          </div>
          <div className="mx-auto flex h-6 w-full max-w-56 items-center justify-center gap-1.5 rounded-md bg-white/[0.04] font-mono text-[10px] text-zinc-500">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            devhub.app/home
          </div>
          <div className="w-10" />
        </div>

        <div className="flex">
          {/* icon rail */}
          <div className="hidden w-14 flex-col items-center gap-1 border-r border-white/[0.06] py-4 sm:flex">
            {[
              { icon: Home, active: true },
              { icon: Search },
              { icon: MessageCircle, badge: "3" },
              { icon: Bookmark },
              { icon: Bell, dot: true },
            ].map(({ icon: Icon, active, badge, dot }, i) => (
              <span
                key={i}
                className={`relative grid size-9 place-items-center rounded-lg ${
                  active ? "bg-white/[0.08] text-white" : "text-zinc-600"
                }`}
              >
                <Icon className="size-[17px]" />
                {badge && (
                  <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-white text-[9px] font-bold text-black">
                    {badge}
                  </span>
                )}
                {dot && (
                  <span className="absolute right-2 top-2 size-1.5 rounded-full bg-orange-500" />
                )}
              </span>
            ))}
            <InitialAvatar initial="S" className="mt-auto size-8" />
          </div>

          {/* feed */}
          <div className="min-w-0 flex-1">
            {/* composer */}
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-6">
              <InitialAvatar initial="S" />
              <span className="text-[13px] text-zinc-600">
                What are you building?
              </span>
              <span className="ml-auto rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black">
                Post
              </span>
            </div>

            <FeedPost
              initial="M"
              name="mira"
              handle="mirabuilds"
              time="2m"
              replies={12}
              reposts={4}
              likes={48}
            >
              <p>
                finally cracked optimistic updates for the feed. zustand +
                tanstack query is such a clean combo{" "}
                <span className="text-zinc-500">#buildinpublic</span>
              </p>
              <pre className="mt-2.5 overflow-x-auto rounded-lg border border-white/[0.06] bg-black p-3 font-mono text-[11px] leading-5 text-zinc-400">
                <code>
                  <span className="text-zinc-200">const</span> {"{ mutate }"} ={" "}
                  <span className="text-zinc-200">useMutation</span>
                  {"({"}
                  {"\n  "}mutationFn: createPost,
                  {"\n  "}onSuccess: () {"=>"} invalidate(
                  <span className="text-zinc-200">&quot;feed&quot;</span>),
                  {"\n"}
                  {"});"}
                </code>
              </pre>
            </FeedPost>

            <FeedPost
              initial="N"
              name="nightowl"
              handle="nightowl"
              time="14m"
              replies={31}
              reposts={9}
              likes={89}
            >
              <p>
                hot take: your side project doesn&apos;t need microservices.
                ship the monolith.
              </p>
            </FeedPost>
          </div>

          {/* right rail */}
          <div className="hidden w-56 shrink-0 flex-col gap-4 border-l border-white/[0.06] p-4 lg:flex">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-600">
                Trending
              </p>
              <div className="mt-2.5 space-y-2 text-xs">
                {["#buildinpublic", "#typescript", "#sideprojects"].map((tag) => (
                  <p key={tag} className="text-zinc-400">
                    {tag}
                    <span className="ml-2 text-zinc-700">↗</span>
                  </p>
                ))}
              </div>
            </div>
            <div className="border-t border-white/[0.06] pt-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-600">
                Who to follow
              </p>
              <div className="mt-3 space-y-3">
                {[
                  { name: "kai", handle: "kaicodes", initial: "K" },
                  { name: "priya", handle: "priyadev", initial: "P" },
                ].map((u) => (
                  <div key={u.handle} className="flex items-center gap-2.5">
                    <InitialAvatar initial={u.initial} className="size-7" />
                    <div className="min-w-0 text-xs">
                      <p className="truncate font-medium text-white">{u.name}</p>
                      <p className="truncate text-zinc-600">@{u.handle}</p>
                    </div>
                    <span className="ml-auto rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-medium text-white">
                      Follow
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-auto flex items-center gap-1.5 text-[11px] text-zinc-600">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              128 developers online
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- hero ---------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 px-6 pb-20 sm:pb-24 sm:pt-40">
      {/* faint monochrome glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_40%_at_50%_0%,rgb(255_255_255/0.08),transparent)]"
      />

      <div className="mx-auto max-w-3xl text-center">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 py-1 pl-3 pr-2.5 text-xs text-zinc-400 transition-colors [animation-delay:0ms] hover:border-white/35 hover:text-zinc-200 motion-safe:animate-fade-up"
        >
          <span className="size-1.5 rounded-full bg-green-500" />
          100% open source
          <ArrowUpRight className="size-3.5 text-zinc-600 transition-colors group-hover:text-white" />
        </a>

        <h1 className="mt-8 text-balance bg-gradient-to-b from-white via-white to-zinc-500 bg-clip-text text-5xl font-semibold leading-[1.06] tracking-tighter text-transparent [animation-delay:100ms] motion-safe:animate-fade-up sm:text-6xl md:text-7xl">
          Ship. Share. Connect.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-7 text-zinc-400 [animation-delay:200ms] motion-safe:animate-fade-up sm:text-lg sm:leading-8">
          DevHub is the open-source social platform for developers — a
          real-time feed for your work, direct messages for your ideas, and a
          network that speaks your language.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 [animation-delay:300ms] motion-safe:animate-fade-up sm:flex-row">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Get Started
            <ArrowRight className="size-4" />
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0a0a0a] px-6 text-sm font-medium text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
          >
            <Github className="size-4" />
            Star on GitHub
          </a>
        </div>
      </div>

      <div className="[animation-delay:450ms] motion-safe:animate-fade-up">
        <AppPreview />
      </div>
    </section>
  );
}

/* --------------------------------- features -------------------------------- */

const features = [
  {
    icon: Zap,
    title: "Real-time feed",
    description:
      "Posts stream in live with infinite scroll. No refresh button, no black-box algorithm.",
  },
  {
    icon: MessageCircle,
    title: "Direct messages",
    description:
      "Private conversations with presence, typing indicators, and unread counts.",
  },
  {
    icon: Bell,
    title: "Notifications",
    description:
      "Likes, replies, follows, and mentions arrive the instant they happen.",
  },
  {
    icon: Users,
    title: "Follow system",
    description:
      "Follow the developers you rate and shape a feed around their work.",
  },
  {
    icon: Hash,
    title: "Trending & hashtags",
    description:
      "See what the community is talking about right now, tag your posts to join in.",
  },
  {
    icon: Search,
    title: "Search & discovery",
    description:
      "Find developers by handle and posts by keyword — fast, as you type.",
  },
  {
    icon: Bookmark,
    title: "Bookmarks",
    description:
      "Save the posts worth coming back to in your personal reading list.",
  },
  {
    icon: Code2,
    title: "Rich media & code",
    description:
      "Share images and code blocks that render the way they deserve to.",
  },
];

function Features() {
  return (
    <section
      id="features"
      className="relative scroll-mt-16 border-b border-white/10"
    >
      <Cross className="-left-2 -top-2" />
      <Cross className="-right-2 -top-2" />

      <Reveal className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything a developer community needs.
          </h2>
          <p className="mt-3 max-w-xl text-pretty text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
            No noise, no engagement bait. Just the tools that make sharing work
            with other developers worth it.
          </p>
        </div>
      </Reveal>

      <div className="border-t border-white/10">
        <div className="grid gap-px bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }, i) => (
            <Reveal key={title} delay={(i % 4) * 0.06} className="bg-black">
              <article className="group h-full bg-black p-6 transition-colors duration-300 hover:bg-white/[0.02] sm:p-7">
                <Icon className="size-[18px] text-zinc-500 transition-colors duration-300 group-hover:text-white" />
                <h3 className="mt-4 text-sm font-medium text-white">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-zinc-500">
                  {description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- realtime -------------------------------- */

function ChatMock() {
  return (
    <div aria-hidden="true" className="relative">
      <div className="absolute -inset-8 -z-10 bg-[radial-gradient(closest-side,rgb(255_255_255/0.05),transparent)] blur-2xl" />
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a]">
        {/* chat header */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
          <InitialAvatar initial="M" className="size-8" />
          <div className="text-xs">
            <p className="font-medium text-white">mira</p>
            <p className="flex items-center gap-1.5 text-zinc-500">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              online
            </p>
          </div>
          <span className="ml-auto font-mono text-[10px] text-zinc-600">
            @mirabuilds
          </span>
        </div>

        <div className="space-y-3 p-4 text-[13px]">
          <div className="flex justify-start">
            <p className="max-w-[85%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-zinc-300">
              yo — saw your post. how&apos;d you get sockets running in prod?
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-white px-3.5 py-2.5 text-black">
              socket.io + a tiny express server. writing it up tonight
            </p>
            <span className="font-mono text-[10px] text-zinc-600">
              delivered · just now
            </span>
          </div>
          <div className="flex justify-start">
            <span className="flex gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.04] px-3.5 py-3">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 rounded-full bg-zinc-500 motion-safe:animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Realtime() {
  const points = [
    "Presence — see who's online right now",
    "Typing indicators and delivery states",
    "Unread counts that sync across the app",
  ];

  return (
    <section
      id="realtime"
      className="relative scroll-mt-16 border-b border-white/10"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <Eyebrow>Real-time by default</Eyebrow>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built on sockets, not refresh buttons.
          </h2>
          <p className="mt-4 max-w-md text-pretty text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
            Every conversation on DevHub is live. Messages, notifications, and
            feed updates are pushed over WebSockets the moment they happen.
          </p>
          <ul className="mt-7 space-y-3">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 text-sm text-zinc-300"
              >
                <span className="size-1 rounded-full bg-orange-500" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.12}>
          <ChatMock />
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- open source ------------------------------ */

function TerminalMock() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a]">
      <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-4 py-3">
        <span className="size-2.5 rounded-full bg-zinc-800" />
        <span className="size-2.5 rounded-full bg-zinc-800" />
        <span className="size-2.5 rounded-full bg-zinc-800" />
        <span className="ml-3 font-mono text-[11px] text-zinc-600">
          ~/dev_hub
        </span>
      </div>
      <div className="space-y-1.5 overflow-x-auto p-5 font-mono text-[12px] leading-6 sm:text-[13px]">
        <p className="whitespace-nowrap text-zinc-300">
          <span className="text-zinc-600">$</span> git clone
          github.com/oyesaurabh/dev_hub
        </p>
        <p className="text-zinc-600">Cloning into &apos;dev_hub&apos;... done.</p>
        <p className="text-zinc-300">
          <span className="text-zinc-600">$</span> npm install && npm run dev
        </p>
        <p className="text-zinc-300">
          <span className="text-white">▲ Next.js</span>
          <span className="text-zinc-500"> — ready on localhost:3000</span>
        </p>
        <p className="text-zinc-300">
          <span className="text-emerald-400">●</span>
          <span className="text-zinc-500"> socket.io — listening</span>
        </p>
        <p className="text-zinc-300">
          <span className="text-zinc-600">$</span>{" "}
          <span className="inline-block h-4 w-2 translate-y-0.5 bg-zinc-400 motion-safe:animate-pulse" />
        </p>
      </div>
    </div>
  );
}

const stack = [
  "Next.js 15",
  "React 19",
  "TypeScript",
  "Tailwind 4",
  "Socket.IO",
  "Express",
  "MongoDB",
  "Cloudinary",
];

function OpenSource() {
  return (
    <section
      id="open-source"
      className="relative scroll-mt-16 border-b border-white/10"
    >
      <Cross className="-left-2 -top-2" />
      <Cross className="-right-2 -top-2" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal className="lg:order-2">
          <Eyebrow>Open source</Eyebrow>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Read the code. Ship a PR.
          </h2>
          <p className="mt-4 max-w-md text-pretty text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
            DevHub isn&apos;t a black box. The whole platform — frontend and
            backend — is open source. Clone it, learn from it, self-host it, or
            make it better.
          </p>

          <div className="mt-7 flex max-w-md flex-wrap gap-2">
            {stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-400"
              >
                {tech}
              </span>
            ))}
          </div>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#0a0a0a] px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
          >
            <Github className="size-4" />
            oyesaurabh/dev_hub
            <ArrowUpRight className="size-3.5 text-zinc-600" />
          </a>
        </Reveal>

        <Reveal delay={0.12} className="lg:order-1">
          <TerminalMock />
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------- cta ---------------------------------- */

function FinalCta() {
  return (
    <section className="relative border-b border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_100%,rgb(255_255_255/0.06),transparent)]"
      />
      <Reveal className="relative mx-auto max-w-2xl px-6 py-24 text-center sm:py-32">
        <h2 className="text-balance bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-4xl font-semibold tracking-tighter text-transparent sm:text-5xl">
          Join the conversation.
        </h2>
        <p className="mx-auto mt-5 max-w-md text-pretty text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
          Create your handle, post what you&apos;re building, and meet the
          developers already talking shop.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-zinc-300"
          >
            Create your account
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-full px-5 text-sm text-zinc-400 transition-colors hover:text-white"
          >
            Log in instead
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------------------------- footer --------------------------------- */

function Footer() {
  return (
    <footer>
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <Brand />
          <p className="mt-4 text-sm leading-6 text-zinc-500">
            The developer&apos;s social terminal. Open source and community-first.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm sm:gap-20">
          <div>
            <p className="text-[13px] font-medium text-white">Product</p>
            <ul className="mt-3 space-y-2.5 text-[13px] text-zinc-500">
              <li>
                <a href="#features" className="transition-colors hover:text-white">
                  Features
                </a>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition-colors hover:text-white">
                  Sign up
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-medium text-white">Open source</p>
            <ul className="mt-3 space-y-2.5 text-[13px] text-zinc-500">
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Report an issue
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_URL}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white"
                >
                  License
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 font-mono text-[11px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} DevHub</p>
          <p>made for people who build</p>
        </div>
      </div>
    </footer>
  );
}

/* ----------------------------------- page ---------------------------------- */

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-black text-white selection:bg-white/20">
      <Navbar />
      <div>
        <div className="relative mx-auto max-w-6xl border-x border-white/10 max-lg:border-x-0">
          <Hero />
          <Features />
          <Realtime />
          <OpenSource />
          <FinalCta />
          <Footer />
        </div>
      </div>
    </main>
  );
}
