
import { marked } from 'marked';
import DOMPurify from 'dompurify';

export const cleanGeminiResponse = (text: string): string => {
  if (!text) return "";

  let cleaned = text;

  // 1. Trim whitespace
  cleaned = cleaned.trim();

  // 2. Remove "weird" symbols or excessive markers
  // Reduce consecutive asterisks > 3 to 2 (assuming they meant bold/italic)
  cleaned = cleaned.replace(/\*{3,}/g, '**');

  // 3. Fix headers (ensure space after #)
  cleaned = cleaned.replace(/^(#+)([^#\s])/gm, '$1 $2');

  // 4. Normalize newlines (max 2 consecutive)
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  // 5. Remove generic preambles if they exist alone on a line
  cleaned = cleaned.replace(/^(Here is the response|Sure, here is):/gmi, '');

  return cleaned;
};

export const renderMarkdown = (text: string) => {
  const cleaned = cleanGeminiResponse(text);
  const rawHtml = marked.parse(cleaned) as string;
  const cleanHtml = DOMPurify.sanitize(rawHtml);
  return { __html: cleanHtml };
};
