import { useState, type FormEvent } from "react";
import { Mail, Phone, MapPin, Github, Linkedin, Send } from "lucide-react";
import { contact } from "@/content/contact";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ButtonGlow } from "@/components/ButtonGlow";

export const Contact = () => {
  const [emailDraftOpened, setEmailDraftOpened] = useState(false);

  const openEmailDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const senderEmail = String(formData.get("senderEmail") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const subject = `Portfolio message from ${name}`;
    const body = `Hi Mrinel,\n\n${message}\n\nFrom: ${name}\nReply to: ${senderEmail}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setEmailDraftOpened(true);
  };

  return (
    <section id="contact" className="py-24 px-6 sm:px-8 lg:px-12">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-5xl sm:text-6xl md:text-7xl font-serif font-light mb-12">
          Contact
        </h2>

        <div className="space-y-6 max-w-2xl">
          <div className="flex items-center gap-4">
            <Mail className="h-5 w-5 text-muted-foreground" />
            <a href={`mailto:${contact.email}`} className="text-base hover:text-primary transition-colors font-light">
              {contact.email}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Phone className="h-5 w-5 text-muted-foreground" />
            <span className="text-base font-light">{contact.phone}</span>
          </div>
          <div className="flex items-center gap-4">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <span className="text-base font-light">{contact.location}</span>
          </div>
          <div className="flex gap-4 pt-4">
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tilt-btn"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-tilt-btn"
            >
              <Linkedin className="h-5 w-5" />
            </a>
          </div>
          <Dialog onOpenChange={(open) => !open && setEmailDraftOpened(false)}>
            <DialogTrigger asChild>
              <button className="uiverse-button mt-3" type="button"><ButtonGlow><span className="inline-flex items-center gap-2"><Mail className="h-4 w-4" /> Email me</span></ButtonGlow></button>
            </DialogTrigger>
            <DialogContent className="max-w-xl border-violet-300/25 bg-background/90 p-6 backdrop-blur-xl sm:p-8">
              <DialogHeader>
                <p className="text-xs uppercase tracking-[0.22em] text-violet-400">Direct email</p>
                <DialogTitle className="pt-2 font-serif text-3xl font-light">Send me a message</DialogTitle>
                <DialogDescription className="leading-relaxed">Fill this in to open a ready-to-send draft in your email app.</DialogDescription>
              </DialogHeader>
              <form onSubmit={openEmailDraft} className="mt-3 grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm text-foreground/70">Your name<input name="name" required maxLength={100} autoComplete="name" className="min-h-11 rounded-lg border border-border/80 bg-background/40 px-3 text-foreground outline-none transition placeholder:text-foreground/30 focus:border-violet-300/60 focus:ring-2 focus:ring-violet-300/15" placeholder="Name" /></label>
                <label className="grid gap-1.5 text-sm text-foreground/70">Your email<input name="senderEmail" type="email" required maxLength={254} autoComplete="email" className="min-h-11 rounded-lg border border-border/80 bg-background/40 px-3 text-foreground outline-none transition placeholder:text-foreground/30 focus:border-violet-300/60 focus:ring-2 focus:ring-violet-300/15" placeholder="you@example.com" /></label>
                <label className="grid gap-1.5 text-sm text-foreground/70 sm:col-span-2">Message<textarea name="message" required minLength={5} maxLength={5000} rows={5} className="resize-y rounded-lg border border-border/80 bg-background/40 px-3 py-2.5 text-foreground outline-none transition placeholder:text-foreground/30 focus:border-violet-300/60 focus:ring-2 focus:ring-violet-300/15" placeholder="Write your message..." /></label>
                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <button type="submit" className="uiverse-button w-fit"><ButtonGlow><span className="inline-flex items-center gap-2"><Send className="h-4 w-4" /> Open email draft</span></ButtonGlow></button>
                  {emailDraftOpened && <p role="status" className="text-sm text-emerald-300">Your email app should open with the message ready to send.</p>}
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </section>
  );
};
