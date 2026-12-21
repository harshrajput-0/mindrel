"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useContactForm, type ContactFormValues } from "@/hooks/useContactForm";
import { contactErrorMessage, contactSuccessMessage } from "@/lib/data";

interface ContactFormProps {
  /** Called with the validated values on successful submit — wire up your API call here. */
  onSubmit?: (values: ContactFormValues) => void;
}

export function ContactForm({ onSubmit }: ContactFormProps) {
  const { values, showError, submitted, updateField, handleSubmit } = useContactForm(onSubmit);

  if (submitted) {
    return (
      <Alert className="border-border bg-card rounded-3xl p-8">
        <AlertDescription>{contactSuccessMessage}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-border bg-card flex flex-col gap-5 rounded-3xl border p-8 shadow-sm lg:p-10"
      noValidate
    >
      <div>
        <Label htmlFor="name" className="text-muted-foreground mb-1.5 block text-[12.5px]">
          Name
        </Label>
        <Input
          id="name"
          placeholder="Your name"
          value={values.name}
          onChange={updateField("name")}
        />
      </div>

      <div>
        <Label htmlFor="email" className="text-muted-foreground mb-1.5 block text-[12.5px]">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={updateField("email")}
        />
      </div>

      <div>
        <Label htmlFor="message" className="text-muted-foreground mb-1.5 block text-[12.5px]">
          Message
        </Label>
        <Textarea
          id="message"
          placeholder="How can we help?"
          rows={5}
          value={values.message}
          onChange={updateField("message")}
        />
      </div>

      {showError && <p className="text-destructive text-sm">{contactErrorMessage}</p>}

      <Button type="submit" size="lg" className="h-12 rounded-xl text-[15px]">
        Send message
      </Button>
    </form>
  );
}
