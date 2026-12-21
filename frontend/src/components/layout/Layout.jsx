import { useMemo, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

// 30 motivational quotes — one is shown per day on a 30-day cycle
const QUOTES = [
  "Success starts with showing up. Greatness starts with giving your best.",
  "Every call is an opportunity. Make every conversation count.",
  "Your next deal could be just one call away.",
  "Discipline will take you where motivation cannot.",
  "Don't wait for the perfect market. Create your own opportunities.",
  "Every NO brings you closer to your next YES.",
  "The fortune is in the follow-up. Never underestimate it.",
  "Big deals are built on small daily efforts.",
  "Your targets won't achieve themselves. Take action today.",
  "Be more consistent than your competition.",
  "A successful day begins with a positive mindset.",
  "Don't just sell properties. Build trust and relationships.",
  "One extra call today can make your entire month.",
  "Winners focus on solutions, not excuses.",
  "Your effort today is your success story tomorrow.",
  "Stay hungry for growth and humble enough to learn.",
  "A missed follow-up can become a missed opportunity.",
  "Confidence attracts clients. Knowledge earns their trust.",
  "Don't count your rejections. Count your improvements.",
  "Turn every site visit into an opportunity to build trust.",
  "Your competition rests. Your consistency creates the difference.",
  "Think bigger, communicate better, close smarter.",
  "A great salesperson listens more and promises less.",
  "Small progress every day leads to massive results.",
  "Don't chase commissions. Focus on creating real value.",
  "The best time to make that follow-up call is NOW.",
  "Your performance is your personal brand. Protect it.",
  "Be the executive clients remember and recommend.",
  "Stay focused. Your breakthrough might be closer than you think.",
  "30 days of discipline can change your sales performance. Keep going!"
];

// Picks today's quote based on the calendar day, cycling through all 30
const getTodaysQuote = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(2026, 0, 1);
  const diffDays = Math.floor((today - start) / 86400000);
  const index = ((diffDays % QUOTES.length) + QUOTES.length) % QUOTES.length;
  return QUOTES[index];
};

// A single, auto-scrolling motivational ticker shown above the navbar
const Ticker = ({ quote }) => (
  <>
    {Array.from({ length: 6 }).map((_, i) => (
      <span key={i} className="flex shrink-0 items-center gap-3 whitespace-nowrap px-6 py-2 text-[13px]">
        <Megaphone size={14} className="shrink-0 text-amber-400" />
        <span className="font-semibold tracking-wide text-amber-400">Quote of the day</span>
        <span className="text-slate-500">•</span>
        <span className="text-slate-100">{quote}</span>
        <span className="pl-3 text-amber-400/60">✦</span>
      </span>
    ))}
  </>
);

const QuoteBanner = () => {
  const quote = useMemo(() => getTodaysQuote(), []);

  return (
    <div className="relative flex items-center overflow-hidden border-b border-slate-800 bg-slate-950">
      <div className="flex animate-marquee items-center">
        <Ticker quote={quote} />
      </div>
      <div className="flex animate-marquee items-center" aria-hidden="true">
        <Ticker quote={quote} />
      </div>
    </div>
  );
};

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-black">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out lg:relative lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onClose={() => setIsSidebarOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <QuoteBanner />
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
