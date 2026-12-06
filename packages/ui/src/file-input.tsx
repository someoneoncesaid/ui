"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  FileInput as FileInputPrimitive,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize
} from "@ui-sdk/react/file-input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@ui-sdk/react/field"
import { FileListMotion } from "./file-list-motion"
import { CloseIcon, FileIcon, UploadIcon } from "./icons"

export type FileInputProps = ComponentProps<typeof FileInputPrimitive> & {
  /** 标签 */
  label?: ReactNode
  /** 辅助说明 */
  description?: ReactNode
  /** 错误提示 */
  error?: ReactNode
  /** 拖拽区域文案 */
  dropLabel?: ReactNode
  /** 触发器标签 */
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
            <span data-slot="file-input-browse" aria-hidden="true">
              {triggerLabel}
            </span>
            <FileInputTrigger data-dropzone-trigger="">
              <span data-slot="visually-hidden">{triggerLabel}</span>
            </FileInputTrigger>
          </FileInputDropzone>
          <FileListMotion>
            <FileInputList aria-label="Files">
              <FileInputItem>
                {({ file }) => (
                  <>
                    <FileIcon data-slot="file-input-icon" />
                    <div data-slot="file-input-copy">
                      <strong>{file.name}</strong>
                      <span data-slot="file-input-size">
                        {formatFileSize(file.size)}
                      </span>
                    </div>
                    <FileInputItemRemove>
                      <CloseIcon />
                    </FileInputItemRemove>
                  </>
                )}
              </FileInputItem>
            </FileInputList>
          </FileListMotion>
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
  formatFileSize
}
