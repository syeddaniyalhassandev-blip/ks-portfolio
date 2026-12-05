"use client";

import Section from "./Section";
import RichText from "./RichText";
import { textStyleCss } from "@/lib/textFormat";
import { Linkedin, Mail } from "lucide-react";
import { useState } from "react";

export default function Contact({ data, id }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null); // null | "sending" | "sent" | "error"

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${data?.email || "Khubaibsalman2004@gmail.com"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            message: form.message,
            _subject: `Portfolio Message from ${form.name}`,
            _captcha: "false",
          }),
        }
      );
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <Section id={id || "contact"} title="Get in Touch">
      <div className="text-center max-w-3xl mx-auto">
        <h3 className="text-base sm:text-lg font-medium tracking-tight mb-6">Contact Me</h3>
        <RichText
          value={
            data?.introText ||
            "I am always looking for interesting projects and collaborations in robotics and automation."
          }
          style={textStyleCss(data?.introStyle)}
          className="text-sm text-foreground/65 font-medium mb-10 leading-relaxed"
        />

        <div className="flex justify-center gap-6 md:gap-10 mb-16">
          <a
            href={data?.linkedIn || "https://www.linkedin.com/in/khubaib-salman-3a09ab251/"}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-black/5 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors duration-150 shadow-black/5">
              <Linkedin className="w-6 h-6 text-foreground/65 group-hover:text-primary transition-colors" />
            </div>
            <span className="font-medium text-xs text-foreground/65 group-hover:text-primary transition-colors">
              LinkedIn
            </span>
          </a>

          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${data?.email || "Khubaibsalman2004@gmail.com"}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-black/5 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors duration-150 shadow-black/5">
              <Mail className="w-6 h-6 text-foreground/65 group-hover:text-primary transition-colors" />
            </div>
            <span className="font-medium text-xs text-foreground/65 group-hover:text-primary transition-colors">
              Email
            </span>
          </a>
        </div>

        <div className="glass-card p-5 sm:p-8 md:p-10 rounded-2xl max-w-2xl mx-auto text-left">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-semibold text-foreground/80 mb-2"
              >
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Your name"
                className="w-full bg-white border border-black/15 rounded-lg px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 ring-primary/20 transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-semibold text-foreground/80 mb-2"
              >
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="w-full bg-white border border-black/15 rounded-lg px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 ring-primary/20 transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="contact-message"
                className="block text-sm font-semibold text-foreground/80 mb-2"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows="4"
                value={form.message}
                onChange={handleChange}
                required
                placeholder="How can I help?"
                className="w-full bg-white border border-black/15 rounded-lg px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 ring-primary/20 transition-colors resize-none"
              ></textarea>
            </div>

            {status === "sent" && (
              <p role="status" className="text-green-700 font-semibold text-sm text-center">
                ✓ Message sent! I will get back to you soon.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="text-red-700 font-semibold text-sm text-center">
                ✗ Something went wrong. Please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="btn-primary w-full py-5 rounded-2xl font-medium disabled:opacity-50"
            >
              {status === "sending" ? "Sending..." : "Send message"}
            </button>
          </form>
        </div>
      </div>
    </Section>
  );
}
