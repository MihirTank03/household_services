"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [topic, setTopic] = useState("");

  if (submitted) {
    return (
      <div className="rounded-xl border border-border/50 bg-card p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/10">
          <CheckCircle2 className="h-7 w-7 text-amber-400" />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
          Message Sent!
        </h3>
        <p className="mt-2 text-muted-foreground">
          Thank you for reaching out. Our support team will get back to you
          within 2 business hours.
        </p>
        <Button
          variant="outline"
          className="mt-4 border-border/50 bg-transparent text-foreground hover:bg-muted hover:text-foreground"
          onClick={() => setSubmitted(false)}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="flex flex-col gap-5 rounded-xl border border-border/50 bg-card p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name" className="text-sm font-medium text-foreground">
            Full Name
          </Label>
          <Input
            id="contact-name"
            placeholder="John Doe"
            required
            className="mt-2 border-border/50 bg-muted"
          />
        </div>
        <div>
          <Label htmlFor="contact-email" className="text-sm font-medium text-foreground">
            Email Address
          </Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="john@example.com"
            required
            className="mt-2 border-border/50 bg-muted"
          />
        </div>
      </div>
      <div>
        <Label htmlFor="contact-topic" className="text-sm font-medium text-foreground">
          Topic
        </Label>
        <Select value={topic} onValueChange={setTopic}>
          <SelectTrigger className="mt-2 border-border/50 bg-muted">
            <SelectValue placeholder="Select a topic" />
          </SelectTrigger>
          <SelectContent className="border-border/50 bg-card">
            <SelectItem value="general">General Inquiry</SelectItem>
            <SelectItem value="booking">Booking Help</SelectItem>
            <SelectItem value="feedback">Feedback</SelectItem>
            <SelectItem value="complaint">Complaint</SelectItem>
            <SelectItem value="safety">Safety Concern</SelectItem>
            <SelectItem value="partnership">Partnership</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="contact-subject" className="text-sm font-medium text-foreground">
          Subject
        </Label>
        <Input
          id="contact-subject"
          placeholder="Brief description of your issue"
          required
          className="mt-2 border-border/50 bg-muted"
        />
      </div>
      <div>
        <Label htmlFor="contact-message" className="text-sm font-medium text-foreground">
          Message
        </Label>
        <Textarea
          id="contact-message"
          placeholder="Tell us more about how we can help..."
          required
          rows={5}
          className="mt-2 border-border/50 bg-muted"
        />
      </div>
      <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90 glow-sm sm:w-auto">
        <Send className="mr-2 h-4 w-4" />
        Send Message
      </Button>
    </form>
  );
}
