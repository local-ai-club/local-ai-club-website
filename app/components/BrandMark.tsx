import Image from "next/image";

export function BrandMark({ className = "brand-mark", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      className={className}
      src="/logo.png"
      alt="Local AI Club logo"
      width={256}
      height={256}
      priority={priority}
      unoptimized
    />
  );
}
