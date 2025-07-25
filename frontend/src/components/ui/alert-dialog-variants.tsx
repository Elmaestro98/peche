import { cva } from "class-variance-authority";

export const alertDialogVariants = cva(
  "fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg",
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-xl",
        xl: "max-w-2xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);
