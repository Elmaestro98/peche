import * as React from "react";

export interface ToastProps {
  id?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  variant?: "default" | "destructive";
}

export interface ToastActionElement {
  altText?: string;
  action?: React.ReactNode;
}

export const Toast: React.FC<ToastProps> = ({
  title,
  description,
  action,
  variant = "default",
  ...props
}) => {
  return (
    <div
      className={`toast ${variant === "destructive" ? "destructive" : ""}`}
      {...props}
    >
      {title && <div className="toast-title">{title}</div>}
      {description && <div className="toast-description">{description}</div>}
      {action && <div className="toast-action">{action}</div>}
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <>{children}</>;
};

export const ToastViewport: React.FC = () => {
  return <div className="toast-viewport" />;
};
