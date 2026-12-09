import { marked } from "marked";

type InlineMarkdownProps = {
  text: string;
};

export function InlineMarkdown({ text }: InlineMarkdownProps) {
  const html = marked.parseInline(text) as string;
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
