<?php

namespace App\Services;

use DOMAttr;
use DOMDocument;
use DOMElement;
use DOMNode;
use DOMText;

class RichTextSanitizer
{
    /**
     * Tags that are kept in sanitized note content.
     *
     * @var list<string>
     */
    private const ALLOWED_TAGS = [
        'p', 'br', 'div', 'h1', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's',
        'ul', 'ol', 'li', 'a', 'blockquote', 'code', 'pre',
    ];

    /**
     * Tags that are removed together with their contents.
     *
     * @var list<string>
     */
    private const DROP_TAGS = [
        'script', 'style', 'iframe', 'object', 'embed', 'form', 'input',
        'button', 'textarea', 'select', 'option', 'svg', 'math', 'meta', 'link',
        'base', 'template', 'noscript',
    ];

    /**
     * Sanitize rich-text HTML against a strict whitelist.
     */
    public function sanitize(?string $html): string
    {
        $html = $html ?? '';

        if (trim($html) === '') {
            return '';
        }

        if (preg_match('/<[a-zA-Z][\s\S]*?>/', $html) !== 1) {
            return $this->plainTextToHtml($html);
        }

        $document = new DOMDocument('1.0', 'UTF-8');
        $previous = libxml_use_internal_errors(true);
        $document->loadHTML(
            '<?xml encoding="UTF-8"><div id="daybook-rich-text-root">'.$html.'</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD,
        );
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $document->getElementsByTagName('div')->item(0);

        if (! $root instanceof DOMElement) {
            return '';
        }

        $this->sanitizeChildren($root);

        $output = '';

        foreach ($root->childNodes as $child) {
            $output .= $document->saveHTML($child);
        }

        $output = trim($output);

        return in_array($output, ['', '<p></p>'], true) ? '' : $output;
    }

    /**
     * Recursively sanitize child nodes of an element.
     */
    private function sanitizeChildren(DOMNode $parent): void
    {
        $child = $parent->firstChild;

        while ($child !== null) {
            $next = $child->nextSibling;

            if ($child instanceof DOMElement) {
                $tag = strtolower($child->nodeName);

                if (in_array($tag, self::DROP_TAGS, true)) {
                    $parent->removeChild($child);
                } elseif (! in_array($tag, self::ALLOWED_TAGS, true)) {
                    $this->sanitizeChildren($child);

                    while ($child->firstChild !== null) {
                        $parent->insertBefore($child->firstChild, $child);
                    }

                    $parent->removeChild($child);
                } else {
                    $this->sanitizeAttributes($child, $tag);
                    $this->sanitizeChildren($child);
                }
            } elseif (! $child instanceof DOMText) {
                $parent->removeChild($child);
            }

            $child = $next;
        }
    }

    /**
     * Strip all attributes except safe link attributes on anchor tags.
     */
    private function sanitizeAttributes(DOMElement $element, string $tag): void
    {
        $href = null;

        if ($tag === 'a' && $element->hasAttribute('href')) {
            $candidate = trim($element->getAttribute('href'));

            if (preg_match('#^(https?://|mailto:)#i', $candidate) === 1) {
                $href = $candidate;
            }
        }

        while ($element->attributes->length > 0) {
            $attribute = $element->attributes->item(0);

            if (! $attribute instanceof DOMAttr) {
                break;
            }

            $element->removeAttributeNode($attribute);
        }

        if ($href !== null) {
            $element->setAttribute('href', $href);
            $element->setAttribute('rel', 'noopener noreferrer');
            $element->setAttribute('target', '_blank');
        }
    }

    /**
     * Convert plain text into paragraph HTML.
     */
    private function plainTextToHtml(string $text): string
    {
        $lines = preg_split('/\r\n|\r|\n/', trim($text)) ?: [];
        $html = '';

        foreach ($lines as $line) {
            if ($line === '') {
                $html .= '<p><br></p>';

                continue;
            }

            $html .= '<p>'.htmlspecialchars($line, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').'</p>';
        }

        return $html;
    }
}
