
import React from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

const MathText: React.FC<MathTextProps> = ({ text, className = "" }) => {
  if (!text) return null;

  // 1. Sanitize text: Remove dollar signs and common LaTeX delimiters
  // Users reported seeing "$" shapes; this strips them and common wrappers like \[ \] or \( \)
  const sanitizedText = text
    .replace(/\$/g, '')               // Strip all $ signs
    .replace(/\\\[|\\\]/g, '')        // Strip \[ and \]
    .replace(/\\\(|\\\)/g, '')        // Strip \( and \)
    .replace(/\\text\{.*?\}/g, (match) => match.slice(6, -1)); // Strip \text{...} but keep content

  // 2. Normalize Unicode superscripts to caret notation just in case AI sends them
  const normalizedText = sanitizedText
    .replace(/⁰/g, '^0')
    .replace(/¹/g, '^1')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5')
    .replace(/⁶/g, '^6')
    .replace(/⁷/g, '^7')
    .replace(/⁸/g, '^8')
    .replace(/⁹/g, '^9')
    .replace(/⁻/g, '^-')
    .replace(/⁺/g, '^+');

  // 3. Regex to identify math patterns like: 5^2, x^3
  const parts = normalizedText.split(/([\w\d\)\}\]]+\^[\w\d\-\(\)\{\}]+)/g);

  return (
    <span className={`math-content font-medium leading-relaxed ${className}`}>
      {parts.map((part, index) => {
        // Handle Math Expressions (Superscripts)
        if (part.includes('^')) {
          const splitPoint = part.lastIndexOf('^');
          const base = part.substring(0, splitPoint);
          let exp = part.substring(splitPoint + 1);

          // Remove curly braces if present (LaTeX style artifact)
          exp = exp.replace(/^\{|\}$/g, '');

          return (
            <span key={index} className="inline-flex items-baseline">
              <span>{base}</span>
              <sup className="text-[0.75em] font-bold ml-[1px] -top-1 relative text-current opacity-90">{exp}</sup>
            </span>
          );
        }

        // Handle Markdown Bold Syntax (**text**)
        const boldParts = part.split(/\*\*(.*?)\*\*/g);
        
        return (
            <span key={index}>
                {boldParts.map((subPart, subIndex) => {
                    if (subIndex % 2 === 1) {
                        return <strong key={subIndex} className="font-extrabold text-brand-dark dark:text-white">{subPart}</strong>;
                    }
                    return <span key={subIndex}>{subPart}</span>;
                })}
            </span>
        );
      })}
    </span>
  );
};

export default MathText;
