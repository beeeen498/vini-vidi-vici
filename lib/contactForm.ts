// Checks for the contact form. Each field maps to an error message, or ""
// when the field is fine.

export type ContactFields = { name: string; email: string; message: string };
// one message per field; "" means the field is fine
export type ContactErrors = Record<keyof ContactFields, string>;

// something@something.something, without spaces: catches typos without
// rejecting real addresses (a full check would need sending an email)
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm({ name, email, message }: ContactFields): ContactErrors {
  const trimmedEmail = email.trim();
  return {
    name: name.trim() ? "" : "Please enter your name",
    email: !trimmedEmail
      ? "Please enter your email"
      : EMAIL_FORMAT.test(trimmedEmail)
        ? ""
        : "Please enter a valid email, like name@example.com",
    message: message.trim() ? "" : "Please enter a message",
  };
}

export function hasErrors(errors: ContactErrors): boolean {
  return Object.values(errors).some(Boolean);
}
