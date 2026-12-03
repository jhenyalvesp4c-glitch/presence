/* Botão da biblioteca. Origem: components/ui/button.tsx do Premium UI Lab (variantes neon, glass e violet + as básicas).
 * Os estilos de neon/glass/violet vêm de styles/buttons.css (.ds-button-neon etc.); o resto usa os tokens --ds-*. */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const dsButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-[var(--ds-primary)] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[var(--ds-primary)] text-[var(--ds-primary-foreground)] shadow hover:opacity-90",
        ghost: "hover:bg-[var(--ds-accent)] hover:text-[var(--ds-foreground)]",
        link: "text-[var(--ds-primary)] underline-offset-4 hover:underline",
        neon: "ds-button-neon",
        glass: "ds-button-glass",
        violet: "ds-button-violet",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface DsButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof dsButtonVariants> {
  asChild?: boolean;
}

export const DsButton = React.forwardRef<HTMLButtonElement, DsButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(dsButtonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
DsButton.displayName = "DsButton";
