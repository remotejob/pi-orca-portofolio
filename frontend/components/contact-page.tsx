"use client";

import { ArrowLeft, Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";

const PUBLIC_EMAIL = "bazyk932@gmail.com";

const COPY = {
  ru: {
    back: "На главную",
    title: "Связаться со мной",
    subtitle: "Напишите через форму или напрямую на почту.",
    emailLabel: "Почта",
    nameLabel: "Имя",
    namePlaceholder: "Ваше имя",
    replyLabel: "Email для ответа",
    replyPlaceholder: "name@example.com",
    messageLabel: "Сообщение",
    messagePlaceholder: "Расскажите о задаче, вакансии или проекте...",
    send: "Отправить",
    sending: "Отправка...",
    success: "Сообщение отправлено. Спасибо! Я отвечу в ближайшее время.",
    errorGeneric: "Не удалось отправить сообщение. Попробуйте позже или напишите на почту напрямую.",
    otherLangLabel: "EN",
    otherLangHref: "/en/contact",
  },
  en: {
    back: "Back to home",
    title: "Get in touch",
    subtitle: "Send a message using the form or email directly.",
    emailLabel: "Email",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    replyLabel: "Your email",
    replyPlaceholder: "name@example.com",
    messageLabel: "Message",
    messagePlaceholder: "Tell me about the role, project, or question...",
    send: "Send message",
    sending: "Sending...",
    success: "Message sent. Thanks! I will reply soon.",
    errorGeneric: "Could not send message. Please try again later or email directly.",
    otherLangLabel: "RU",
    otherLangHref: "/contact",
  },
} as const;

export function ContactPage({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const homeHref = locale === "ru" ? "/" : "/en/";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrorText("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus("error");
        setErrorText(data?.error || t.errorGeneric);
        return;
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setStatus("error");
      setErrorText(t.errorGeneric);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-deep text-white">
        <header className="track flex items-center justify-between pt-5 pb-4 text-base sm:text-lg">
          <a href={homeHref} className="inline-flex items-center gap-2 py-2 hover:underline">
            <ArrowLeft className="size-4" aria-hidden />
            {t.back}
          </a>
          <a
            href={t.otherLangHref}
            className="py-2 font-medium hover:underline"
          >
            {t.otherLangLabel}
          </a>
        </header>
        <div className="track pt-8 pb-12 sm:pt-12 sm:pb-16">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{t.title}</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-panel-muted">{t.subtitle}</p>
          <p className="mt-5 inline-flex items-center gap-2 text-lg font-medium">
            <Mail className="size-5 text-accent" aria-hidden />
            <span className="text-panel-muted">{t.emailLabel}:</span>
            <a href={`mailto:${PUBLIC_EMAIL}`} className="text-white underline decoration-accent underline-offset-4 hover:opacity-90">
              {PUBLIC_EMAIL}
            </a>
          </p>
        </div>
      </div>

      <main className="track py-12 sm:py-16">
        <form onSubmit={onSubmit} className="max-w-xl space-y-6">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="contact-name" className="block text-sm font-semibold">
              {t.nameLabel}
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              maxLength={120}
              placeholder={t.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-border bg-card px-3.5 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="contact-email" className="block text-sm font-semibold">
              {t.replyLabel}
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              maxLength={200}
              placeholder={t.replyPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-border bg-card px-3.5 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="contact-message" className="block text-sm font-semibold">
              {t.messageLabel}
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              minLength={10}
              maxLength={4000}
              rows={6}
              placeholder={t.messagePlaceholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-y rounded-md border border-border bg-card px-3.5 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={status === "sending"}>
              <Send aria-hidden />
              {status === "sending" ? t.sending : t.send}
            </Button>
          </div>

          {status === "sent" && (
            <p role="status" className="rounded-md border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              {t.success}
            </p>
          )}
          {status === "error" && (
            <p role="alert" className="rounded-md border border-red-600/30 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
              {errorText}
            </p>
          )}
        </form>
      </main>
    </div>
  );
}
