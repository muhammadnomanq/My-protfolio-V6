'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeader from '@/components/ui/SectionHeader';
import { Send, CheckCircle2, AlertTriangle } from 'lucide-react';

type State = 'idle' | 'sending' | 'ok' | 'err';

export default function Contact() {
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState<string>('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    setErr('');
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem('name') as HTMLInputElement).value,
      email: (form.elements.namedItem('email') as HTMLInputElement).value,
      phone: (form.elements.namedItem('phone') as HTMLInputElement).value,
      message: (form.elements.namedItem('message') as HTMLTextAreaElement).value,
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.text()) || 'Request failed');
      setState('ok');
      form.reset();
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong');
      setState('err');
    }
  }

  return (
    <section id="contact" className="section">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <SectionHeader
            eyebrow="Contact"
            title={
              <>
                Have a workflow that should{' '}
                <span className="italic gradient-text">automate itself?</span>
              </>
            }
            subtitle={`Tell me about the process, the bottleneck, and what "done" looks like. I'll reply within two business days with a plan or a polite no.`}
          />
          <div className="mt-10 space-y-3 text-sm text-ink-muted">
            <div>
              <div className="text-xs uppercase tracking-widest text-ink-dim mb-1">
                Availability
              </div>
              Accepting 1–2 engagements per quarter.
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-ink-dim mb-1">
                Typical engagement
              </div>
              2–8 weeks, fixed scope, milestone-billed.
            </div>
          </div>
        </div>

        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="card p-7 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Your name" name="name" required />
            <Field label="Email" name="email" type="email" required />
          </div>
          <Field label="Phone number" name="phone" type="tel" />
          <Field label="What are you trying to automate?" name="message" textarea />

          <div className="flex items-center justify-between gap-3 pt-2">
            <p className="text-xs text-ink-dim max-w-[60%]">
              Your data is sent directly to a private spreadsheet via Google Apps
              Script. Nothing is stored on this site.
            </p>
            <button
              type="submit"
              disabled={state === 'sending'}
              className="btn-primary"
            >
              {state === 'sending' ? 'Sending…' : 'Send'}
              <Send size={14} />
            </button>
          </div>

          {state === 'ok' ? (
            <div className="flex items-center gap-2 text-emerald-400 text-sm pt-2">
              <CheckCircle2 size={16} />
              Got it — I'll reply within two business days.
            </div>
          ) : null}
          {state === 'err' ? (
            <div className="flex items-center gap-2 text-accent text-sm pt-2">
              <AlertTriangle size={16} />
              {err}
            </div>
          ) : null}
        </motion.form>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type = 'text',
  required,
  textarea,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-ink-dim">
        {label}
        {required ? ' *' : ''}
      </span>
      {textarea ? (
        <textarea
          name={name}
          required={required}
          rows={4}
          className="mt-2 w-full rounded-xl bg-bg-soft border border-ink-line px-4 py-3 text-sm text-ink placeholder:text-ink-dim focus:border-accent focus:outline-none transition"
          placeholder="Describe the process, tools involved, volume, etc."
        />
      ) : (
        <input
          type={type}
          name={name}
          required={required}
          className="mt-2 w-full rounded-xl bg-bg-soft border border-ink-line px-4 py-3 text-sm text-ink placeholder:text-ink-dim focus:border-accent focus:outline-none transition"
          placeholder={label}
        />
      )}
    </label>
  );
}
