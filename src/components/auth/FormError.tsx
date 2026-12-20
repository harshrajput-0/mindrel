// A red box for form errors. Renders nothing when there is no message.
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="bg-destructive/10 text-destructive rounded-[10px] px-3 py-2.5 text-[13.5px]"
    >
      {message}
    </p>
  );
}
