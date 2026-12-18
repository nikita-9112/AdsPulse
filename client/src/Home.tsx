
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  FileDown,
  Lightbulb,
  LockKeyhole,
  Menu,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";

import { useAuth } from "../src/features/auth/AuthContext.js";

const features = [
  {
    icon: BarChart3,
    title: "Campaign Analytics",
    description:
      "Monitor impressions, clicks, conversions, cost and other essential campaign metrics.",
  },
  {
    icon: Activity,
    title: "Performance Monitoring",
    description:
      "Understand campaign performance through interactive charts and meaningful KPIs.",
  },
  {
    icon: Lightbulb,
    title: "Actionable Insights",
    description:
      "Identify performance issues with transparent, rule-based campaign analysis.",
  },
  {
    icon: FileDown,
    title: "Detailed Reports",
    description:
      "Generate and download campaign performance reports in PDF and CSV formats.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Integration",
    description:
      "Connect your Google Ads account through OAuth 2.0 with secure token handling.",
  },
  {
    icon: Target,
    title: "Centralized Dashboard",
    description:
      "Access your advertising performance information through one organized interface.",
  },
];

const steps = [
  {
    number: "01",
    title: "Connect Your Account",
    description:
      "Authorize AdsPulse to access your Google Ads account securely.",
    icon: MousePointerClick,
  },
  {
    number: "02",
    title: "Understand Performance",
    description:
      "Explore campaign metrics, visualizations and performance insights.",
    icon: BarChart3,
  },
  {
    number: "03",
    title: "Generate Reports",
    description:
      "Create downloadable reports to review and share your campaign performance.",
    icon: FileDown,
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { loginDemo } = useAuth();

  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleDemoAccess() {
    setError("");
    setDemoLoading(true);
  
    try {
      await loginDemo();
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Demo access is currently unavailable. Please try again later.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-white text-[#202124]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E8EAED] bg-white/95 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1A73E8] text-white shadow-md shadow-blue-200">
              <Activity size={23} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Ads<span className="text-[#1A73E8]">Pulse</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-[#5F6368] hover:text-[#1A73E8]">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-[#5F6368] hover:text-[#1A73E8]">
              How It Works
            </a>
            <a href="#about" className="text-sm font-medium text-[#5F6368] hover:text-[#1A73E8]">
              About
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#5F6368] transition hover:bg-gray-50 hover:text-[#1A73E8]"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="rounded-lg bg-[#1A73E8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Get Started <ArrowUpRight className="ml-1 inline" size={16} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-[#5F6368] hover:bg-gray-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="space-y-3 border-t border-gray-100 bg-white px-6 py-5 md:hidden">
            <a onClick={() => setMenuOpen(false)} href="#features" className="block py-2 text-sm font-medium">
              Features
            </a>
            <a onClick={() => setMenuOpen(false)} href="#how-it-works" className="block py-2 text-sm font-medium">
              How It Works
            </a>
            <a onClick={() => setMenuOpen(false)} href="#about" className="block py-2 text-sm font-medium">
              About
            </a>
            <Link to="/login" className="block py-2 text-sm font-semibold text-[#1A73E8]">
              Sign In
            </Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-[#F0F6FF] via-white to-[#F5F9FF]">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-[#1A73E8] shadow-sm">
                <Sparkles size={16} />
                Advertising Analytics Made Simpler
              </div>

              <h1 className="max-w-2xl text-4xl font-bold leading-[1.15] tracking-tight text-[#202124] sm:text-5xl lg:text-[58px]">
                Turn Your Ad Data Into{" "}
                <span className="text-[#1A73E8]">Smarter Decisions.</span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-[#5F6368] sm:text-lg">
                Monitor Google Ads campaigns, understand performance,
                uncover actionable insights and generate detailed reports
                — all from one intuitive dashboard.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDemoAccess}
                  disabled={demoLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A73E8] px-7 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {demoLoading ? "Opening Demo..." : "Explore Interactive Demo"}
                  {!demoLoading && <ArrowRight size={19} />}
                </button>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DADCE0] bg-white px-7 py-4 font-semibold text-[#202124] transition hover:border-[#1A73E8] hover:text-[#1A73E8]"
                >
                  Connect Google Ads
                  <ArrowUpRight size={18} />
                </Link>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-sm font-medium text-[#D93025]">
                  {error}
                </p>
              )}

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#5F6368]">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#188038]" />
                  Interactive Demo
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#188038]" />
                  Secure OAuth 2.0
                </span>
              </div>
            </div>

            {/* Dashboard Preview */}
            <div className="relative">
              <div className="absolute -inset-5 rounded-3xl bg-blue-200/30 blur-2xl" />

              <div className="relative rounded-2xl border border-[#E0E7F0] bg-white p-5 shadow-2xl shadow-blue-100/70 sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-5">
                  <div>
                    <p className="text-sm font-semibold text-[#202124]">Campaign Overview</p>
                    <p className="mt-1 text-xs text-[#80868B]">Illustrative dashboard preview</p>
                  </div>
                  <div className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#188038]">
                    Performance
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    { label: "Impressions", value: "128.4K", change: "Campaign reach" },
                    { label: "Clicks", value: "8,240", change: "User engagement" },
                    { label: "Conversions", value: "342", change: "Results tracked" },
                    { label: "CTR", value: "6.41%", change: "Click-through rate" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-[#E8EAED] bg-[#FAFBFF] p-4">
                      <p className="text-xs font-medium text-[#80868B]">{item.label}</p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-[#202124]">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs text-[#5F6368]">{item.change}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-[#E8EAED] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Performance Trend</p>
                    <span className="text-xs text-[#80868B]">Illustrative</span>
                  </div>

                  <div className="mt-5 flex h-32 items-end gap-2 sm:gap-3">
                    {[35, 50, 42, 68, 56, 78, 65, 91, 73, 100, 82, 95].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-[#1A73E8] to-[#8AB4F8] transition hover:opacity-75"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between text-[10px] text-[#80868B]">
                    <span>Week 1</span>
                    <span>Week 2</span>
                    <span>Week 3</span>
                    <span>Week 4</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#1A73E8]">
                    <Lightbulb size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#202124]">Performance Insights</p>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Understand what your campaign metrics are telling you.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-widest text-[#1A73E8]">
                Powerful Capabilities
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything You Need to Understand Your Ads
              </h2>
              <p className="mt-5 leading-7 text-[#5F6368]">
                From campaign monitoring to downloadable reports, get a
                clearer picture of your advertising performance.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-[#E8EAED] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1A73E8] transition group-hover:bg-[#1A73E8] group-hover:text-white">
                      <Icon size={24} />
                    </div>
                    <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#5F6368]">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-[#F8FAFD] px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-widest text-[#1A73E8]">
                Simple Workflow
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                How AdsPulse Works
              </h2>
              <p className="mt-5 leading-7 text-[#5F6368]">
                Get started with your advertising analytics in three simple steps.
              </p>
            </div>

            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div key={step.number} className="relative rounded-2xl border border-[#E8EAED] bg-white p-8 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl font-bold text-blue-100">{step.number}</span>
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1A73E8]">
                        <Icon size={24} />
                      </div>
                    </div>
                    <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#5F6368]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About / Security */}
        <section id="about" className="scroll-mt-24 px-6 py-24 lg:px-8">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-[#1A73E8]">
                Built for Clarity
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Better Insights. More Informed Decisions.
              </h2>
              <p className="mt-6 leading-8 text-[#5F6368]">
                AdsPulse brings important Google Ads performance information
                together in one place. Its transparent, rule-based insights
                help users identify areas that may need attention.
              </p>
              <div className="mt-7 space-y-4">
                {[
                  "Secure Google Ads OAuth integration",
                  "Meaningful performance metrics",
                  "Transparent rule-based insights",
                  "Downloadable campaign reports",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-medium text-[#3C4043]">
                    <CheckCircle2 size={19} className="shrink-0 text-[#188038]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-[#174EA6] to-[#1A73E8] p-9 text-white shadow-xl shadow-blue-200 sm:p-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <LockKeyhole size={28} />
              </div>
              <h3 className="mt-8 text-2xl font-bold">Your Data. Your Control.</h3>
              <p className="mt-4 leading-8 text-blue-100">
                AdsPulse uses secure authentication and encrypted OAuth
                refresh-token storage to protect connected account credentials.
              </p>
              <div className="mt-8 border-t border-white/20 pt-6">
                <p className="text-sm font-semibold">Analytics, not automation.</p>
                <p className="mt-2 text-sm leading-7 text-blue-100">
                  AdsPulse helps you understand campaign performance.
                  It does not automatically modify your live Google Ads campaigns.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-[#174EA6] to-[#1A73E8] px-7 py-16 text-center text-white shadow-xl shadow-blue-200 sm:px-12">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Ready to Explore AdsPulse?
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 text-blue-100">
              Explore the interactive demo or connect your own Google Ads
              account to start understanding campaign performance.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={demoLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-semibold text-[#1A73E8] transition hover:bg-blue-50 disabled:opacity-60"
              >
                {demoLoading ? "Opening Demo..." : "Explore Demo"}
                <ArrowRight size={18} />
              </button>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Get Started
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8EAED] bg-[#F8F9FA] px-6 py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Link to="/" className="text-xl font-bold">
              Ads<span className="text-[#1A73E8]">Pulse</span>
            </Link>
            <p className="mt-2 text-sm text-[#5F6368]">
              Making advertising performance easier to understand.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-[#5F6368]">
            <a href="#features" className="hover:text-[#1A73E8]">Features</a>
            <Link to="/login" className="hover:text-[#1A73E8]">Sign In</Link>
            <Link to="/register" className="hover:text-[#1A73E8]">Create Account</Link>
            <a href="https://github.com/nikita-9112/AdsPulse" target="_blank" rel="noreferrer" className="hover:text-[#1A73E8]">
              GitHub <ArrowUpRight className="inline" size={13} />
            </a>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-[#DADCE0] pt-6 text-center text-xs text-[#80868B]">
          © {new Date().getFullYear()} AdsPulse. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
