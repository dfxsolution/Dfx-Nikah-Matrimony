import * as React from "react"
export function useToast() {
  return {
    toast: (props: unknown) => console.log("Toast", props),
    dismiss: () => {},
    toasts: []
  }
}
export function ToastProvider({ children }: { children: React.ReactNode }) { return React.createElement(React.Fragment, null, children); }
export function ToastViewport() { return null; }
