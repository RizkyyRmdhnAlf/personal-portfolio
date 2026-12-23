"use client";

import { Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

const fields = [
  { name: "name", label: "Your name", autoComplete: "name", error: "Please enter your name." },
  { name: "email", label: "Your email", type: "email", autoComplete: "email", error: "Please enter a valid email address." },
  { name: "message", label: "Message", error: "Please write a message." },
] as const;

type Errors = Partial<Record<(typeof fields)[number]["name"], string>>;

const inputStyle = "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 aria-invalid:border-(--danger)";

// Opens the visitor's own email app with the message filled in. Nothing is sent from this site.
export function ContactForm({ email }: { email: string }) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement).value.trim();
    const invalid = fields.filter(({ name }) =>
      name === "email" ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value(name)) : !value(name));

    setErrors(Object.fromEntries(invalid.map(({ name, error }) => [name, error])));
    setOpened(!invalid.length);
    if (invalid.length) {
      (form.elements.namedItem(invalid[0].name) as HTMLElement).focus();
      return;
    }
    const subject = encodeURIComponent(`Message from ${value("name")}`);
    const body = encodeURIComponent(`${value("message")}\n\n${value("name")}\n${value("email")}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {fields.map((field) => {
        const { name, label } = field;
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
            <label htmlFor={shared.id} className="text-sm font-medium">{label}</label>
            {name === "message"
              ? <textarea {...shared} rows={5} className={inputStyle} />
              : <input {...shared} type={"type" in field ? field.type : "text"} autoComplete={field.autoComplete} className={inputStyle} />}
            {error && <p id={`${id}-${name}-error`} className="mt-1 text-sm text-(--danger)">{error}</p>}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors">
          Write the email <Send size={15} aria-hidden="true" />
        </button>
        <p role="status" className="text-sm text-muted-foreground">
          {opened && "Your email app should open with this message. Send it from there."}
        </p>
      </div>
    </form>
  );
}
