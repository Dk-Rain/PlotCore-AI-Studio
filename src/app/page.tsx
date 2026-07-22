"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { PLANS } from "@/lib/plans";
import {
  Sparkles,
  Play,
  Users,
  Globe,
  FileText,
  Film,
  Mic,
  Eye,
  ArrowRight,
  CheckCircle2,
  Star,
  Zap,
  ChevronDown,
  Menu,
  X,
  Megaphone,
  Target,
  Layers,
  Wand2,
  Plus,
  ShoppingBag,
  Tv,
  TrendingUp,
  Mail,
  Send,
  CornerDownLeft,
} from "lucide-react";

/* ── Real social-brand SVG icons (inline — lucide doesn't include these) ── */
function IconFacebook() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
function IconXTwitter() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function IconWhatsApp() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

const navItems = ["Features", "How It Works", "Who It's For", "Projects", "Pricing"];

const features = [
  { icon: Users, variant: "purple", title: "AI Character Builder", desc: "Design vivid characters with full backstories, appearances, and personality profiles in seconds." },
  { icon: Mic, variant: "pink", title: "Voice Synthesis", desc: "Assign unique AI voices to every character. Hundreds of natural, expressive voices across languages." },
  { icon: Globe, variant: "blue", title: "World Building", desc: "Craft rich environments - forests, cities, galaxies - with detailed lighting, mood, and atmosphere." },
  { icon: FileText, variant: "green", title: "Script Editor", desc: "Write, import, or auto-generate your screenplay with real-time AI suggestions and formatting." },
  { icon: Film, variant: "amber", title: "Scene Composer", desc: "Lay out every scene visually - camera angles, character positions, emotions, dialogue cues." },
  { icon: Eye, variant: "red", title: "PABU AI Director", desc: "PABU watches over your studio work, catching continuity errors, pacing issues, and story inconsistencies." },
  { icon: Sparkles, variant: "violet", title: "One-Click Generation", desc: "Render your entire animated story - scenes, voices, music - in one seamless pipeline." },
  { icon: Zap, variant: "cyan", title: "Instant Export", desc: "Export to MP4, GIF, storyboard PDFs, or publish directly to YouTube, Instagram, and TikTok." },
];

const workflow = [
  { num: "01", label: "Characters", desc: "Build your cast", variant: "purple" },
  { num: "02", label: "Worlds", desc: "Set the stage", variant: "blue" },
  { num: "03", label: "Script", desc: "Tell your story", variant: "green" },
  { num: "04", label: "Scenes", desc: "Plan each beat", variant: "amber" },
  { num: "05", label: "Generate", desc: "Bring it to life", variant: "pink" },
];

const audienceGroups = [
  {
    label: "Primary audience",
    note: "Core users who will use PlotCore AI Studio regularly",
    tone: "primary",
    people: ["Independent Content Creators", "Animation Creators & Studios", "Filmmakers & Video Producers", "Story Writers & Novelists", "Game Developers", "YouTubers", "Social Media Content Creators", "Advertising & Creative Agencies", "Marketing Teams", "Freelance Creative Professionals"],
  },
  {
    label: "Secondary audience",
    note: "Teams that benefit beyond daily entertainment creation",
    tone: "secondary",
    people: ["Businesses & Startups", "Educational Institutions", "Teachers & Trainers", "Churches & Religious Organizations", "NGOs & Nonprofit Organizations", "Corporate Communication Teams", "Publishers", "Event Organizers", "Media Companies", "Government & Public Awareness Agencies"],
  },
  {
    label: "Future audience",
    note: "New creative industries PlotCore AI Studio can grow into",
    tone: "future",
    people: ["TV Networks", "Streaming Platforms", "Music Video Producers", "Podcast Creators", "Comic & Manga Creators", "Virtual Influencer Creators", "AR/VR Content Studios", "Metaverse Creators", "AI Research & Innovation Labs", "Enterprise Creative Teams"],
  },
];

const showcaseProjects = [
  { title: "The Lost Kingdom", genre: "Fantasy Adventure", img: "/project-lost-kingdom.jpg", stat: "12 scenes", variant: "purple" },
  { title: "Galactic Odyssey", genre: "Sci-Fi Series", img: "/project-galactic.jpg", stat: "18 scenes", variant: "blue" },
  { title: "Dragon's Legacy", genre: "Animated Epic", img: "/project-dragon.jpg", stat: "15 scenes", variant: "amber" },
  { title: "Neon Warriors", genre: "Cyberpunk Short", img: "/project-neon.jpg", stat: "20 scenes", variant: "cyan" },
  { title: "Jungle Quest", genre: "Family Adventure", img: "/project-jungle.jpg", stat: "10 scenes", variant: "green" },
];

const commercialFormats = [
  { icon: Film, label: "Reels & TikTok", sub: "9:16 · 15–30s", variant: "pink" },
  { icon: Play, label: "YouTube Ads", sub: "16:9 · 6–60s", variant: "red" },
  { icon: ShoppingBag, label: "Product Spotlights", sub: "1:1 · loopable", variant: "cyan" },
  { icon: Tv, label: "TV / CTV Spots", sub: "16:9 · 15/30s", variant: "amber" },
];

const commercialPerks = [
  { icon: Target, variant: "purple", title: "Brief → Campaign in minutes", desc: "Describe your brand, product, and goal. PlotCore generates on-brand ad concepts instantly." },
  { icon: Layers, variant: "pink", title: "Auto-sized cutdowns", desc: "One master ad, every platform format — Reels, YouTube, CTV — rendered automatically." },
  { icon: Wand2, variant: "cyan", title: "AI voice & music sync", desc: "Match licensed music and expressive AI voiceover to your exact spot length and mood." },
  { icon: TrendingUp, variant: "amber", title: "Performance-ready output", desc: "Export campaign-ready files with captions, safe-zones, and platform specs baked in." },
];

const testimonials = [
  { quote: "PlotCore changed how I create content entirely. What took my team weeks now takes hours.", name: "Amara Osei", role: "Independent Animator", avatar: "AO", variant: "purple" },
  { quote: "The AI Director feature alone is worth it. It caught 12 continuity errors I would have shipped.", name: "James Liu", role: "YouTube Creator", avatar: "JL", variant: "pink" },
  { quote: "I shipped my first animated short in 3 days. PlotCore makes you feel like a full studio.", name: "Priya Sharma", role: "Storyteller & Writer", avatar: "PS", variant: "green" },
];

// Plans imported from shared src/lib/plans.ts — edit prices there
const plans = PLANS;

const faqs = [
  { q: "Do I need animation experience?", a: "Not at all. PlotCore is designed for writers, creators, and storytellers - no technical background needed." },
  { q: "What kinds of stories can I create?", a: "Any genre - fantasy, sci-fi, drama, comedy, horror, educational content, YouTube stories, short films, and more." },
  { q: "Can I use my own voice recordings?", a: "Yes. Upload custom voice samples for AI voice training on Creator and Studio plans." },
  { q: "How long does generation take?", a: "Most scenes render under 2 minutes. A full 10-minute episode typically completes in 15-30 minutes." },
  { q: "Can I cancel anytime?", a: "Absolutely. No contracts, no cancellation fees. Cancel with one click from your account settings." },
];

