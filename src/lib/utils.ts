import clsx from 'clsx'

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values)
}

export function uid() {
  return crypto.randomUUID()
}

export function noop() {}
