"use client";

import { Button } from "@/components/ui/button";
import { Paperclip } from "lucide-react";
import { useRef } from "react";

export function FileUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.docx,.txt"
        multiple
        hidden
        onChange={(e) => {
          console.log(Array.from(e.target.files ?? []));
        }}
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="rounded-full"
        onClick={() => fileInputRef.current?.click()}
      >
        <Paperclip className="size-4" />
      </Button>
    </>
  );
}
