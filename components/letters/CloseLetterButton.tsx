import { X } from "lucide-react";
import type { Ref } from "react";

export default function CloseLetterButton({ onClose, buttonRef }: {
  onClose: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <button type="button" ref={buttonRef} aria-label="Close letter" onClick={onClose}
      className="absolute right-3 top-2 z-20 grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-[#a74b70] hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500">
      <X aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}
