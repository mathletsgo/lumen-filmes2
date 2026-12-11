import { useCanGoBack, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  className?: string;
  label?: string;
}

export function BackButton({
  className = "inline-flex items-center gap-2 px-4 py-2 rounded-full glass hover:bg-foreground/10 transition-colors text-sm cursor-pointer",
  label = "Voltar",
}: BackButtonProps) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const handleBack = () => {
    if (canGoBack) {
      router.history.back();
    } else {
      router.navigate({ to: "/" });
    }
  };

  return (
    <button type="button" onClick={handleBack} className={className}>
      <ArrowLeft className="w-4 h-4" /> {label}
    </button>
  );
}
