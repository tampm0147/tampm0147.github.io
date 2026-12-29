import React, { useEffect, useId, useState } from 'react';
import { Check, CircleCheck, Copy, Info, OctagonX, TriangleAlert } from 'lucide-react';

// Browsers may break a line after the hyphen of "VN-2000"
const keepNames = (text) =>
  text.split(/(VN-2000|WGS-84)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

export function PageHeader({ title, children }) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{keepNames(title)}</h1>
      <p className="max-w-[70ch] text-sm sm:text-base text-muted">{keepNames(children)}</p>
    </div>
  );
}

export function Panel({ title, actions, className = '', bodyClassName = 'p-4', children }) {
  const id = useId();
  return (
    <section aria-labelledby={title ? id : undefined} className={`rounded-lg border border-line bg-deep ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 border-b border-line/70">
          <h2 id={id} className="text-base font-semibold text-white">{title}</h2>
          {actions}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

const BUTTON =
  'inline-flex items-center justify-center gap-2 min-h-11 md:min-h-10 px-3.5 rounded-md border text-sm font-medium text-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
const VARIANTS = {
  primary: 'bg-contour border-contour text-abyss font-semibold enabled:hover:bg-[#33dfbd]',
  secondary: 'bg-surface border-edge text-ink enabled:hover:border-contour enabled:hover:text-white',
  quiet: 'border-transparent text-muted enabled:hover:text-ink enabled:hover:bg-surface',
  danger: 'border-transparent text-danger enabled:hover:bg-danger/10',
};
export const buttonClass = (variant = 'secondary', extra = '') => `${BUTTON} ${VARIANTS[variant]} ${extra}`;

export function Button({ variant, icon: Icon, className, children, ...props }) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...props}>
      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

// Icon-only button; label is what screen readers and the tooltip say
export function IconButton({ icon: Icon, label, variant = 'quiet', className = '', ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={buttonClass(variant, `min-w-10 px-0 ${className}`)} {...props}>
      <Icon className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}

// Looks like a button, is a file field: reachable and operable from the keyboard
export function FileButton({ accept, onFile, variant, icon: Icon, children }) {
  return (
    <label className={buttonClass(variant, 'relative cursor-pointer hover:border-contour has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-contour has-[:focus-visible]:outline-offset-2')}>
      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
      {children}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ''; // so that the same file can be chosen again
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

export function CopyButton({ text, children, variant, className }) {
  const [state, setState] = useState('idle');
  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = setTimeout(() => setState('idle'), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('failed'); // no permission, or the page is not served over https
    }
  };
  return (
    <>
      <Button variant={variant} className={className} icon={state === 'done' ? Check : Copy} onClick={copy} disabled={!text}>
        {state === 'done' ? 'Đã sao chép' : state === 'failed' ? 'Không sao chép được' : children}
      </Button>
      <span className="sr-only" role="status">{state === 'done' ? 'Đã sao chép' : ''}</span>
    </>
  );
}

// One choice out of a few, built on radio buttons so the arrow keys work
export function Segmented({ label, options, value, onChange, hideLabel = false, className = '' }) {
  const name = useId();
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm text-muted'}>{label}</legend>
      <div className="flex flex-wrap gap-1 p-1 rounded-md border border-edge bg-surface">
        {options.map(({ value: option, label: text, icon: Icon }) => (
          <label
            key={option}
            className="relative flex-1 inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded text-sm whitespace-nowrap cursor-pointer text-muted hover:text-ink has-[:checked]:bg-contour has-[:checked]:text-abyss has-[:checked]:font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Label, control, hint and error tied together for assistive technology.
// children receives the attributes the control needs.
export function Field({ label, hint, error, className = '', children }) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="block mb-1.5 text-sm text-muted">{label}</label>
      {children({ id, 'aria-describedby': described, 'aria-invalid': Boolean(error) })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  );
}

const LEVELS = {
  info: { icon: Info, style: 'border-line text-ink', iconStyle: 'text-wgs' },
  ok: { icon: CircleCheck, style: 'border-contour/50 text-ink', iconStyle: 'text-contour' },
  warn: { icon: TriangleAlert, style: 'border-amber/60 text-ink', iconStyle: 'text-amber' },
  error: { icon: OctagonX, style: 'border-danger/60 text-ink', iconStyle: 'text-danger' },
};

export function Notice({ level = 'info', live = false, action, className = '', children }) {
  const { icon: Icon, style, iconStyle } = LEVELS[level];
  return (
    <div
      role={live ? (level === 'error' ? 'alert' : 'status') : undefined}
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 rounded-md border bg-surface text-sm ${style} ${className}`}
    >
      <Icon className={`w-4 h-4 shrink-0 ${iconStyle}`} aria-hidden="true" />
      <div className="flex-1 basis-48 min-w-0">{children}</div>
      {action}
    </div>
  );
}

const STATUS = {
  ok: { label: 'Hợp lệ', style: 'text-contour' },
  warn: { label: 'Lưu ý', style: 'text-amber' },
  error: { label: 'Lỗi', style: 'text-danger' },
};

// Outcome of one line of a list, with the reason when something is wrong
export function RowStatus({ status, message }) {
  const { label, style } = STATUS[status];
  return (
    <>
      <span className={`font-medium ${style}`}>{label}</span>
      {message && <span className="text-muted">. {message}</span>}
    </>
  );
}

// Code of a point. On phones the reason of a problem stands below it: in a column of its own it
// would be out of sight.
export function CodeCell({ row }) {
  return (
    <td className="min-w-36 max-w-56">
      <span className="block font-mono truncate" title={row.code}>{row.code}</span>
      {row.status !== 'ok' && (
        <span className="md:hidden block mt-0.5 text-xs whitespace-normal">
          <RowStatus {...row} />
        </span>
      )}
    </td>
  );
}

// Wide tables scroll inside their own box, which the keyboard can reach. "relative" keeps
// visually hidden labels inside the box; without it they widen the page.
export function TableScroll({ label, children }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto">
      {children}
    </div>
  );
}
