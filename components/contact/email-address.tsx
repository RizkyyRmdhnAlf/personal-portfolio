import { profile } from "@/data/profile";
import { EmailActions } from "./email-actions";

// The address in full, so it can be used without an email app. Nothing until it is set. Its size
// follows its own width; in a very narrow place it breaks after the @ and is never cut off.
export function EmailAddress() {
  const { email } = profile;
  if (!email) return null;
  const [user, domain] = email.split("@");

  return (
    <div className="@container">
      <p className="text-meta text-muted-foreground">Email</p>
      <p data-email className="mt-1 font-display text-[clamp(1rem,5.2cqi,1.75rem)] leading-tight font-bold tracking-[-0.03em] wrap-anywhere">
        {user}@<wbr />{domain}
      </p>
      <EmailActions email={email} />
    </div>
  );
}
