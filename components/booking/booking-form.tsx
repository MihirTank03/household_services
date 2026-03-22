"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  MapPin,
  ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { services } from "@/lib/services-data";

const timeSlots = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

const steps = [
  { label: "Service", icon: ClipboardCheck },
  { label: "Schedule", icon: CalendarDays },
  { label: "Address", icon: MapPin },
  { label: "Confirm", icon: CheckCircle2 },
];

export function BookingForm() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("service") || "";
  const packageType = searchParams.get("package") || "basic";
  const providerId = searchParams.get("provider") || "";
  const priceFromUrl = searchParams.get("price") || "";

  const [currentStep, setCurrentStep] = useState(preselected ? 1 : 0);
  const [formData, setFormData] = useState({
    service: preselected,
    date: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const selectedService = services.find((s) => s.id === formData.service);

  function handleNext() {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          service: formData.service,
          date: formData.date,
          time: formData.time,
          address: formData.address,
          city: formData.city,
          notes: formData.notes,
          package_type: packageType,
          provider_id: providerId || undefined,
          price: priceFromUrl || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${res.status}`);
      }
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to create booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function canProceed() {
    switch (currentStep) {
      case 0:
        return formData.service !== "";
      case 1:
        return formData.date !== "" && formData.time !== "";
      case 2:
        return (
          formData.name !== "" &&
          formData.email !== "" &&
          formData.phone !== "" &&
          formData.address !== "" &&
          formData.city !== ""
        );
      case 3:
        return true;
      default:
        return false;
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border/50 bg-card p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/10">
          <CheckCircle2 className="h-8 w-8 text-amber-400" />
        </div>
        <h2 className="mt-6 font-display text-2xl font-bold text-foreground">
          Booking Confirmed!
        </h2>
        <p className="mt-3 text-muted-foreground">
          Your {selectedService?.name} service has been booked for{" "}
          {formData.date} at {formData.time}. We will send a confirmation to{" "}
          {formData.email}.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Booking ID:{" "}
          <span className="font-mono text-primary">
            #HS-{Math.floor(100000 + Math.random() * 900000)}
          </span>
        </p>
        <Button className="mt-6 bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90" asChild>
          <a href="/dashboard">Go to Dashboard</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress Steps */}
      <div className="mb-10 flex items-center justify-center gap-2">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isActive = index === currentStep;
          const isDone = index < currentStep;
          const stepColors = ["text-primary", "text-secondary", "text-accent", "text-amber-400"];
          const stepBgs = ["bg-primary", "bg-secondary", "bg-accent", "bg-amber-400"];
          return (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${isActive
                    ? `${stepBgs[index]} text-background shadow-lg`
                    : isDone
                      ? "bg-amber-400 text-background"
                      : "bg-muted text-muted-foreground"
                    }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-medium ${isActive
                    ? stepColors[index]
                    : isDone
                      ? "text-amber-400"
                      : "text-muted-foreground"
                    }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`mx-3 mb-5 h-px w-12 sm:w-20 ${isDone ? "bg-amber-400" : "bg-border"
                    }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/50 bg-card p-6 sm:p-8">
        {/* Step 1: Select Service */}
        {currentStep === 0 && (
          <div>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Select a Service
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose the service you need for your home.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                const isSelected = formData.service === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, service: service.id }))
                    }
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${isSelected
                      ? "border-primary/50 bg-primary/5 ring-1 ring-primary/50 glow-sm"
                      : "border-border/50 hover:border-border"
                      }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isSelected
                        ? "bg-primary text-background"
                        : "bg-muted text-muted-foreground"
                        }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {service.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {service.priceRange}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {currentStep === 1 && (
          <div>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Choose Date & Time
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick a date and time slot that works best for you.
            </p>
            <div className="mt-6 flex flex-col gap-6">
              <div>
                <Label htmlFor="date" className="text-sm font-medium text-foreground">
                  Preferred Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  className="mt-2 border-border/50 bg-muted"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, date: e.target.value }))
                  }
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-foreground">
                  Preferred Time
                </Label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, time: slot }))
                      }
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all ${formData.time === slot
                        ? "border-primary/50 bg-primary text-background"
                        : "border-border/50 text-foreground hover:border-border"
                        }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Address */}
        {currentStep === 2 && (
          <div>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Your Details
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Provide your contact information and service address.
            </p>
            <div className="mt-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-foreground">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    className="mt-2 border-border/50 bg-muted"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-foreground">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    className="mt-2 border-border/50 bg-muted"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm font-medium text-foreground">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  className="mt-2 border-border/50 bg-muted"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="address" className="text-sm font-medium text-foreground">
                  Street Address
                </Label>
                <Input
                  id="address"
                  placeholder="123 Main Street, Apt 4B"
                  className="mt-2 border-border/50 bg-muted"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="city" className="text-sm font-medium text-foreground">
                  City
                </Label>
                <Input
                  id="city"
                  placeholder="New York"
                  className="mt-2 border-border/50 bg-muted"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, city: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="notes" className="text-sm font-medium text-foreground">
                  Additional Notes (Optional)
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific requirements or instructions..."
                  className="mt-2 border-border/50 bg-muted"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {currentStep === 3 && selectedService && (
          <div>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Review & Confirm
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Please review your booking details before confirming.
            </p>
            <div className="mt-6 flex flex-col gap-4 rounded-xl bg-muted p-5">
              {[
                { label: "Service", value: selectedService.name },
                { label: "Date", value: formData.date },
                { label: "Time", value: formData.time },
                { label: "Name", value: formData.name },
                { label: "Address", value: `${formData.address}, ${formData.city}` },
              ].map((row, i) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{row.label}</span>
                    <span className="text-right text-sm font-medium text-foreground">
                      {row.value}
                    </span>
                  </div>
                  {i < 4 && <div className="mt-4 h-px bg-border/50" />}
                </div>
              ))}
              <div className="h-px bg-border/50" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Estimated Cost
                </span>
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-sm font-bold text-transparent">
                  {selectedService.priceRange}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="outline"
            className="border-border/50 bg-transparent text-foreground hover:bg-muted hover:text-foreground"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button
              className="bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90"
              onClick={handleNext}
              disabled={!canProceed()}
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              className="bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90 glow-sm"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {submitting ? "Booking..." : "Confirm Booking"}
            </Button>
          )}
        </div>
        {submitError && (
          <p className="mt-3 text-center text-sm text-red-400">{submitError}</p>
        )}
      </div>
    </div>
  );
}
