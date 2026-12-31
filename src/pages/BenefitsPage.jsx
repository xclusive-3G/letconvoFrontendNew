import { motion } from "framer-motion";
import PageHero  from "../components/PageHero";
import Reveal    from "../components/Reveal";
import AboutSection from "../components/AboutSection";

import Footer    from "../components/Footer";
import { PAGE_PATHS } from "../config/routes";
import { SEO_LANDING_PAGES } from "./SeoLandingPage";

// const Pr = "#8B6E3C";

const BENEFITS = [
  { icon:"contact_emergency", title:"Maximize Revenue",   desc:"No more voicemails. Every caller gets answered, gets their questions handled, and can book on the spot." },
  { icon:"calendar_month",    title:"Automated Booking",  desc:"The AI checks your configured business hours and available slots to book appointments." },
  { icon:"phone_disabled",    title:"Eternal Uptime",     desc:"24/7/365 availability. Letconvo maintains your professional image round the clock." },
  { icon:"payments",          title:"Optimized Overhead", desc:"Drastically reduce staffing costs while increasing output and response times." },
];

const WITHOUT = ["Missed calls after hours","Staff overwhelmed at peak times","Manual appointment scheduling","Inconsistent customer experience","High staffing overhead","No data on call performance"];
const WITH    = ["Every call answered instantly, 24/7","Live answering or missed-call callback","Booking with configured availability","Consistent, branded interactions","Less manual call handling","Full analytics dashboard"];

const WHAT_LETCONVO_DOES = [
  { icon: "phone_in_talk", title: "Answers every call", desc: "Letconvo answers incoming calls when your team is busy, unavailable, or closed—so a missed call does not become a missed opportunity." },
  { icon: "person_add", title: "Captures more leads", desc: "It collects the caller details and reason for calling that your team needs to follow up, helping you turn more enquiries into customers." },
  { icon: "forum", title: "Answers customer questions", desc: "Your AI receptionist gives callers consistent answers about your services, hours, policies, and the information you choose to provide." },
  { icon: "event_available", title: "Books appointments", desc: "It checks availability, books appointments, and helps callers find or reschedule an existing booking without back-and-forth calls." },
];

// Written around the questions business owners commonly ask before choosing
// an AI receptionist. This is visible, helpful on-page content rather than
// keyword-only copy, and the matching JSON-LD below lets search engines
// understand the FAQ structure.
const FAQS = [
  {
    q: "What does an AI receptionist do?",
    a: "Letconvo AI answers incoming business calls, gives callers helpful information, captures lead details, and handles appointment requests using the information and availability you set for your business."
  },
  {
    q: "Can an AI receptionist capture leads after business hours?",
    a: "Yes. Letconvo is designed to answer calls around the clock, so callers can share their name, phone number, reason for calling, and other details your team needs to follow up."
  },
  {
    q: "Does LetConvo support voice cloning or impersonation?",
    a: "No. LetConvo is a business communication and appointment management platform that uses preconfigured synthetic voices for automated telephone conversations. LetConvo does not provide voice cloning, deepfake generation, celebrity impersonation, or unauthorized replication of real individuals' voices. The platform strictly prohibits identity impersonation, fraudulent communications, and deceptive use of artificial intelligence.",
  },
  {
    q: "Can Letconvo book and reschedule appointments?",
    a: "Yes. The AI can check your configured business hours and available slots, create appointments, look up an existing booking, and help callers update or reschedule it without making your team manage every call manually."
  },
  {
    q: "Will the AI answer questions about my business?",
    a: "Yes. You provide your greeting, services, policies, hours, booking requirements, and website information so the AI can give callers clear, consistent answers that reflect your business."
  },
  {
    q: "Who is an AI phone receptionist for?",
    a: "It is a practical fit for service businesses that rely on calls for new enquiries and bookings, including clinics, salons, legal practices, home-service providers, real-estate teams, restaurants, and other customer-facing businesses."
  },
];

function S({ children, bg, className="" }) {
  return (
    <section className={`relative px-4 sm:px-6 py-12 sm:py-14 ${className}`}
      style={{ background:bg, zIndex:10, position:"relative" }}>
      <div className="max-w-5xl mx-auto">{children}</div>
    </section>
  );
}
function H2({ children, center=false }) {
  return <h2 className={`font-syne font-black uppercase tracking-tight text-[#1A1614] leading-tight ${center?"text-center":""}`} style={{ fontSize:"clamp(20px,3vw,30px)" }}>{children}</h2>;
}
function Label({ children }) {
  return <div className="font-syne font-semibold text-[9px] uppercase tracking-[.2em] text-[#8B6E3C]/65 mb-2">{children}</div>;
}

