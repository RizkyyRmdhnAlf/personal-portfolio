import { profile } from "@/data/profile";
import { CopyEmail } from "./copy-email";

// The address in full, so it can be used without an email app. Nothing until it is set.
export function EmailAddress() {
  const { email } = profile;
  if (!email) return null;

  return (
    <div>
      <p className="text-meta text-muted-foreground">Email</p>
      <p className="mt-0.5 text-body-lg">{email}</p>
      <CopyEmail email={email} />
    </div>
  );
}
