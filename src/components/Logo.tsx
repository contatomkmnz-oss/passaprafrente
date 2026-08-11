import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { APP_NAME } from "@/config/constants";

type LogoProps = {
  href?: string;
  className?: string;
  /** full = wordmark image, mark = P icon only, brand = P icon + clean text */
  variant?: "full" | "mark" | "brand";
  priority?: boolean;
};

export function Logo({
  href = "/",
  className,
  variant = "brand",
  priority = false,
}: LogoProps) {
  if (variant === "brand") {
    const content = (
      <span className={cn("inline-flex items-center gap-2.5", className)}>
        <Image
          src="/icon.png"
          alt=""
          width={36}
          height={36}
          priority={priority}
          className="h-8 w-8 rounded-lg object-cover sm:h-9 sm:w-9"
        />
        <span className="text-base font-semibold tracking-tight text-white sm:text-lg">
          PassaPraFrente
        </span>
      </span>
    );
    if (!href) return content;
    return (
      <Link href={href} className="inline-flex shrink-0 items-center" aria-label={APP_NAME}>
        {content}
      </Link>
    );
  }

  const image = (
    <Image
      src={variant === "mark" ? "/icon.png" : "/logo.png"}
      alt={APP_NAME}
      width={variant === "mark" ? 64 : 320}
      height={variant === "mark" ? 64 : 96}
      priority={priority}
      className={cn(
        variant === "mark"
          ? "h-8 w-8 rounded-lg object-cover sm:h-9 sm:w-9"
          : "h-9 w-auto object-contain object-left sm:h-10",
        className,
      )}
    />
  );

  if (!href) return image;

  return (
    <Link href={href} className="inline-flex shrink-0 items-center" aria-label={APP_NAME}>
      {image}
    </Link>
  );
}
