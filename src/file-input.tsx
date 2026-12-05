"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  FileInput as FileInputPrimitive,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "@ui-sdk/react/file-input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { CloseIcon, UploadIcon } from "./icons"

export type FileInputProps = ComponentProps<typeof FileInputPrimitive> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
  dropLabel?: ReactNode
  triggerLabel?: ReactNode
}

export function FileInput({
  label,
  description,
  error,
  dropLabel = "Drag and drop files here",
  triggerLabel = "Browse Files",
  children,
  ...props
}: FileInputProps) {
  const control = (
    <FileInputPrimitive {...props}>
      {children ?? (
        <>
          <FileInputDropzone>
            <UploadIcon />
            <p>{dropLabel}</p>
            <FileInputTrigger>{triggerLabel}</FileInputTrigger>
          </FileInputDropzone>
          <FileInputList aria-label="Files">
            <FileInputItem>
              {({ file }) => (
                <>
                  <span>{file.name}</span>
                  <span data-slot="hint">{formatFileSize(file.size)}</span>
                  <FileInputItemRemove>
                    <CloseIcon />
                  </FileInputItemRemove>
                </>
              )}
            </FileInputItem>
          </FileInputList>
        </>
      )}
    </FileInputPrimitive>
  )

  if (!label && !description && !error) return control

  return (
    <Field>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}

export {
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
}
