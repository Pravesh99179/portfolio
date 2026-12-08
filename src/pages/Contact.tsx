import { useState, type FormEvent } from "react";
import PageIntro from "../components/PageIntro";
import { profile } from "../content/site";
import { ArrowLink, Button, CopyButton, Input, Reveal, Textarea } from "../design-system";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  // There is no backend: the form composes an email in the visitor's own mail app.
  const send = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(name ? `Hello from ${name}` : "Hello from your portfolio");
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <PageIntro
        docTitle="Contact"
        title="Let's talk"
        lede="I'm interested in senior product designer and mid-level product manager roles, especially on workflow-heavy B2B and 0→1 products."
      />

      <section className="block" aria-label="Contact details">
        <dl className="contact-list">
          <Reveal index={0}>
            <dt>Email</dt>
            <dd className="contact-email">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyButton value={profile.email} label="Copy email" />
            </dd>
          </Reveal>
          {profile.links.map((l, i) => (
            <Reveal key={l.href} index={i + 1}>
              <dt>{l.label}</dt>
              <dd><ArrowLink href={l.href}>{l.href.replace("https://www.", "")}</ArrowLink></dd>
            </Reveal>
          ))}
          <Reveal index={profile.links.length + 1}>
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </Reveal>
        </dl>
      </section>

      <Reveal as="section" className="block" aria-labelledby="write-title">
        <h2 id="write-title">Or write a note</h2>
        <form className="contact-form" onSubmit={send}>
          <Input label="Your name" name="name" autoComplete="name" placeholder="Alex from Acme" value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea
            label="Message"
            name="message"
            required
            placeholder="We're hiring a senior product designer for…"
            hint="Sending opens your email app with this message filled in."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div>
            <Button type="submit" size="lg" iconEnd="→">Send message</Button>
          </div>
        </form>
      </Reveal>
    </>
  );
}
