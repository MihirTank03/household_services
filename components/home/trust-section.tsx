import { Shield, Clock, ThumbsUp, Headphones } from "lucide-react";

const trustItems = [
  {
    icon: Shield,
    title: "Verified Professionals",
    description:
      "Every professional undergoes thorough background checks and skill verification before joining our platform.",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
    iconBorder: "border-blue-500/20",
    glowHover: "hover:border-blue-500/30 hover:shadow-blue-500/5",
  },
  {
    icon: Clock,
    title: "On-Time Guarantee",
    description:
      "We value your time. Our professionals arrive within the scheduled window, or your next service is on us.",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-400",
    iconBorder: "border-teal-500/20",
    glowHover: "hover:border-teal-500/30 hover:shadow-teal-500/5",
  },
  {
    icon: ThumbsUp,
    title: "Satisfaction Guaranteed",
    description:
      "Not happy with the service? We will send another professional or provide a full refund, no questions asked.",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
    iconBorder: "border-amber-500/20",
    glowHover: "hover:border-amber-500/30 hover:shadow-amber-500/5",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description:
      "Our dedicated support team is available round the clock to assist you with any queries or concerns.",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-400",
    iconBorder: "border-rose-500/20",
    glowHover: "hover:border-rose-500/30 hover:shadow-rose-500/5",
  },
];

export function TrustSection() {
  return (
    <section className="relative w-full py-24 lg:py-32 overflow-hidden section-trust">
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl lg:text-4xl font-extrabold text-white leading-tight">
            Why Families Trust HomeServe
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400 leading-relaxed">
            We go above and beyond to ensure every service experience is safe, reliable, and exceeds your expectations.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`group rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:bg-white/[0.06] ${item.glowHover}`}
              >
                <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-xl ${item.iconBg} border ${item.iconBorder} ${item.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-500">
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
