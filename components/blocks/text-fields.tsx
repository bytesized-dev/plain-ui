"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/*
 * The text fields of a checkout: a name, an email, an address. A problem shows
 * when someone leaves a field that they filled in, or when they send the form,
 * and it goes away as they type. Sending puts the focus on the first field that
 * is wrong.
 */

type Values = Record<string, string>
type Problems<V extends Values> = Partial<Record<keyof V, string>>

type FieldsForm<V extends Values> = {
  values: V
  errors: Problems<V>
  id: (name: keyof V & string) => string
  set: (name: keyof V & string, value: string) => void
  /** Checks one field, for when it is left. */
  leave: (name: keyof V & string) => void
  /** Checks them all. Shows what is wrong, goes to the first one, and answers whether all is right. */
  check: () => boolean
  /** Shows what your server said about a field. */
  fail: (problems: Problems<V>) => void
}

/** `problemsIn` gives the message for each field that is wrong. The order of the messages is the order of the page. */
function useFields<V extends Values>(first: V, problemsIn: (values: V) => Problems<V>): FieldsForm<V> {
  const own = React.useId()
  const [values, setValues] = React.useState(first)
  const [errors, setErrors] = React.useState<Problems<V>>({})
  const id = (name: keyof V & string) => `${own}-${name}`

  function show(problems: Problems<V>) {
    setErrors(problems)
    const wrong = Object.keys(problems).find((name) => problems[name])
    if (!wrong) return true
    /* After the message is on the page, so a screen reader reads it with the field. */
    requestAnimationFrame(() => document.getElementById(id(wrong))?.focus())
    return false
  }

  return {
    values,
    errors,
    id,
    set(name, value) {
      setValues((now) => ({ ...now, [name]: value }))
      setErrors((now) => (now[name] ? { ...now, [name]: undefined } : now))
    },
    leave(name) {
      if (values[name].trim()) setErrors((now) => ({ ...now, [name]: problemsIn(values)[name] }))
    },
    check: () => show(problemsIn(values)),
    fail: (problems) => void show(problems),
  }
}

/** One field of a form from useFields. Every other prop goes to the input. */
function TextField<V extends Values>({
  form,
  name,
  label,
  hint,
  className,
  inputClassName,
  end,
  onBlur,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "form" | "name" | "value" | "onChange"> & {
  form: FieldsForm<V>
  name: keyof V & string
  label: React.ReactNode
  hint?: React.ReactNode
  inputClassName?: string
  /** Beside the field, such as a button. */
  end?: React.ReactNode
}) {
  const id = form.id(name)
  const error = form.errors[name]
  const input = (
    <Input
      {...props}
      id={id}
      value={form.values[name]}
      onChange={(event) => form.set(name, event.target.value)}
      onBlur={(event) => {
        onBlur?.(event)
        form.leave(name)
      }}
      aria-invalid={!!error || undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={cn(end !== undefined && "min-w-0 flex-1", inputClassName)}
    />
  )
  return (
    <Field data-slot="text-field" invalid={!!error} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {end === undefined ? (
        input
      ) : (
        <div className="flex gap-2">
          {input}
          {end}
        </div>
      )}
      {hint && !error && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}

/** What is wrong with an email address, or "" when it looks whole. */
function emailProblem(email: string) {
  if (!email.trim()) return "Enter your email address"
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "That email address is not complete"
}

export { emailProblem, TextField, useFields }
export type { FieldsForm }
