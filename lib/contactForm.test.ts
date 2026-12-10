import { describe, it, expect } from "vitest";
import { validateContactForm, hasErrors } from "./contactForm";

const valid = { name: "Dana", email: "dana@example.com", message: "Table for two?" };

describe("validateContactForm", () => {
  it("accepts a filled-in form", () => {
    const errors = validateContactForm(valid);
    expect(errors).toEqual({ name: "", email: "", message: "" });
    expect(hasErrors(errors)).toBe(false);
  });

  it("asks for every empty field", () => {
    const errors = validateContactForm({ name: "", email: "", message: "" });
    expect(errors).toEqual({
      name: "Please enter your name",
      email: "Please enter your email",
      message: "Please enter a message",
    });
    expect(hasErrors(errors)).toBe(true);
  });

  it("treats fields with only spaces as empty", () => {
    const errors = validateContactForm({ name: "  ", email: " ", message: "\n " });
    expect(errors.name).not.toBe("");
    expect(errors.email).toBe("Please enter your email");
    expect(errors.message).not.toBe("");
  });

  it.each(["dana", "dana@", "dana@example", "@example.com", "da na@example.com", "dana@exa mple.com"])(
    "rejects the badly formed email %j",
    (email) => {
      expect(validateContactForm({ ...valid, email }).email).toBe(
        "Please enter a valid email, like name@example.com",
      );
    },
  );

  it.each(["a@b.co", "first.last+tag@sub.example.org", "  dana@example.com  "])(
    "accepts the email %j",
    (email) => {
      expect(validateContactForm({ ...valid, email }).email).toBe("");
    },
  );
});
