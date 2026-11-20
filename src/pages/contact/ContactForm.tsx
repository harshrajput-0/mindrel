"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useContactForm, type ContactFormValues } from "@/hooks/useContactForm";
import { contactErrorMessage, contactSuccessMessage } from "@/lib/data/contact";

interface ContactFormProps {
  /** Called with the validated values on successful submit — wire up your API call here. */
  onSubmit?: (values: ContactFormValues) => void;
}


export function ContactForm({ onSubmit }: ContactFormProps) {
  const { values, showError, submitted, updateField, handleSubmit } = useContactForm(onSubmit);

  if (submitted) {
    return (
      <Alert className="basis-90">
        <AlertDescription>{contactSuccessMessage}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 basis-90 flex-col gap-3.5" noValidate>
      <div>
        <Label htmlFor="name" className="mb-1.5 block text-[12.5px] text-muted-foreground">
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
        <Label htmlFor="email" className="mb-1.5 block text-[12.5px] text-muted-foreground">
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
        <Label htmlFor="message" className="mb-1.5 block text-[12.5px] text-muted-foreground">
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

      {showError && <p className="text-sm text-destructive">{contactErrorMessage}</p>}

      <Button type="submit" >Send message</Button>
    </form>
  );
}