export default function BenefitsPage({ setPage }) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <main style={{ position:"relative", zIndex:10 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageHero chip="Calls. Appointments. Follow-ups. 24/7." title="Never Miss a Business Call Again"
        hlWord="Business Call"
        sub={[
          "LetConvo is an automated business phone answering and appointment management platform that helps businesses handle incoming calls, schedule appointments, respond to customer enquiries, and manage follow-ups 24/7.",
          "Focus on growing your business while LetConvo handles your routine customer communications.",
        ]}
        primaryBtn="Try 15 Free Minutes"   primaryAction={() => setPage("getstarted")}
        secondaryBtn="View Pricing"     secondaryAction={() => setPage("pricing")} />

      {/* Benefits */}
      <S bg="rgb(255,255,255)">
        <Reveal className="mb-8 sm:mb-10">
          <Label>Why Letconvo AI</Label>
          <H2>Keep Your Business Calls Moving</H2>
          <p className="text-[#4E4439]/65 text-[12.5px] mt-2 max-w-lg leading-relaxed">We've engineered a receptionist that integrates seamlessly with your existing professional workflow.</p>
        </Reveal>
        {/* 2-col on mobile → 4-col on md */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
          {BENEFITS.map((b,i)=>(
            <Reveal key={b.title} delay={i*.07}>
              <div className="group">
                <div className="w-9 h-9 flex items-center justify-center text-[#8B6E3C] mb-3">
                  <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">{b.icon}</span>
                </div>
                <h3 className="font-syne font-bold uppercase tracking-[.06em] text-[#1A1614] mb-1.5 text-[10.5px] sm:text-[11px]">{b.title}</h3>
                <p className="text-[#4E4439]/70 leading-relaxed text-[11.5px] sm:text-[12.5px]">{b.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </S>

      {/* Plain-language product explanation for visitors arriving from search. */}
      <S bg="rgb(253,248,243)">
        <Reveal className="mb-8 sm:mb-10">
          <Label>What Letconvo Does</Label>
          <H2>An AI Receptionist That Keeps Every Opportunity Moving</H2>
          <p className="text-[#4E4439]/65 text-[12.5px] mt-2 max-w-2xl leading-relaxed">
            Letconvo is an AI phone receptionist and lead capture answering service for businesses that do not want to lose leads to missed calls. It answers callers, captures enquiries, provides useful information, and books appointments—24 hours a day.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
          {WHAT_LETCONVO_DOES.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.07}>
              <article className="h-full bg-white border border-[#d4c8b8]/55 p-5 sm:p-6">
                <div className="w-9 h-9 flex items-center justify-center text-[#8B6E3C] mb-4 bg-[#8B6E3C]/8 rounded-sm">
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </div>
                <h3 className="font-syne font-bold uppercase tracking-[.06em] text-[#1A1614] text-[11px] sm:text-[12px] mb-2">{item.title}</h3>
                <p className="text-[#4E4439]/70 leading-relaxed text-[11.5px] sm:text-[12px]">{item.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <div className="mt-6 sm:mt-8 flex items-start gap-3 bg-white border border-[#d4c8b8]/55 p-4 sm:p-5">
            <span className="material-symbols-outlined text-[#8B6E3C] text-[20px] flex-shrink-0">info</span>
            <p className="text-[#4E4439]/80 leading-relaxed text-[11.5px] sm:text-[12.5px]">
              <strong className="font-semibold text-[#1A1614]">Letconvo is a business phone receptionist only — it is not an image, video, or audio generation tool.</strong>{" "}
              It does not create images or videos, and it does not clone voices or imitate celebrities or any other real person. Calls are answered with a standard, pre-built synthetic voice that speaks on behalf of your business.
            </p>
          </div>
        </Reveal>
      </S>

      <AboutSection />

      {/* Bento grid — stacked on mobile, 12-col on md */}
      <S bg="rgb(236,231,224)" className="py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
          <Reveal className="md:col-span-8">
            <div className="relative overflow-hidden bg-[#e2ddd6] border border-[#ccc5ba]/50 p-6 sm:p-9 flex flex-col justify-end" style={{ minHeight:180 }}>
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage:"radial-gradient(rgba(139,110,60,.35) 1px, transparent 1.2px)", backgroundSize:"18px 18px" }}/>
              <div className="relative z-10">
                <h3 className="font-syne font-black text-[#8B6E3C] uppercase tracking-tight mb-1.5 text-[15px] sm:text-[17px]">Always On</h3>
                <p className="text-[#4E4439]/75 max-w-sm leading-relaxed text-[12px] sm:text-[12.5px]">Calls are answered day and night, including weekends and holidays, so customers never reach voicemail.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={.1} className="md:col-span-4">
            <div className="bg-[#8B6E3C] p-6 sm:p-8 flex flex-col justify-between text-white" style={{ minHeight:180 }}>
              <span className="material-symbols-outlined text-[28px] sm:text-[34px]" style={{ fontVariationSettings:"'FILL' 1" }}>bolt</span>
              <div>
                <h3 className="font-syne font-black uppercase tracking-tight mb-1.5 text-[14px] sm:text-[15px]">Connects to Your Tools</h3>
                <p className="text-white/78 leading-relaxed text-[12px] sm:text-[12.5px]">Send every call and booking to Zapier, Make, or your own webhook, and on to the apps you already use.</p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-4">
            <div className="bg-white border border-[#ccc5ba]/50 p-5 sm:p-6" style={{ minHeight:160 }}>
              <h3 className="font-syne font-black uppercase tracking-tight text-[#1A1614] mb-4 text-[12px] sm:text-[13px]">Analytics Hub</h3>
              <div className="space-y-2.5">
                {[["75%","#8B6E3C"],["50%","#0097A7"],["84%","#545F7E"]].map(([w,c],i)=>(
                  <div key={i} className="h-1.5 bg-[#e8e3dc] rounded-full overflow-hidden">
                    <motion.div initial={{width:0}} whileInView={{width:w}} viewport={{once:true}} transition={{delay:i*.1+.3,duration:.7,ease:[.16,1,.3,1]}}
                      className="h-full rounded-full" style={{background:c}}/>
                  </div>
                ))}
              </div>
              <p className="text-[#4E4439]/65 mt-3 leading-relaxed text-[11px] sm:text-[11.5px]">Actionable insights from every interaction and conversion.</p>
            </div>
          </Reveal>
          <Reveal delay={.1} className="md:col-span-8">
            <div className="relative overflow-hidden border border-[#ccc5ba]/50" style={{ minHeight:160 }}>
              <div className="absolute inset-0" style={{ background:"linear-gradient(135deg, #e6f4f3 0%, #fbf8f4 60%)" }}/>
              <span className="material-symbols-outlined absolute top-4 right-5 text-[#0097A7]/70 text-[30px] sm:text-[36px]">forward_to_inbox</span>
              <div className="absolute bottom-0 left-0 p-4 sm:p-6">
                <h3 className="font-syne font-black text-[#1A1614] uppercase tracking-tight mb-1 text-[13px] sm:text-[14px]">Seamless Transition</h3>
                <p className="text-[#4E4439]/75 max-w-sm text-[11.5px] sm:text-[12.5px] leading-relaxed">When a caller needs a person, Letconvo passes their details to your team for a quick follow-up.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </S>

      {/* Comparison — stacked on mobile, 2-col on md */}
      <S bg="rgb(253,248,243)">
        <Reveal className="mb-7 sm:mb-8">
          <Label>The Difference</Label>
          <H2>Traditional vs. Letconvo</H2>
          <p className="text-[#4E4439]/65 text-[12.5px] mt-2 leading-relaxed">See exactly what changes when you deploy Letconvo AI.</p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <Reveal delay={.08}>
            <div className="rounded-sm border border-red-200/60 p-5 sm:p-8" style={{ background:"rgba(254,242,242,0.45)" }}>
              <h3 className="font-syne font-bold text-[11px] sm:text-[12px] uppercase tracking-[.1em] text-red-700 mb-4 sm:mb-5">❌ Without Letconvo</h3>
              {WITHOUT.map(r=>(
                <div key={r} className="flex items-center gap-2.5 py-2 sm:py-2.5 border-b border-red-100/50 last:border-0 text-[12px] sm:text-[13px] text-[#4E4439]">
                  <span className="material-symbols-outlined text-red-400 text-[14px] sm:text-[15px] flex-shrink-0">close</span>{r}
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={.16}>
            <div className="rounded-sm border border-amber-300/50 p-5 sm:p-8" style={{ background:"rgba(255,251,235,0.45)" }}>
              <h3 className="font-syne font-bold text-[11px] sm:text-[12px] uppercase tracking-[.1em] text-[#8B6E3C] mb-4 sm:mb-5">✓ With Letconvo</h3>
              {WITH.map(r=>(
                <div key={r} className="flex items-center gap-2.5 py-2 sm:py-2.5 border-b border-amber-100/50 last:border-0 text-[12px] sm:text-[13px] text-[#4E4439]">
                  <span className="material-symbols-outlined text-[#8B6E3C] text-[14px] sm:text-[15px] flex-shrink-0">check_circle</span>{r}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </S>

      {/* Search-friendly FAQ: follows the existing section scale and colours. */}
      <S bg="rgb(253,248,243)">
        <Reveal className="mb-7 sm:mb-8">
          <Label>How Letconvo Helps</Label>
          <H2>AI Receptionist Questions, Answered</H2>
          <p className="text-[#4E4439]/65 text-[12.5px] mt-2 max-w-2xl leading-relaxed">
            Learn how Letconvo helps businesses answer calls, capture more leads, book appointments, and give customers useful answers when your team is unavailable.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1">
          {FAQS.map((faq, i) => (
            <Reveal key={faq.q} delay={i * 0.05}>
              <article className="border-t border-[#d4c8b8]/60 py-4 sm:py-5">
                <h3 className="font-syne font-bold text-[#1A1614] text-[12px] sm:text-[13px] leading-snug">{faq.q}</h3>
                <p className="text-[#4E4439]/70 leading-relaxed text-[12px] sm:text-[12.5px] mt-2">{faq.a}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </S>

      {/* Cross-links to industry landing pages + blog guides */}
      <S bg="rgb(255,255,255)">
        <Reveal className="mb-7 sm:mb-8">
          <Label>Solutions By Industry</Label>
          <H2>Built For How Your Business Actually Works</H2>
          <p className="text-[#4E4439]/65 text-[12.5px] mt-2 max-w-2xl leading-relaxed">
            Letconvo is configured around the calls your industry actually gets — from an AI receptionist for law firms and clinics (including laser clinics and other clinic-office settings) to a lead capture answering service for any business that loses opportunities to missed calls. See how it works for your business.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {Object.entries(SEO_LANDING_PAGES)
            .filter(([id]) => id !== "ai-receptionist-for-small-business")
            .map(([id, page], i) => (
              <Reveal key={id} delay={i * 0.06}>
                <a href={PAGE_PATHS[id]} onClick={(event) => { event.preventDefault(); setPage(id); }}
                  className="block h-full border border-[#d4c8b8]/55 bg-[#fdfaf6] p-5 hover:border-[#8B6E3C]/60 transition-colors">
                  <h3 className="font-syne font-black uppercase tracking-[.04em] text-[#1A1614] text-[12px]">{page.eyebrow}</h3>
                  <p className="text-[#4E4439]/70 leading-relaxed text-[11.5px] mt-2">{page.description}</p>
                </a>
              </Reveal>
            ))}
        </div>
        <Reveal delay={0.3} className="mt-6 sm:mt-7">
          <a href={PAGE_PATHS.blog} onClick={(event) => { event.preventDefault(); setPage("blog"); }}
            className="inline-flex items-center gap-1.5 font-syne font-bold text-[#8B6E3C] text-[11px] uppercase tracking-[.1em] hover:text-[#6b5228] transition-colors">
            Read our guides on missed calls &amp; AI receptionists →
          </a>
        </Reveal>
      </S>

      {/* CTA */}
      <S bg="rgb(255,255,255)" className="py-16 sm:py-20 text-center">
        <Reveal>
          <Label>Get Started</Label>
          <h2 className="font-syne font-black uppercase tracking-[-0.02em] text-[#1A1614] leading-[1.0] mb-5 sm:mb-6" style={{ fontSize:"clamp(28px,5.5vw,52px)" }}>
            Put Your Next<br/>Call to the Test.
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-5 flex-wrap mb-7 sm:mb-8">
            {[["verified_user","Implementation","Standardized Setup"],["support_agent","Support","Contact Our Team"]].map(([ic,lbl,val])=>(
              <div key={lbl} className="flex items-center gap-3 text-left bg-[#f7f2ec] border border-[#ccc5ba]/50 px-4 py-3 rounded-sm">
                <div className="w-8 h-8 rounded-full bg-[#8B6E3C]/10 flex items-center justify-center text-[#8B6E3C] flex-shrink-0">
                  <span className="material-symbols-outlined text-[15px]">{ic}</span>
                </div>
                <div>
                  <div className="font-syne font-bold uppercase tracking-[.1em] text-[#4E4439]/50 text-[9px]">{lbl}</div>
                  <div className="font-syne font-semibold text-[#1A1614] mt-0.5 text-[12px]">{val}</div>
                </div>
              </div>
            ))}
          </div>
          <motion.button whileHover={{ scale:1.04 }} whileTap={{ scale:.97 }} onClick={() => setPage("getstarted")}
            className="bg-[#8B6E3C] text-white font-syne font-bold uppercase tracking-[.12em] px-8 sm:px-12 py-3.5 sm:py-4 hover:bg-[#6b5228] transition-colors text-[11px] sm:text-[12px] w-full sm:w-auto">
            Try 15 Free Minutes
          </motion.button>
          <p className="text-[10.5px] text-[#4E4439]/45 mt-4">15 minutes of free AI calling credit · No commitment required</p>
        </Reveal>
      </S>

      <Footer setPage={setPage}/>
    </main>
  );
}
