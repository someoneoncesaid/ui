import Highlight, { defaultProps } from "prism-react-renderer"
import type { PrismTheme } from "prism-react-renderer"

/* Reuse Rspress's Shiki token colors so the source panel matches the rest
   of the docs in both light and dark mode. */
const codeTheme: PrismTheme = {
  plain: {
    color: "var(--tile-ink)",
    backgroundColor: "transparent",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: {
        color: "var(--shiki-token-comment)",
        fontStyle: "italic",
      },
    },
    {
      types: ["punctuation", "operator"],
      style: { color: "var(--shiki-token-punctuation)" },
    },
    {
      types: ["tag"],
      style: { color: "var(--shiki-token-constant)" },
    },
    {
      types: ["attr-name"],
      style: { color: "var(--shiki-token-function)" },
    },
    {
      types: ["keyword", "atrule", "attr-value"],
      style: { color: "var(--shiki-token-keyword)" },
    },
    {
      types: ["string", "char", "selector", "builtin", "inserted"],
      style: { color: "var(--shiki-token-string-expression)" },
    },
    {
      types: ["function", "class-name"],
      style: { color: "var(--shiki-token-function)" },
    },
    {
      types: ["number", "boolean", "constant", "symbol", "deleted"],
      style: { color: "var(--shiki-token-constant)" },
    },
    {
      types: ["regex", "important", "variable"],
      style: { color: "var(--shiki-token-string-expression)" },
    },
    {
      types: ["parameter"],
      style: { color: "var(--shiki-token-parameter)" },
    },
  ],
}

const RELATIVE_IMPORT = /^["'](\.{1,2}\/[^"']+)["']$/

function importSpecifier(content: string) {
  return RELATIVE_IMPORT.exec(content)?.[1]
}

export type DemoSourceCodeProps = {
  code: string
  /** Maps a relative import to another source file shown in the panel. */
  resolveImport?: (specifier: string) => string | undefined
  /** Switches the source panel to a file. */
  onOpenFile?: (path: string) => void
}

export default function DemoSourceCode({
  code,
  resolveImport,
  onOpenFile,
}: DemoSourceCodeProps) {
  return (
    <Highlight {...defaultProps} theme={codeTheme} code={code} language="tsx">
      {({ tokens, getTokenProps }) => (
        <pre tabIndex={0} aria-label="组件源码">
          <code>
            {tokens.map((line, index) => (
              <span
                className="demo-frame__code-line"
                data-line={index + 1}
                key={index}
              >
                {line.map((token, key) => {
                  const specifier = token.types.includes("string")
                    ? importSpecifier(token.content)
                    : undefined
                  const target =
                    specifier && resolveImport
                      ? resolveImport(specifier)
                      : undefined
                  const tokenProps = getTokenProps({ token })

                  if (specifier && target && onOpenFile) {
                    return (
                      <button
                        key={key}
                        type="button"
                        className="demo-frame__code-import"
                        data-slot="demo-frame-code-import"
                        title={`查看 ${target}`}
                        aria-label={`查看 ${target}`}
                        onClick={() => onOpenFile(target)}
                      >
                        <span {...tokenProps} />
                      </button>
                    )
                  }

                  return <span key={key} {...tokenProps} />
                })}
              </span>
            ))}
          </code>
        </pre>
      )}
    </Highlight>
  )
}
