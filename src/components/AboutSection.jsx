import { useEffect } from "react";
import Reveal from "./Reveal";

// Sample call in the receptionist's real wording for a service the business
// hasn't listed. Keep it in step with how the live agent actually behaves.
const CALL = [
  { who: "Caller", text: "Hi, do you do brow tinting?" },
  { who: "AI receptionist", text: "I'm not certain we offer that, so the team will need to confirm. I can hold a time for you, though." },
  { who: "Caller", text: "Okay. Thursday at eleven?" },
  { who: "AI receptionist", text: "Just to check, that's Thursday, March 4 at 11 AM. Is that right?" },
  { who: "Caller", text: "Yes, perfect." },
];

const PRINCIPLES = [
  { title: "It doesn't guess", desc: "Services, prices and hours come from what you tell us and from your website. If the answer isn't there, it says so." },
  { title: "It checks before it books", desc: "Callers hear the day and time read back, and have to say yes before anything is booked." },
  { title: "You stay in charge", desc: "You set the hours, the details it asks for, and whether it answers live or calls back. Pause it whenever you like." },
];

export default function AboutSection() {
  // Opened from another page's About link, or directly at /#about.
  useEffect(() => {
    if (window.location.hash === "#about") document.getElementById("about")?.scrollIntoView();
  }, []);

  return (
    <section id="about" aria-labelledby="about-title" className="relative z-10 bg-[#2d2416] text-white px-4 sm:px-6 py-14 sm:py-20 scroll-mt-[52px]">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-10 md:gap-14 items-center">
          <Reveal>
            <div className="font-syne font-semibold text-[11px] text-[#e3c48d] mb-3">About Letconvo</div>
            <h2 id="about-title" className="font-syne font-black uppercase tracking-tight leading-[1.08]" style={{ fontSize: "clamp(26px,4vw,40px)", textWrap: "balance" }}>
              An AI receptionist for your business
            </h2>
            <p className="mt-4 font-dm font-medium text-[18px] sm:text-[20px] leading-snug text-[#e3c48d] max-w-[30rem]">
              You don't have to miss a call, because it takes the ones you can't get to.
            </p>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-white/80 max-w-[34rem]">
              <p>
                Picture a potential customer on your website. They like what they see, they call your number, and nobody picks up. That's a lead lost, and often a customer gone for good.
              </p>
              <p>
                We built Letconvo to help you win more of those customers by picking up their calls. When you're not available, your AI receptionist answers, takes the caller's details and books the appointment.
              </p>
              <p>
                Then it updates you on the calls that came in, so you always know who called and what they needed.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="bg-[#fdf8f3] text-[#1A1614] p-5 sm:p-7">
              <figcaption className="flex items-baseline justify-between gap-4 pb-3 mb-4 border-b border-[#d4c8b8]">
                <span className="font-syne font-bold text-[13px]">A call to a hair salon</span>
                <span className="text-[12px] text-[#4E4439]/80">Example</span>
              </figcaption>
              <dl className="space-y-3">
                {CALL.map(({ who, text }, i) => (
                  <div key={i} className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-3">
                    <dt className={`text-[12px] leading-[1.35rem] ${who === "AI receptionist" ? "font-medium text-[#7a5f31]" : "text-[#4E4439]/80"}`}>{who}</dt>
                    <dd className={`text-[14px] leading-[1.35rem] ${who === "AI receptionist" ? "font-medium" : "text-[#4E4439]"}`}>{text}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex items-center gap-3 bg-[#8B6E3C] text-white px-4 py-3">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">event_available</span>
                <span className="text-[13px] leading-snug"><strong className="font-medium">Thursday, March 4, 11 AM.</strong> Brow tinting, for the team to confirm.</span>
              </div>
            </figure>
          </Reveal>
        </div>

        <div className="mt-12 sm:mt-16 pt-8 border-t border-white/20 grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-10">
          {PRINCIPLES.map(({ title, desc }, i) => (
            <Reveal key={title} delay={i * 0.07}>
              <h3 className="font-syne font-bold text-[16px] text-[#e3c48d]">{title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/80">{desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