function sectionId(item: string) {
  return item.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={`landing-brand${compact ? " landing-brand-compact" : ""}`}>
      <span className="landing-brand-mark">
        <Image src="/plotcore-logo.png" alt="" width={32} height={32} priority className="image-cover" />
      </span>
      <span className="landing-brand-name">PlotCore</span>
    </Link>
  );
}

const heroChatSuggestions = [
  "Create a fantasy story about a lost princess",
  "Write a sci-fi script for a 3-minute short",
  "Design a cyberpunk character named Zero",
  "Build a jungle world for my adventure series",
];

export default function LandingPage() {
  const [menuOpen,      setMenuOpen]      = useState(false);
  const [activeFaq,     setActiveFaq]     = useState<number | null>(null);
  const [billYearly,    setBillYearly]    = useState(false);
  const [scrolled,      setScrolled]      = useState(false);
  const [heroPrompt,    setHeroPrompt]    = useState("");
  const [heroResponse,  setHeroResponse]  = useState<string | null>(null);
  const [heroLoading,   setHeroLoading]   = useState(false);
  const heroInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" }); // physical `top` required by scrollTo API
  }

  function scrollToContent() {
    document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
  }

  async function sendHeroPrompt(text: string) {
    const trimmed = text.trim();
    if (!trimmed || heroLoading) return;
    setHeroLoading(true);
    setHeroResponse(null);
    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, context: "landing_hero" }),
      });
      if (res.ok) {
        const data = await res.json();
        setHeroResponse(data.response ?? data.reply ?? "Here's what I can do — sign up to get started!");
      } else {
        setHeroResponse("Pabu AI is warming up — sign up to start creating!");
      }
    } catch {
      setHeroResponse("Pabu AI is warming up — sign up to start creating!");
    } finally {
      setHeroLoading(false);
    }
  }

  function handleHeroKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendHeroPrompt(heroPrompt);
    }
  }

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <BrandLogo />

          <div className="landing-nav-links hide-sm">
            {navItems.map((item) => (
              <a key={item} href={`#${sectionId(item)}`} className="landing-nav-link">
                {item}
              </a>
            ))}
          </div>

          <div className="landing-nav-actions">
            <Link href="/auth" className="btn btn-sm btn-outline hide-sm landing-nav-signin">
              Sign In
            </Link>
            <Link href="/auth?tab=signup" className="btn btn-sm btn-primary">
              Get Started Free
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="landing-menu-button show-mobile-only"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div className="landing-mobile-menu">
          <div className="landing-mobile-menu-inner">
            {navItems.map((item) => (
              <a key={item} href={`#${sectionId(item)}`} onClick={() => setMenuOpen(false)} className="landing-mobile-link">
                {item}
              </a>
            ))}
            <div className="landing-mobile-actions">
              <Link href="/auth" className="btn btn-outline btn-full landing-button-dark">
                Sign In
              </Link>
              <Link href="/auth?tab=signup" className="btn btn-primary btn-full">
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      )}

      <section className="landing-hero">
        <div className="landing-hero-bg" aria-hidden="true">
          <video
            className="landing-hero-video"
            src="/header-background.mp4"
            autoPlay
            loop
            muted
            playsInline
          />
          <div className="landing-hero-video-overlay" />
          <div className="blob-1 landing-blob landing-blob-1" />
          <div className="blob-2 landing-blob landing-blob-2" />
          <div className="blob-3 landing-blob landing-blob-3" />
          <div className="landing-grid-bg" />
        </div>

        <div className="landing-hero-content">
          {/* ── Animated Studio GIF Banner ── */}
          <div className="hero-anim-banner" aria-hidden="true">
            <div className="hero-anim-track">
              {/* Film strip frames cycling through icons */}
              {["✦ Characters", "✦ Voices", "✦ Worlds", "✦ Script", "✦ Scenes", "✦ Generate", "✦ Export", "✦ AI Director"].map((label) => (
                <span key={label} className="hero-anim-chip">{label}</span>
              ))}
              {/* Duplicate for seamless loop */}
              {["✦ Characters", "✦ Voices", "✦ Worlds", "✦ Script", "✦ Scenes", "✦ Generate", "✦ Export", "✦ AI Director"].map((label) => (
                <span key={`b-${label}`} className="hero-anim-chip">{label}</span>
              ))}
            </div>
          </div>

          <div className="landing-beta-badge">
            <span className="dot-pulse landing-beta-dot" />
            <span>NOW IN OPEN BETA - FREE TO USE</span>
          </div>

          <h1>
            The AI Studio for
            <br />
            <span className="gradient-text">Epic Storytellers</span>
          </h1>
          <p>
            PlotCore is a creative AI studio for stunning animated stories - characters, voices,
            worlds, scripts, and full cinematic production - all from one intelligent workspace.
          </p>

          {/* ── Hero Chat Prompt Box ── */}
          <div className="hero-prompt-wrap">
            <div className="hero-prompt-box">
              <textarea
                ref={heroInputRef}
                className="hero-prompt-input"
                placeholder="Ask Pabu AI anything — describe your story, character, or world…"
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
                onKeyDown={handleHeroKey}
                rows={1}
                maxLength={400}
              />
              <button
                type="button"
                className={`hero-prompt-send${heroLoading ? " loading" : ""}`}
                onClick={() => sendHeroPrompt(heroPrompt)}
                aria-label="Send message"
                disabled={heroLoading || !heroPrompt.trim()}
              >
                {heroLoading
                  ? <span className="hero-prompt-spinner" />
                  : <Send size={16} />}
              </button>
            </div>

            <div className="hero-prompt-hint">
              <CornerDownLeft size={11} />
              <span>Press Enter to send · Shift+Enter for new line</span>
            </div>

            {/* Suggestion chips */}
            <div className="hero-prompt-chips">
              {heroChatSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="hero-prompt-chip"
                  onClick={() => { setHeroPrompt(s); heroInputRef.current?.focus(); }}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* AI Response bubble */}
            {(heroResponse || heroLoading) && (
              <div className="hero-prompt-response">
                <span className="hero-prompt-avatar">P</span>
                <div className="hero-prompt-reply">
                  {heroLoading
                    ? <span className="hero-prompt-dots"><span /><span /><span /></span>
                    : heroResponse}
                </div>
              </div>
            )}
          </div>

          <div className="landing-hero-actions">
            <Link href="/auth?tab=signup" className="btn btn-xl btn-primary glow-brand">
              <Sparkles size={18} /> Start Creating - It&apos;s Free
            </Link>
            <button type="button" className="btn btn-xl landing-button-dark">
              <Play size={18} /> Watch 90s Demo
            </button>
          </div>

          <div className="landing-social-proof">
            <div className="landing-proof-item">
              <div className="landing-avatar-stack" aria-hidden="true">
                {["A", "J", "P", "M"].map((initial, index) => (
                  <span key={initial} className={`landing-avatar landing-avatar-${index + 1}`}>
                    {initial}
                  </span>
                ))}
              </div>
              <span>12,000+ creators</span>
            </div>
            <div className="landing-proof-item landing-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={13} className="landing-star" />
              ))}
              <span>4.9/5 rating</span>
            </div>
            <span>No credit card required</span>
          </div>
        </div>

        {/* ── Scroll-down chevron ── */}
        <button
          type="button"
          onClick={scrollToContent}
          className="hero-scroll-down"
          aria-label="Scroll to content"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </section>

      <section id="features" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div className="landing-kicker landing-kicker-brand">POWERFUL FEATURES</div>
            <h2>Everything a storyteller needs</h2>
            <p>From first idea to final render, PlotCore covers every stage of animated storytelling.</p>
          </div>

          <div className="landing-feature-grid">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="card feature-card landing-feature-card feat-card-anim"
                  style={{ "--feat-delay": `${i * 80}ms` } as React.CSSProperties}
                >
                  <div className={`landing-feature-icon landing-tone-${feature.variant}`}>
                    <Icon size={20} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="landing-section landing-section-surface">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div className="landing-kicker landing-kicker-green">THE WORKFLOW</div>
            <h2>5 steps to your first story</h2>
            <p>Simple. Fast. Surprisingly powerful.</p>
          </div>

          <div className="landing-workflow">
            {workflow.map((step, index) => (
              <Fragment key={step.num}>
                <div className="landing-workflow-step">
                  <div className={`landing-workflow-icon landing-tone-${step.variant}`}>
                    <span>{step.num}</span>
                  </div>
                  <strong>{step.label}</strong>
                  <p>{step.desc}</p>
                </div>
                {index < workflow.length - 1 && <div className="landing-workflow-arrow">-&gt;</div>}
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      <section id="who-its-for" className="landing-audience-section">
        <div className="landing-audience-geometry" aria-hidden="true">
          <span className="landing-audience-geometry-square landing-audience-geometry-square-one" />
          <span className="landing-audience-geometry-square landing-audience-geometry-square-two" />
          <span className="landing-audience-geometry-circle landing-audience-geometry-circle-one" />
          <span className="landing-audience-geometry-circle landing-audience-geometry-circle-two" />
        </div>
        <div className="landing-container landing-audience-layout">
          <div className="landing-audience-heading">
            <div className="landing-kicker landing-kicker-brand">WHO PLOTCORE STUDIO IS FOR</div>
            <div className="landing-audience-problem-label">THE PROBLEM</div>
            <h2>Creative work should not need <span>ten tools and a full production team.</span></h2>
            <p className="landing-audience-problem">
              Turning an idea into high-quality creative content is slow, expensive, fragmented, and requires multiple tools, specialized skills, and coordinated teams.
            </p>
            <p>
              PlotCore Studio brings the creative process into one intelligent workspace, <span className="landing-audience-highlight">powered by Pabu</span> — its built-in creative AI Director for sharper stories, smoother production, and creative consistency.
            </p>
          </div>

          <div className="landing-audience-pabu-mark" aria-hidden="true">
            <div className="landing-audience-mark-square" />
            <div className="landing-audience-mark-circle" />
            <strong>PABU</strong>
            <span>AI DIRECTOR</span>
          </div>
        </div>

        <div className="landing-audience-marquees">
          {audienceGroups.map((group) => (
            <div key={group.label} className={`landing-audience-marquee landing-audience-marquee-${group.tone}`}>
              <div className="landing-audience-marquee-title">
                <span>{group.label}</span>
                <small>{group.note}</small>
              </div>
              <div className="landing-audience-marquee-window">
                <div className="landing-audience-marquee-track">
                  {[...group.people, ...group.people].map((person, index) => (
                    <span className="landing-audience-pill" key={`${person}-${index}`}>{person}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="projects" className="landing-project-section">
        <div className="landing-container">
          <div className="project-showcase-grid">
            <div>
              <div className="landing-kicker landing-kicker-blue">PROJECT WORLDS</div>
              <h2 className="landing-project-title">Build a whole visual slate, not just one scene.</h2>
              <p className="landing-project-copy">
                Your dashboard is designed around real productions: cinematic worlds, scene counts,
                story progress, and quick access to each project as PlotCore grows into a full app.
              </p>
              <Link href="/dashboard" className="btn btn-lg btn-primary glow-brand">
                Explore the Studio <ArrowRight size={16} />
              </Link>
            </div>

            <div className="project-showcase-media">
              <div className="project-showcase-feature">
                <Image src={showcaseProjects[0].img} alt={showcaseProjects[0].title} fill sizes="(max-inline-size: 900px) 100vw, 520px" className="image-cover" />
                <div className="project-showcase-shade" />
                <div className="project-showcase-copy">
                  <span className={`landing-text-${showcaseProjects[0].variant}`}>{showcaseProjects[0].genre}</span>
                  <strong>{showcaseProjects[0].title}</strong>
                  <p>{showcaseProjects[0].stat} ready for production planning</p>
                </div>
              </div>

              <div className="project-showcase-tile-grid">
                {showcaseProjects.slice(1).map((project) => (
                  <div key={project.title} className="project-showcase-tile">
                    <Image src={project.img} alt={project.title} fill sizes="(max-inline-size: 900px) 50vw, 260px" className="image-cover" />
                    <div className="project-showcase-shade" />
                    <div className="project-showcase-tile-copy">
                      <strong>{project.title}</strong>
                      <span className={`landing-text-${project.variant}`}>{project.genre}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-commercial-section">
        {/* ── Dual cinematic banner ── */}
        <div className="commercial-dual-banner">

          {/* Panel A — Animated / product-stage */}
          <div className="commercial-dual-panel commercial-dual-panel-main">
            <Image
              src="/hero-commercial.jpg"
              alt="PlotCore animated ad studio — product on stage under dramatic lighting"
              fill
              priority
              sizes="(max-inline-size: 900px) 100vw, 60vw"
              className="image-cover"
            />
            <div className="commercial-dual-shade" />
            <div className="commercial-dual-content">
              <div className="landing-kicker landing-kicker-pink">
                <Megaphone size={13} /> ANIMATED ADS
              </div>
              <h2>
                Not just stories —<br />
                <span className="gradient-text">Ads that convert.</span>
              </h2>
              <p>
                Create product spotlights, social cutdowns, and campaign-ready
                brand videos from a single brief.
              </p>
              <div className="commercial-actions">
                <Link href="/auth?tab=signup" className="btn btn-lg btn-primary glow-brand">
                  <Plus size={16} /> Start an Ad Campaign
                </Link>
                <Link href="/auth?tab=signup" className="btn btn-lg commercial-outline-btn">
                  <Sparkles size={16} /> Get AI Ad Ideas
                </Link>
              </div>
            </div>
          </div>

          {/* Panel B — Live-action studio */}
          <div className="commercial-dual-panel commercial-dual-panel-side">
            <Image
              src="/hero-liveaction.jpg"
              alt="PlotCore live-action ad studio — cinematic production quality"
              fill
              sizes="(max-inline-size: 900px) 100vw, 40vw"
              className="image-cover"
            />
            <div className="commercial-dual-shade commercial-dual-shade-side" />
            <div className="commercial-dual-content commercial-dual-content-side">
              <div className="landing-kicker landing-kicker-brand">
                <Film size={13} /> LIVE-ACTION STUDIO
              </div>
              <h3>Real footage.<br />AI-directed scenes.</h3>
              <p>
                Blend live-action clips with AI-generated sequences.
                Frame, grade, and cut — all inside PlotCore.
              </p>
              <Link href="/auth?tab=signup" className="btn commercial-outline-btn">
                <Play size={14} /> Explore Live-Action
              </Link>
            </div>
          </div>

        </div>

        <div className="landing-container">
          {/* ── Why Commercial ── */}
          <div className="commercial-perks-grid">
            {commercialPerks.map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="card commercial-perk-card">
                  <div className={`commercial-perk-icon landing-tone-${perk.variant}`}>
                    <Icon size={20} />
                  </div>
                  <strong>{perk.title}</strong>
                  <p>{perk.desc}</p>
                </div>
              );
            })}
          </div>

          {/* ── Supported formats ── */}
          <div className="commercial-section-head">
            <h3>Pick your canvas</h3>
            <span>PlotCore tunes every detail for the format you choose</span>
          </div>
          <div className="commercial-format-grid">
            {commercialFormats.map((format) => {
              const Icon = format.icon;
              return (
                <Link key={format.label} href="/auth?tab=signup" className="card commercial-format-card">
                  <div className={`commercial-icon landing-tone-${format.variant}`}>
                    <Icon size={20} />
                  </div>
                  <strong>{format.label}</strong>
                  <span>{format.sub}</span>
                </Link>
              );
            })}
          </div>

          {/* ── CTA strip ── */}
          <div className="commercial-cta-strip">
            <div className="commercial-cta-copy">
              <strong>Ready to launch your first AI ad?</strong>
              <span>Free to start — no credit card required.</span>
            </div>
            <Link href="/auth?tab=signup" className="btn btn-lg btn-primary glow-brand">
              <Megaphone size={16} /> Create Your Campaign
            </Link>
          </div>
        </div>
      </section>

      <section id="stories" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-heading landing-section-heading-compact">
            <h2>Loved by creators worldwide</h2>
            <p>Join 12,000+ storytellers already building on PlotCore</p>
          </div>
          <div className="landing-testimonial-grid">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="card landing-testimonial-card">
                <div className="landing-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={13} className="landing-star" />
                  ))}
                </div>
                <p>&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="landing-testimonial-author">
                  <div className={`landing-testimonial-avatar landing-tone-${testimonial.variant}`}>{testimonial.avatar}</div>
                  <div>
                    <strong>{testimonial.name}</strong>
                    <span>{testimonial.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Animated Stats Section ── */}
      <section className="stats-section">
        <div className="landing-container">
          <div className="stats-grid">
            {[
              { value: "12,000+", label: "Creators worldwide",   accent: "#8b5cf6", delay: "0ms"   },
              { value: "4.9 / 5", label: "Average rating",       accent: "#ec4899", delay: "120ms" },
              { value: "50,000+", label: "Stories produced",     accent: "#3b82f6", delay: "240ms" },
              { value: "99.9%",   label: "Platform uptime",      accent: "#10b981", delay: "360ms" },
            ].map((s) => (
              <div
                key={s.label}
                className="stats-card"
                style={{ "--stat-accent": s.accent, "--stat-delay": s.delay } as React.CSSProperties}
              >
                <div className="stats-card__orb" aria-hidden="true" />
                <strong className="stats-card__value">{s.value}</strong>
                <span className="stats-card__label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <style>{`
          .stats-section {
            padding: 80px 24px;
            background: linear-gradient(180deg, var(--surface) 0%, var(--bg) 100%);
            overflow: hidden;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
          }
          .stats-card {
            position: relative;
            overflow: hidden;
            border-radius: var(--r-xl);
            padding: 32px 24px 28px;
            background: var(--surface);
            border: 1px solid var(--border);
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            opacity: 0;
            animation: stat-rise 0.6s cubic-bezier(0.22,1,0.36,1) forwards;
            animation-delay: var(--stat-delay, 0ms);
            transition: transform 0.22s ease, box-shadow 0.22s ease;
          }
          .stats-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 40px rgba(0,0,0,0.12), 0 0 0 1px var(--stat-accent);
          }
          /* Glowing orb behind the number */
          .stats-card__orb {
            position: absolute;
            inset-block-start: -30px; inset-inline-start: 50%;
            transform: translateX(-50%);
            inline-size: 120px; block-size: 120px;
            border-radius: 50%;
            background: radial-gradient(circle, var(--stat-accent), transparent 70%);
            opacity: 0.18;
            pointer-events: none;
            animation: orb-pulse 3s ease-in-out infinite;
            animation-delay: var(--stat-delay, 0ms);
          }
          .stats-card__value {
            font-size: clamp(28px, 4vw, 40px);
            font-weight: 800;
            line-height: 1;
            color: var(--stat-accent);
            position: relative;
          }
          .stats-card__label {
            font-size: 12px;
            font-weight: 600;
            color: var(--muted);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            position: relative;
          }
          /* Left accent bar */
          .stats-card::before {
            content: "";
            position: absolute;
            inset-inline-start: 0; inset-block-start: 20%; inset-block-end: 20%;
            inline-size: 3px;
            border-radius: 0 3px 3px 0;
            background: var(--stat-accent);
            opacity: 0.7;
          }
          @keyframes stat-rise {
            from { opacity: 0; transform: translateY(24px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes orb-pulse {
            0%, 100% { opacity: 0.18; transform: translateX(-50%) scale(1); }
            50%       { opacity: 0.28; transform: translateX(-50%) scale(1.15); }
          }
          @media (max-inline-size: 860px) {
            .stats-grid { grid-template-columns: repeat(2, 1fr); }
          }
          @media (max-inline-size: 480px) {
            .stats-section { padding: 56px 16px; }
            .stats-grid { gap: 12px; }
            .stats-card { padding: 24px 16px 20px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .stats-card { animation: none; opacity: 1; }
            .stats-card__orb { animation: none; }
          }
        `}</style>
      </section>

      {/* ── Pabu AI — AI Director Section ── */}
      <section id="pabu-ai" className="pabu-section">

        {/* ══════════════════════════════════════
            TWO-COLUMN SPLIT: left = video bg, right = content
            ══════════════════════════════════════ */}
        <div className="pabu-split">

          {/* ── LEFT COLUMN — full-bleed video background ── */}
          <div className="pabu-left">
            {/* Pabu video fills entire left column as background */}
            <video
              className="pabu-video"
              src="/pabu_AI gif.webm"
              autoPlay
              loop
              muted
              playsInline
              aria-label="Pabu AI Director animated character"
            />
            {/* Right-edge fade so video bleeds into the right column */}
            <div className="pabu-left-fade" aria-hidden="true" />
          </div>

          {/* ── RIGHT COLUMN — all text content ── */}
          <div className="pabu-right">

            {/* Headline */}
            <p className="pabu-kicker">Powered by PlotCore Neuro-Director™</p>
            <h2 className="pabu-h2">
              Meet <span className="pabu-h2-name">Pabu</span> —<br />
              the AI that runs your entire production
            </h2>
            <p className="pabu-sub">
              Pabu is the superintelligent AI Director built into every PlotCore Studio project.
              It watches every frame, reads every line, and coordinates characters, voices, pacing,
              and cinematic framing — all in real time — so your story comes out exactly as you imagined it.
            </p>

            {/* Capability cards — 2×2 grid inside the right column */}
            <div className="pabu-caps">
              {[
                { color: "#818cf8", title: "Directorial Oversight",  body: "Reviews every scene for pacing, tension, and visual flow. Flags issues before you render a single frame." },
                { color: "#34d399", title: "Voice & Emotion Casting", body: "Auto-assigns tone, cadence, and raw emotional delivery to every character line from your script." },
                { color: "#f472b6", title: "Narrative Intelligence",  body: "Tracks arcs, motivations, and plot logic across every episode — keeping everything consistent." },
                { color: "#fbbf24", title: "Live Creative Prompting", body: "Ask Pabu for a plot twist, rewrite, or new scene brief. Full-context answers in seconds." },
              ].map((c) => (
                <div
                  key={c.title}
                  className="pabu-cap-card"
                  style={{ "--cap-color": c.color } as React.CSSProperties}
                >
                  <div className="pabu-cap-bar" />
                  <strong className="pabu-cap-title">{c.title}</strong>
                  <p className="pabu-cap-body">{c.body}</p>
                </div>
              ))}
            </div>

            {/* Terminal strip */}
            <div className="pabu-terminal">
              <div className="pabu-terminal-bar">
                <span className="pabu-terminal-dot" style={{ background: "#ff5f56" }} />
                <span className="pabu-terminal-dot" style={{ background: "#ffbd2e" }} />
                <span className="pabu-terminal-dot" style={{ background: "#27c93f" }} />
                <span className="pabu-terminal-title">pabu_director.log</span>
              </div>
              <div className="pabu-terminal-body">
                <span className="pabu-log pabu-log--ok">  [INIT]   Pabu AI Director loaded — all systems nominal</span>
                <span className="pabu-log pabu-log--info">[SCAN]   Analysing scene structure … 14 scenes detected</span>
                <span className="pabu-log pabu-log--warn">[ALERT]  Scene 7: pacing lag detected — applying correction</span>
                <span className="pabu-log pabu-log--info">[VOICE]  Casting emotion profiles … complete</span>
                <span className="pabu-log pabu-log--ok">  [READY]  Production cleared for render ✓</span>
                <span className="pabu-log pabu-log--cursor">█</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="pabu-actions">
              <Link href="/ai-director" className="pabu-btn-primary">
                <Sparkles size={15} />
                Open AI Director
              </Link>
              <Link href="/auth?tab=signup" className="pabu-btn-ghost">
                Start free — no card needed →
              </Link>
            </div>

          </div>{/* /pabu-right */}
        </div>{/* /pabu-split */}

        <style>{`
          /* ════════════════════════════════════════
             PABU AI SECTION  — full-bleed split
             ════════════════════════════════════════ */
          .pabu-section {
            position: relative;
            background: #04000f;
            overflow: hidden;
          }

          /* ── Split grid ── */
          .pabu-split {
            display: grid;
            grid-template-columns: 1fr 1fr;
            min-height: 760px;
          }

          /* ── LEFT — full-bleed video ── */
          .pabu-left {
            position: relative;
            overflow: hidden;
          }

          /* Video stretches to fill the entire left column */
          .pabu-video {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center top;
            display: block;
          }

          /* Gradient fade: bottom → dark + right-edge → dark,
             so it merges naturally into the right column */
          .pabu-left-fade {
            position: absolute;
            inset: 0;
            background:
              linear-gradient(to right,  transparent 55%, #04000f 100%),
              linear-gradient(to top,    transparent 70%, #04000f 100%);
            pointer-events: none;
          }

          /* ── RIGHT COLUMN ── */
          .pabu-right {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 28px;
            padding: 80px 64px 80px 48px;
            background: linear-gradient(to right, transparent, #04000f 18%);
          }

          /* Kicker */
          .pabu-kicker {
            font-family: "SF Mono", "Fira Code", monospace;
            font-size: 10px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: rgba(139,92,246,0.7);
            margin: 0;
          }

          /* Heading */
          .pabu-h2 {
            font-size: clamp(28px, 3.2vw, 48px);
            font-weight: 900;
            line-height: 1.08;
            color: #fff;
            margin: 0;
            letter-spacing: -0.02em;
          }
          .pabu-h2-name {
            background: linear-gradient(100deg, #c084fc 0%, #818cf8 45%, #34d399 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          /* Body copy */
          .pabu-sub {
            font-size: 15px;
            line-height: 1.8;
            color: rgba(255,255,255,0.5);
            margin: 0;
            max-width: 480px;
          }

          /* Capability cards — 2×2 */
          .pabu-caps {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          .pabu-cap-card {
            position: relative;
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 14px;
            padding: 18px 16px 16px;
            transition: border-color 0.2s, background 0.2s;
            overflow: hidden;
          }
          .pabu-cap-card:hover {
            background: rgba(255,255,255,0.07);
            border-color: var(--cap-color);
          }
          .pabu-cap-card::after {
            content: "";
            position: absolute;
            inset-block-start: 0; inset-inline-start: 0; inset-inline-end: 0;
            height: 1px;
            background: linear-gradient(90deg, transparent, var(--cap-color), transparent);
            opacity: 0.5;
          }
          .pabu-cap-bar {
            width: 24px; height: 3px;
            border-radius: 99px;
            background: var(--cap-color);
            margin-block-end: 12px;
            box-shadow: 0 0 8px var(--cap-color);
          }
          .pabu-cap-title {
            display: block;
            font-size: 12.5px;
            font-weight: 700;
            color: #f0e6ff;
            margin-block-end: 6px;
            line-height: 1.3;
          }
          .pabu-cap-body {
            font-size: 12px;
            color: rgba(255,255,255,0.42);
            line-height: 1.65;
            margin: 0;
          }

          /* Terminal */
          .pabu-terminal {
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid rgba(139,92,246,0.18);
            background: rgba(0,0,0,0.65);
            backdrop-filter: blur(12px);
            font-family: "SF Mono", "Fira Code", "Cascadia Code", monospace;
          }
          .pabu-terminal-bar {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 9px 14px;
            background: rgba(139,92,246,0.08);
            border-block-end: 1px solid rgba(139,92,246,0.14);
          }
          .pabu-terminal-dot {
            width: 10px; height: 10px;
            border-radius: 50%;
            opacity: 0.85;
          }
          .pabu-terminal-title {
            margin-inline-start: 4px;
            font-size: 10px;
            color: rgba(255,255,255,0.28);
            letter-spacing: 0.09em;
          }
          .pabu-terminal-body {
            padding: 14px 18px;
            display: flex;
            flex-direction: column;
            gap: 3px;
          }
          .pabu-log {
            display: block;
            font-size: 11px;
            line-height: 1.85;
            letter-spacing: 0.02em;
          }
          .pabu-log--ok   { color: #34d399; }
          .pabu-log--info { color: rgba(139,92,246,0.85); }
          .pabu-log--warn { color: #fbbf24; }
          .pabu-log--cursor {
            color: #c084fc;
            animation: pabu-cursor-blink 1s step-end infinite;
          }
          @keyframes pabu-cursor-blink {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0; }
          }

          /* CTAs */
          .pabu-actions {
            display: flex;
            align-items: center;
            gap: 18px;
            flex-wrap: wrap;
          }
          .pabu-btn-primary {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: linear-gradient(135deg, #7c3aed 0%, #a855f7 60%, #ec4899 100%);
            color: #fff;
            font-size: 14px;
            font-weight: 700;
            padding: 13px 28px;
            border-radius: 50px;
            text-decoration: none;
            box-shadow: 0 6px 28px rgba(124,58,237,0.45);
            transition: transform 0.18s, box-shadow 0.18s;
            letter-spacing: 0.01em;
          }
          .pabu-btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 36px rgba(124,58,237,0.62);
          }
          .pabu-btn-ghost {
            font-size: 13px;
            font-weight: 600;
            color: rgba(192,132,252,0.78);
            text-decoration: none;
            letter-spacing: 0.01em;
            transition: color 0.15s;
          }
          .pabu-btn-ghost:hover { color: #c084fc; }

          /* ── Responsive ── */
          @media (max-inline-size: 900px) {
            .pabu-split { grid-template-columns: 1fr; min-height: auto; }
            /* Video becomes a tall fixed-height banner on tablet */
            .pabu-left  { height: 460px; }
            .pabu-left-fade {
              background:
                linear-gradient(to bottom, transparent 40%, #04000f 92%);
            }
            .pabu-right {
              background: #04000f;
              padding: 44px 32px 60px;
              gap: 24px;
            }
            .pabu-sub { font-size: 14.5px; }
          }
          @media (max-inline-size: 640px) {
            .pabu-left  { height: 360px; }
            .pabu-right { padding: 36px 20px 52px; gap: 20px; }
            .pabu-h2    { font-size: 26px; letter-spacing: -0.01em; }
            .pabu-sub   { font-size: 14px; }
            .pabu-caps  { grid-template-columns: 1fr 1fr; gap: 10px; }
            .pabu-cap-title { font-size: 12px; }
            .pabu-cap-body  { font-size: 11.5px; }
            /* Terminal: allow horizontal scroll instead of line overflow */
            .pabu-terminal  { overflow-x: auto; }
            .pabu-terminal-body { padding: 12px 14px; }
            .pabu-log   { font-size: 10.5px; white-space: nowrap; }
            .pabu-btn-primary { font-size: 13px; padding: 11px 22px; }
            .pabu-kicker { font-size: 9.5px; }
          }
          @media (max-inline-size: 420px) {
            .pabu-left  { height: 280px; }
            .pabu-caps  { grid-template-columns: 1fr; }
            .pabu-h2    { font-size: 23px; }
            .pabu-actions { flex-direction: column; align-items: flex-start; gap: 12px; }
            .pabu-btn-primary { width: 100%; justify-content: center; }
          }
          @media (prefers-reduced-motion: reduce) {
            .pabu-log--cursor { animation: none; opacity: 1; }
          }
        `}</style>
      </section>

      <section id="pricing" className="landing-section landing-section-surface">
        <div className="landing-container">
          <div className="landing-section-heading landing-section-heading-compact">
            <h2>Simple, honest pricing</h2>
            <p>Start free. Upgrade when you&apos;re ready to go bigger.</p>
          </div>

          {/* ── Billing toggle ── */}
          <div className="pricing-toggle-wrap">
            <button
              type="button"
              onClick={() => setBillYearly(false)}
              className={`ptog-label ptog-label-btn${!billYearly ? " ptog-label--active" : ""}`}
            >
              Monthly
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={billYearly}
              onClick={() => setBillYearly(!billYearly)}
              className={`ptog-switch${billYearly ? " ptog-switch--on" : ""}`}
            >
              <span className="ptog-thumb" />
            </button>
            <button
              type="button"
              onClick={() => setBillYearly(true)}
              className={`ptog-label ptog-label-btn${billYearly ? " ptog-label--active" : ""}`}
            >
              Yearly <span className="ptog-save">Save big</span>
            </button>
          </div>

          <div className="landing-pricing-grid">
            {plans.map((plan) => {
              const price   = billYearly ? plan.yr      : plan.mo;
              const slashed = billYearly ? plan.yrSlash : plan.moSlash;
              const note    = billYearly ? plan.yrNote  : plan.moNote;
              return (
                <div key={plan.name} className={`card landing-plan-card${plan.highlight ? " landing-plan-card-featured glow-brand" : ""}`}>
                  {plan.highlight && <div className="landing-plan-badge">MOST POPULAR</div>}
                  <div className="landing-plan-head">
                    <strong>{plan.name}</strong>
                    <div className="landing-price-row">
                      {slashed && <span className="price-slash">{slashed}</span>}
                      <span className={plan.highlight ? "landing-price-featured" : ""}>{price}</span>
                      {price !== "Free" && <small>{plan.period}</small>}
                    </div>
                    {note && <p className="price-yr-note">{note}</p>}
                  </div>
                  <ul>
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <CheckCircle2 size={14} className={plan.highlight ? "landing-check-featured" : "landing-check"} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/auth?tab=signup" className={`btn btn-full${plan.highlight ? " btn-primary" : " btn-outline"}`}>
                    {plan.cta}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <style>{`
          /* Billing toggle */
          .pricing-toggle-wrap {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            margin-block-end: 36px;
          }
          .ptog-label {
            font-size: 13px;
            font-weight: 600;
            color: var(--muted);
            transition: color 0.2s;
          }
          /* Clickable label buttons */
          .ptog-label-btn {
            background: none;
            border: none;
            font-family: inherit;
            cursor: pointer;
            padding: 4px 10px;
            border-radius: var(--r-sm);
            transition: color 0.2s, background 0.2s;
          }
          .ptog-label-btn:hover { background: var(--surface2); color: var(--text); }
          .ptog-label--active { color: var(--text); }
          .ptog-save {
            display: inline-block;
            margin-inline-start: 6px;
            padding: 2px 7px;
            border-radius: 99px;
            font-size: 10px;
            font-weight: 800;
            background: rgba(16,185,129,0.12);
            color: #10b981;
            border: 1px solid rgba(16,185,129,0.25);
          }
          .ptog-switch {
            position: relative;
            inline-size: 44px; block-size: 24px;
            border-radius: 99px;
            background: var(--border2);
            border: none;
            cursor: pointer;
            transition: background 0.22s;
            flex-shrink: 0;
          }
          .ptog-switch--on { background: linear-gradient(135deg, var(--brand), var(--brand-mid)); }
          .ptog-thumb {
            position: absolute;
            inset-block-start: 3px; inset-inline-start: 3px;
            inline-size: 18px; block-size: 18px;
            border-radius: 50%;
            background: #fff;
            transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1);
            display: block;
          }
          .ptog-switch--on .ptog-thumb { transform: translateX(20px); }

          /* Slashed old price */
          .price-slash {
            font-size: 18px;
            color: var(--muted2);
            text-decoration: line-through;
            margin-inline-end: 4px;
            font-weight: 600;
          }
          .price-yr-note {
            font-size: 11px;
            color: var(--muted2);
            margin-block-start: 4px;
          }
        `}</style>
      </section>

      <section className="landing-section">
        <div className="landing-container-sm">
          <h2 className="landing-faq-title">Frequently asked questions</h2>
          <div className="landing-faq-list">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div key={faq.q} className="card landing-faq-item">
                  <button type="button" onClick={() => setActiveFaq(isOpen ? null : index)} className="landing-faq-question" aria-expanded={isOpen}>
                    <span>{faq.q}</span>
                    <ChevronDown size={17} className={isOpen ? "landing-faq-icon landing-faq-icon-open" : "landing-faq-icon"} />
                  </button>
                  {isOpen && <div className="landing-faq-answer">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <h2>Ready to tell your story?</h2>
        <p>
          Join thousands of creators building animated worlds with PlotCore. Free to start, powerful to grow.
        </p>
        <div className="landing-cta-actions">
          <Link href="/auth?tab=signup" className="btn btn-lg btn-primary glow-brand">
            <Sparkles size={18} /> Create Your Free Account
          </Link>
          <Link href="/dashboard" className="btn btn-lg landing-button-dark">
            Explore Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="lf">
        <div className="landing-container">

          {/* ── CTA Banner ── */}
          <div className="lf__cta-band">
            <div className="lf__cta-text">
              <span className="lf__cta-eyebrow">Start for free today</span>
              <h2 className="lf__cta-heading">Bring your stories to life with AI</h2>
            </div>
            <Link href="/auth?tab=signup" className="lf__cta-btn">
              <Sparkles size={15} /> Create Free Account
            </Link>
          </div>

          {/* ── Main grid: brand col + 3 link cols ── */}
          <div className="lf__grid">

            {/* Brand column */}
            <div className="lf__brand-col">
              <BrandLogo compact />
              <p className="lf__tagline">
                The AI-powered studio for animated storytelling. Build characters, worlds, and cinematic stories — all in one workspace.
              </p>

              {/* Social icons */}
              <div className="lf__socials">
                <a href="#" aria-label="Facebook" className="lf__social-btn lf__social-btn--fb">
                  <IconFacebook />
                </a>
                <a href="#" aria-label="X (Twitter)" className="lf__social-btn lf__social-btn--x">
                  <IconXTwitter />
                </a>
                <a href="#" aria-label="WhatsApp" className="lf__social-btn lf__social-btn--wa">
                  <IconWhatsApp />
                </a>
                <a href="#" aria-label="Email" className="lf__social-btn lf__social-btn--em">
                  <Mail size={14} />
                </a>
              </div>

              {/* Newsletter micro-form */}
              <div className="lf__newsletter">
                <p className="lf__nl-label">Get product updates</p>
                <div className="lf__nl-row">
                  <input className="lf__nl-input" type="email" placeholder="your@email.com" aria-label="Email for newsletter" />
                  <button type="button" className="lf__nl-btn">Subscribe</button>
                </div>
              </div>
            </div>

            {/* Link columns */}
            {[
              {
                title: "Product",
                links: [
                  { label: "Features",     href: "#features" },
                  { label: "How It Works", href: "#how-it-works" },
                  { label: "Pricing",      href: "#pricing" },
                  { label: "Changelog",    href: "#" },
                  { label: "Roadmap",      href: "#" },
                ],
              },
              {
                title: "Resources",
                links: [
                  { label: "Documentation", href: "#" },
                  { label: "Tutorials",     href: "#" },
                  { label: "Community",     href: "#" },
                  { label: "Blog",          href: "#" },
                  { label: "API Reference", href: "#" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About",    href: "#" },
                  { label: "Careers",  href: "#" },
                  { label: "Privacy",  href: "#" },
                  { label: "Terms",    href: "#" },
                  { label: "Security", href: "#" },
                ],
              },
            ].map((col) => (
              <div key={col.title} className="lf__link-col">
                <h3 className="lf__col-title">{col.title}</h3>
                <ul className="lf__link-list">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="lf__link">{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* ── Bottom bar ── */}
          <div className="lf__bottom">
            <span className="lf__copy">© 2025 PlotCore AI, Inc. All rights reserved.</span>
            <div className="lf__bottom-links">
              <a href="#" className="lf__bottom-link">Privacy</a>
              <a href="#" className="lf__bottom-link">Terms</a>
              <a href="#" className="lf__bottom-link">Cookies</a>
            </div>
            <span className="lf__made">Made with IBM Bob</span>
          </div>
        </div>

        <style>{`
          /* ═══════════════════════════════
             FOOTER  (lf = landing footer)
             ═══════════════════════════════ */
          .lf {
            background: #f5f4ff;
            border-block-start: 2px solid #ede9fe;
            padding: 0 24px 32px;
            position: relative;
            overflow: hidden;
          }

          /* ── CTA Band ── */
          .lf__cta-band {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 24px;
            background: linear-gradient(120deg, #6d28d9 0%, #8b5cf6 55%, #ec4899 100%);
            border-radius: 20px;
            padding: 36px 40px;
            margin: -2px 0 56px;
            flex-wrap: wrap;
          }
          .lf__cta-text { display: flex; flex-direction: column; gap: 6px; }
          .lf__cta-eyebrow {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.7);
          }
          .lf__cta-heading {
            font-size: clamp(18px, 3vw, 26px);
            font-weight: 800;
            color: #fff;
            margin: 0;
            line-height: 1.2;
          }
          .lf__cta-btn {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #fff;
            color: #6d28d9;
            font-size: 14px;
            font-weight: 700;
            padding: 13px 26px;
            border-radius: 50px;
            text-decoration: none;
            white-space: nowrap;
            transition: transform 0.18s, box-shadow 0.18s;
            box-shadow: 0 4px 20px rgba(0,0,0,0.18);
          }
          .lf__cta-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 28px rgba(0,0,0,0.22);
          }

          /* ── Grid layout ── */
          .lf__grid {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr 1fr;
            gap: 40px 48px;
            padding-block-end: 48px;
            border-block-end: 1px solid #e5e0f8;
          }

          /* Brand column */
          .lf__brand-col { display: flex; flex-direction: column; gap: 20px; }

          .lf__tagline {
            font-size: 13px;
            color: #6b7280;
            line-height: 1.75;
            max-inline-size: 280px;
            margin: 0;
          }

          /* Social buttons */
          .lf__socials { display: flex; gap: 8px; flex-wrap: wrap; }
          .lf__social-btn {
            inline-size: 36px; block-size: 36px;
            border-radius: 50%;
            background: #fff;
            border: 1.5px solid #e5e7eb;
            color: #6b7280;
            display: flex; align-items: center; justify-content: center;
            text-decoration: none;
            transition: background 0.18s, color 0.18s, border-color 0.18s, transform 0.18s, box-shadow 0.18s;
            box-shadow: 0 1px 3px rgba(0,0,0,0.07);
          }
          .lf__social-btn:hover { transform: translateY(-3px); }
          .lf__social-btn--fb:hover {
            background: #1877f2; border-color: #1877f2; color: #fff;
            box-shadow: 0 6px 16px rgba(24,119,242,0.35);
          }
          .lf__social-btn--x:hover {
            background: #111; border-color: #111; color: #fff;
            box-shadow: 0 6px 16px rgba(0,0,0,0.25);
          }
          .lf__social-btn--wa:hover {
            background: #25d366; border-color: #25d366; color: #fff;
            box-shadow: 0 6px 16px rgba(37,211,102,0.35);
          }
          .lf__social-btn--em:hover {
            background: #6d28d9; border-color: #6d28d9; color: #fff;
            box-shadow: 0 6px 16px rgba(109,40,217,0.35);
          }

          /* Newsletter */
          .lf__newsletter { display: flex; flex-direction: column; gap: 10px; }
          .lf__nl-label {
            font-size: 12px;
            font-weight: 600;
            color: #374151;
            margin: 0;
          }
          .lf__nl-row {
            display: flex;
            gap: 0;
            border-radius: 50px;
            overflow: hidden;
            border: 1.5px solid #d1d5db;
            background: #fff;
            max-inline-size: 300px;
            box-shadow: 0 1px 4px rgba(0,0,0,0.06);
          }
          .lf__nl-input {
            flex: 1;
            background: transparent;
            border: none;
            padding: 9px 14px;
            font-size: 12.5px;
            color: #111827;
            font-family: inherit;
            outline: none;
          }
          .lf__nl-input::placeholder { color: #9ca3af; }
          .lf__nl-btn {
            background: linear-gradient(135deg, #6d28d9, #8b5cf6);
            border: none;
            color: #fff;
            font-size: 11.5px;
            font-weight: 700;
            padding: 9px 16px;
            cursor: pointer;
            font-family: inherit;
            white-space: nowrap;
            border-radius: 50px;
            margin: 3px;
            transition: opacity 0.15s, transform 0.15s;
          }
          .lf__nl-btn:hover { opacity: 0.88; transform: scale(1.03); }

          /* Link columns */
          .lf__col-title {
            font-size: 10.5px;
            font-weight: 800;
            letter-spacing: 0.13em;
            text-transform: uppercase;
            color: #374151;
            margin-block-end: 18px;
          }
          .lf__link-list {
            list-style: none;
            display: flex;
            flex-direction: column;
            gap: 11px;
          }
          .lf__link {
            font-size: 13.5px;
            color: #6b7280;
            text-decoration: none;
            transition: color 0.15s;
          }
          .lf__link:hover { color: #6d28d9; }

          /* ── Bottom bar ── */
          .lf__bottom {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            padding-block-start: 24px;
            justify-content: space-between;
          }
          .lf__copy  { font-size: 12px; color: #9ca3af; }
          .lf__made  { font-size: 12px; color: #c4b5fd; font-weight: 600; }
          .lf__bottom-links { display: flex; gap: 16px; }
          .lf__bottom-link {
            font-size: 12px;
            color: #9ca3af;
            text-decoration: none;
            transition: color 0.15s;
          }
          .lf__bottom-link:hover { color: #6d28d9; }

          /* ── Tablet ── */
          @media (max-inline-size: 960px) {
            .lf__grid {
              grid-template-columns: 1fr 1fr;
              gap: 36px 32px;
            }
            .lf__brand-col { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; gap: 24px; }
            .lf__tagline { max-inline-size: 100%; }
            .lf__nl-row { max-inline-size: 100%; }
            .lf__cta-band { padding: 28px 24px; }
          }

          /* ── Mobile ── */
          @media (max-inline-size: 600px) {
            .lf { padding: 0 16px 28px; }

            /* CTA band: full-width stack, button stretches */
            .lf__cta-band {
              flex-direction: column;
              align-items: stretch;
              gap: 18px;
              padding: 24px 20px;
              margin-block-end: 36px;
              border-radius: 16px;
            }
            .lf__cta-heading { font-size: 20px; }
            .lf__cta-btn {
              width: 100%;
              justify-content: center;
              padding: 13px 20px;
              font-size: 13.5px;
            }

            /* Grid: single column */
            .lf__grid { grid-template-columns: 1fr; gap: 24px; }
            .lf__brand-col { flex-direction: column; gap: 16px; }

            /* Newsletter input fills width */
            .lf__nl-row { max-inline-size: 100%; }

            /* Two-column link grid on small screens */
            .lf__grid > .lf__link-col { min-width: 0; }

            /* Bottom bar: stack neatly */
            .lf__bottom {
              flex-direction: column;
              align-items: flex-start;
              gap: 10px;
              padding-block-start: 18px;
            }
            .lf__bottom-links { gap: 14px; flex-wrap: wrap; }
            .lf__copy { font-size: 11.5px; }
            .lf__made { font-size: 11.5px; }
          }

          /* ── Extra-small (≤380px) ── */
          @media (max-inline-size: 380px) {
            .lf { padding: 0 12px 24px; }
            .lf__cta-band { padding: 20px 16px; border-radius: 14px; }
            .lf__cta-heading { font-size: 18px; }
            .lf__socials { gap: 6px; }
            .lf__social-btn { inline-size: 32px; block-size: 32px; }
          }
        `}</style>
      </footer>
      {/* ── Scroll-to-top button ── */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={`scroll-top-btn${scrolled ? " scroll-top-btn--visible" : ""}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>

      <style>{`
        /* ── Scroll-down chevron in hero ── */
        .hero-scroll-down {
          position: absolute;
          inset-block-end: 32px;
          inset-inline-start: 50%;
          transform: translateX(-50%);
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 50%;
          inline-size: 44px; block-size: 44px;
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          transition: background 0.2s, color 0.2s, transform 0.2s;
          animation: chevron-bob 2.4s ease-in-out infinite;
          z-index: 2;
        }
        .hero-scroll-down:hover {
          background: rgba(255,255,255,0.16);
          color: #fff;
          transform: translateX(-50%) translateY(3px);
          animation-play-state: paused;
        }
        @keyframes chevron-bob {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(7px); }
        }

        /* ── Back-to-top button ── */
        .scroll-top-btn {
          position: fixed;
          inset-block-end: 28px;
          inset-inline-end: 24px;
          inline-size: 44px; block-size: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--brand), var(--brand-mid));
          border: none;
          color: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 18px rgba(109,40,217,0.45);
          z-index: 999;
          opacity: 0;
          transform: translateY(16px) scale(0.85);
          pointer-events: none;
          transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.34,1.56,0.64,1);
        }
        .scroll-top-btn--visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .scroll-top-btn:hover {
          transform: translateY(-3px) scale(1.08);
          box-shadow: 0 8px 28px rgba(109,40,217,0.6);
        }
        .scroll-top-btn:active {
          transform: translateY(0) scale(0.96);
        }

        @media (max-inline-size: 600px) {
          .scroll-top-btn { inset-block-end: 20px; inset-inline-end: 16px; inline-size: 40px; block-size: 40px; }
          .hero-scroll-down { inset-block-end: 20px; inline-size: 40px; block-size: 40px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-scroll-down { animation: none; }
          .scroll-top-btn { transition: opacity 0.2s; }
        }
      `}</style>
    </div>
  );
}
