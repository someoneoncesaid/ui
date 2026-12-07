"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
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
import { SuggestionHeight } from "./suggestion-height"

function FileTypeIcon({ file }: { file: File }) {
  return (
    <span data-slot="file-input-icon">
      <FileIcon width="16" height="16" strokeWidth={1.8}>
        {file.type.startsWith("image/") ? (
          <>
            <circle cx="9" cy="12" r="1" />
            <path d="m8 19 5-5 4 4" />
          </>
        ) : file.type.startsWith("text/") ? (
          <path d="M8 12h8m-8 4h8" />
        ) : file.type.includes("zip") || file.name.toLowerCase().endsWith(".gz") ? (
          <path d="M9 6h2m0 3h2m-4 3h2m0 3h2m-4 3h2" />
        ) : null}
      </FileIcon>
    </span>
  )
}

function formatFileRowSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  const mb = bytes / (1024 * 1024)
  return `${mb >= 10 ? Math.round(mb) : Number(mb.toFixed(1))} MB`
}

function describeRejection(
  reason: string,
  { maxSize, minSize }: Pick<FileInputProps, "maxSize" | "minSize">
) {
  switch (reason) {
    case "file-type":
      return "This file type is not accepted."
    case "file-too-large":
      return maxSize === undefined
        ? "This file is too large."
        : `File is larger than ${formatFileRowSize(maxSize)}.`
    case "file-too-small":
      return minSize === undefined
        ? "This file is too small."
        : `File is smaller than ${formatFileRowSize(minSize)}.`
    case "too-many-files":
      return "The file limit has been reached."
    default:
      return reason
  }
}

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
  announcement,
  ...props
}: FileInputProps) {
  const [status, setStatus] = useState({ message: "", rejected: false })
  const reduced = useReducedMotion()
  const announceChange: NonNullable<FileInputProps["announcement"]> = (
    change
  ) => {
    const { added, removed, rejected, reason } = change
    const messages = []
    if (reason !== "reset") {
      if (added.length)
        messages.push(`${added.length} file${added.length === 1 ? "" : "s"} added.`)
      for (const rejection of rejected) {
        const reasons = rejection.reasons
          .map((reason) => describeRejection(reason, props))
          .join(" ")
        messages.push(`${rejection.file.name}: ${reasons}`)
      }
      if (!added.length && removed.length)
        messages.push(
          removed.length === 1
            ? `${removed[0].name} removed.`
            : `${removed.length} files removed.`
        )
    }
    setStatus({ message: messages.join("\n"), rejected: rejected.length > 0 })
    return announcement ? announcement(change) : messages.join(" ")
  }

  const control = (
    <FileInputPrimitive
      {...props}
      announcement={children == null ? announceChange : announcement}
    >
      {children ?? (
        <>
          <FileInputDropzone>
            <UploadIcon />
            <p data-dropzone-copy="">
              <span data-dropzone-idle="">{dropLabel}</span>
              <span data-dropzone-active="">
                {props.multiple ? "Drop to add files" : "Drop to add a file"}
              </span>
            </p>
            <span data-slot="file-input-browse" aria-hidden="true">
              {triggerLabel}
            </span>
            <FileInputTrigger data-dropzone-trigger="">
              <span data-slot="visually-hidden">{triggerLabel}</span>
            </FileInputTrigger>
          </FileInputDropzone>
          <SuggestionHeight slot="file-input-status-frame">
            <AnimatePresence initial={false} mode="popLayout">
              {status.message ? (
                <motion.p
                  key={status.message}
                  data-slot="file-input-status"
                  data-rejected={status.rejected ? "" : undefined}
                  aria-hidden="true"
                  initial={
                    reduced ? false : { opacity: 0, y: "0.3em", filter: "blur(4px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{
                    opacity: 0,
                    y: reduced ? 0 : "-0.3em",
                    filter: reduced ? "none" : "blur(2px)",
                    transition: { duration: reduced ? 0 : 0.16 }
                  }}
                  transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  {status.message}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </SuggestionHeight>
          <FileListMotion>
            <FileInputList aria-label="Files">
              <FileInputItem>
                {({ file }) => (
                  <>
                    <FileTypeIcon file={file} />
                    <div data-slot="file-input-copy">
                      <strong title={file.name}>{file.name}</strong>
                      <span data-slot="file-input-size">
                        {formatFileRowSize(file.size)}
                      </span>
                    </div>
                    <span data-slot="file-input-ready">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        onAnimationEnd={(event) =>
                          event.currentTarget
                            .closest("[data-file-input-entering]")
                            ?.removeAttribute("data-file-input-entering")
                        }
                      >
                        <path d="m4 12.5 5 5 11-11" pathLength="1" />
                      </svg>
                      <span data-slot="visually-hidden">Ready</span>
                    </span>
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
