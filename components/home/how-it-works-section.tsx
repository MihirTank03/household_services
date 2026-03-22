import { Search, CalendarDays, UserCheck, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Choose a Service",
    description:
      "Browse our categories and select the service that fits your needs.",
    color: "text-primary",
    iconBg: "bg-primary",
    glowColor: "shadow-primary/30",
  },
  {
    icon: CalendarDays,
    step: "02",
    title: "Pick Date & Time",
    description:
      "Select a convenient date and time slot that works for your schedule.",
    color: "text-secondary",
    iconBg: "bg-secondary",
    glowColor: "shadow-secondary/30",
  },
  {
    icon: UserCheck,
    step: "03",
    title: "Get Matched",
    description:
      "We assign the best verified professional available in your area.",
    color: "text-amber-400",
    iconBg: "bg-amber-500",
    glowColor: "shadow-amber-500/30",
  },
  {
    icon: CheckCircle2,
    step: "04",
    title: "Service Done",
    description:
      "Sit back and relax while our expert handles everything for you.",
    color: "text-emerald-400",
    iconBg: "bg-emerald-500",
    glowColor: "shadow-emerald-500/30",
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative w-full py-24 lg:py-32 overflow-hidden section-how-it-works">
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center mb-14">
          <Badge className="mb-3.5 border-primary/20 bg-primary/10 text-primary hover:bg-primary/10 font-semibold text-xs">
            How It Works
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-extrabold text-white leading-tight">
            Book in 4 Simple Steps
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400 leading-relaxed">
            Getting help at home has never been easier. Follow these simple steps and have a professional at your door in no time.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative flex flex-col items-center text-center group">
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="absolute top-10 left-[calc(50%+40px)] hidden h-[2px] w-[calc(100%-80px)] lg:block">
                    <div className="h-full w-full bg-gradient-to-r from-white/10 via-primary/20 to-white/10 rounded-full" />
                  </div>
                )}

                <div className={`relative flex h-20 w-20 items-center justify-center rounded-2xl ${item.iconBg} text-white shadow-lg ${item.glowColor} group-hover:shadow-xl group-hover:scale-105 transition-all duration-300`}>
                  <Icon className="h-9 w-9" />
                  <div className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0a0e1a] text-xs font-bold text-white shadow-md border border-white/10">
                    {item.step}
                  </div>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-500 max-w-[220px]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
