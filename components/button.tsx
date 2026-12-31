import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "inverse" | "champagne" | "secondary" | "text";

interface VariantProps {
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

const baseControl =
  "inline-flex items-center justify-center gap-3 rounded-[4px] text-[15px] font-medium leading-6 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45";

const variants: Record<ButtonVariant, string> = {
  primary: "min-h-[52px] md:min-h-[48px] bg-charcoal text-ivory px-7 hover:bg-midnight active:bg-deep-teal focus-visible:outline-gold-text",
  inverse: "min-h-[52px] md:min-h-[48px] bg-ivory text-charcoal px-7 hover:bg-champagne active:bg-sand focus-visible:outline-ivory",
  champagne:
    "min-h-[52px] md:min-h-[48px] bg-champagne text-charcoal px-7 hover:bg-ivory active:bg-sand focus-visible:outline-gold-text",
  secondary:
    "min-h-[52px] md:min-h-[48px] border border-current bg-transparent px-7 hover:bg-current/10 active:bg-current/15 focus-visible:outline-current",
  text: "group inline-flex items-center gap-2 py-2 text-[15px] font-normal underline decoration-champagne decoration-1 underline-offset-[6px] transition-[text-decoration-thickness] hover:decoration-2 focus-visible:outline-current",
};

function classes({
  variant = "primary",
  className = "",
}: Pick<VariantProps, "variant" | "className">): string {
  return `${baseControl} ${variants[variant]} ${className}`.trim();
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      aria-hidden="true"
    >
      <path d="M2.5 10 H17" />
      <path d="M11.5 4.5 L17 10 L11.5 15.5" />
    </svg>
  );
}

type ButtonLinkProps = VariantProps & AnchorHTMLAttributes<HTMLAnchorElement>;

export function ButtonLink({
  variant = "primary",
  arrow = false,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a className={`group ${classes({ variant, className })}`} {...props}>
      <span>{children}</span>
      {arrow ? <ArrowIcon /> : null}
    </a>
  );
}

type ButtonProps = VariantProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = "primary",
  arrow = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={`group ${classes({ variant, className })}`} {...props}>
      <span>{children}</span>
      {arrow ? <ArrowIcon /> : null}
    </button>
  );
}
