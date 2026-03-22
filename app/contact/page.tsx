import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ContactForm } from "@/components/contact/contact-form";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  FileQuestion,
  Shield,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact & Support - HomeServe",
  description:
    "Get in touch with HomeServe support team. We are here to help you 24/7 with any questions or concerns.",
};

const supportTopics = [
  {
    icon: MessageCircle,
    title: "General Inquiry",
    description: "Questions about our services, pricing, or platform.",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
    iconBorder: "border-blue-500/20",
    hoverBorder: "hover:border-blue-500/30",
  },
  {
    icon: FileQuestion,
    title: "Booking Help",
    description: "Need help with an existing booking or rescheduling.",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-400",
    iconBorder: "border-teal-500/20",
    hoverBorder: "hover:border-teal-500/30",
  },
  {
    icon: Shield,
    title: "Safety Concern",
    description: "Report a safety issue or concern about a professional.",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
    iconBorder: "border-amber-500/20",
    hoverBorder: "hover:border-amber-500/30",
  },
];

const contactInfo = [
  {
    icon: Phone,
    label: "Phone",
    value: "1-800-HOMESERVE",
    detail: "Mon-Sat, 8AM-8PM",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
    iconBorder: "border-blue-500/20",
  },
  {
    icon: Mail,
    label: "Email",
    value: "support@homeserve.com",
    detail: "We respond within 2 hours",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-400",
    iconBorder: "border-teal-500/20",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "123 Service Ave, Suite 100",
    detail: "New York, NY 10001",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
    iconBorder: "border-amber-500/20",
  },
  {
    icon: Clock,
    label: "Hours",
    value: "24/7 Support Available",
    detail: "Emergency line always open",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-400",
    iconBorder: "border-rose-500/20",
  },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative py-14 lg:py-20 section-hero">
          <div className="relative mx-auto max-w-7xl px-4 text-center lg:px-8">
            <Badge className="mb-3.5 border-primary/20 bg-primary/10 text-primary hover:bg-primary/10 font-semibold text-xs">
              Support
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
              <span className="text-balance">
                How Can We{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300">
                  Help You
                </span>
                ?
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400">
              Our dedicated support team is here to help you with any questions,
              booking issues, or feedback. Reach out and we will get back to you
              quickly.
            </p>
          </div>
        </section>

        {/* Support Topics */}
        <section className="py-10">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {supportTopics.map((topic) => {
                const Icon = topic.icon;
                return (
                  <div
                    key={topic.title}
                    className={`rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-6 text-center transition-all duration-300 ${topic.hoverBorder} hover:shadow-lg hover:-translate-y-0.5 hover:bg-white/[0.06]`}
                  >
                    <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${topic.iconBg} border ${topic.iconBorder} ${topic.iconColor}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-display font-bold text-white">
                      {topic.title}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      {topic.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact Form + Info */}
        <section className="pb-20 pt-8">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  Send Us a Message
                </h2>
                <p className="mt-2 text-gray-400">
                  Fill out the form below and our team will get back to you
                  within 2 business hours.
                </p>
                <div className="mt-8">
                  <ContactForm />
                </div>
              </div>

              <div className="lg:col-span-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  Contact Information
                </h2>
                <p className="mt-2 text-gray-400">
                  Prefer to reach out directly? Here are all the ways to contact
                  us.
                </p>
                <div className="mt-8 flex flex-col gap-5">
                  {contactInfo.map((info) => {
                    const Icon = info.icon;
                    return (
                      <div key={info.label} className="flex items-start gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${info.iconBg} border ${info.iconBorder} ${info.iconColor}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">
                            {info.value}
                          </p>
                          <p className="text-sm text-gray-500">
                            {info.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-5">
                  <h3 className="font-display font-bold text-white">
                    Frequently Asked
                  </h3>
                  <div className="mt-4 flex flex-col gap-3">
                    {[
                      "How do I cancel a booking?",
                      "Are your professionals insured?",
                      "What is your refund policy?",
                      "Do you offer same-day service?",
                    ].map((q) => (
                      <p
                        key={q}
                        className="cursor-pointer text-sm text-gray-500 transition-colors hover:text-primary"
                      >
                        {q}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
