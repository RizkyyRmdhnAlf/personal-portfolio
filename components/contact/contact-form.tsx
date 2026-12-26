"use client";

import { Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useText } from "@/components/providers/language-provider";

const fields = [
  { name: "name", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "message" },
] as const;

type Errors = Partial<Record<(typeof fields)[number]["name"], boolean>>;

const inputStyle = "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 aria-invalid:border-(--danger)";

// Opens the visitor's own email app with the message filled in. Nothing is sent from this site.
export function ContactForm({ email }: { email: string }) {
  const { contact: text } = useText();
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement).value.trim();
    const invalid = fields.filter(({ name }) =>
      name === "email" ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value(name)) : !value(name));

    setErrors(Object.fromEntries(invalid.map(({ name }) => [name, true])));
    setOpened(!invalid.length);
    if (invalid.length) {
      (form.elements.namedItem(invalid[0].name) as HTMLElement).focus();
      return;
    }
    const subject = encodeURIComponent(text.subject(value("name")));
    const body = encodeURIComponent(`${value("message")}\n\n${value("name")}\n${value("email")}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {fields.map((field) => {
        const { name } = field;
        const error = errors[name];
        const shared = {
          id: `${id}-${name}`,
          name,
          required: true,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-${name}-error` : undefined,
          onChange: () => error && setErrors({ ...errors, [name]: undefined }),
        };
        return (
          <div key={name}>
            <label htmlFor={shared.id} className="text-sm font-medium">{text[name]}</label>
            {name === "message"
              ? <textarea {...shared} rows={5} className={inputStyle} />
              : <input {...shared} type={"type" in field ? field.type : "text"} autoComplete={"autoComplete" in field ? field.autoComplete : undefined} className={inputStyle} />}
            {error && <p id={`${id}-${name}-error`} className="mt-1 text-sm text-(--danger)">{text[`${name}Error`]}</p>}
          </div>
        );
      })}
      <div className="space-y-2">
        <button type="submit" aria-describedby={`${id}-hint`} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors">
          {text.write} <Send size={15} aria-hidden="true" />
        </button>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">{text.hint}</p>
        <p role="status" className="text-sm font-medium text-accent">
          {opened && text.opened}
        </p>
      </div>
    </form>
  );
}
