import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, required, error, children, className }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export const inputCls = "w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:focus:border-orange-500";

export const selectCls = inputCls + " appearance-none";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
  wrapperClass?: string;
}

export function Input({ label, required, error, wrapperClass, className, ...props }: InputProps) {
  return (
    <Field label={label} required={required} error={error} className={wrapperClass}>
      <input className={cn(inputCls, className)} {...props} />
    </Field>
  );
}

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  required?: boolean;
  error?: string;
  wrapperClass?: string;
  options: { value: string; label: string }[];
}

export function SelectField({ label, required, error, wrapperClass, options, className, ...props }: SelectFieldProps) {
  return (
    <Field label={label} required={required} error={error} className={wrapperClass}>
      <select className={cn(selectCls, className)} {...props}>
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
  error?: string;
  wrapperClass?: string;
}

export function TextareaField({ label, required, error, wrapperClass, className, ...props }: TextareaFieldProps) {
  return (
    <Field label={label} required={required} error={error} className={wrapperClass}>
      <textarea rows={3} className={cn(inputCls, "resize-none", className)} {...props} />
    </Field>
  );
}
