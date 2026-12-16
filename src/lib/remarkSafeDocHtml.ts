type MdastNode = {
  type: string;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, string>;
    [key: string]: unknown;
  };
};

const SAFE_ID_PATTERN = '[A-Za-z0-9][A-Za-z0-9_-]*';
const FULL_ANCHOR_RE = new RegExp(
  `^<a\\s+id=(?:"(${SAFE_ID_PATTERN})"|'(${SAFE_ID_PATTERN})')\\s*(?:\\/>|>\\s*<\\/a>)$`,
  'i',
);
const OPEN_ANCHOR_RE = new RegExp(
  `^<a\\s+id=(?:"(${SAFE_ID_PATTERN})"|'(${SAFE_ID_PATTERN})')\\s*>$`,
  'i',
);
const CLOSE_ANCHOR_RE = /^<\/a>$/i;
const BR_TAG_RE = /^<br\s*\/?>$/i;
const BLOCK_CONTAINERS = new Set(['root', 'blockquote', 'listItem']);

function makeAnchorNode(id: string, variant: 'block' | 'inline'): MdastNode {
  return {
    type: 'docAnchor',
    data: {
      hName: 'span',
      hProperties: {
        id,
        'data-doc-anchor': variant,
        'aria-hidden': 'true',
      },
    },
  };
}

function isWhitespaceText(node: MdastNode | undefined): boolean {
  return Boolean(node && node.type === 'text' && typeof node.value === 'string' && node.value.trim() === '');
}

function isCloseAnchor(node: MdastNode | undefined): boolean {
  return Boolean(node && node.type === 'html' && typeof node.value === 'string' && CLOSE_ANCHOR_RE.test(node.value.trim()));
}

function transformNode(node: MdastNode): void {
  if (!Array.isArray(node.children) || node.children.length === 0) return;

  const isBlockParent = BLOCK_CONTAINERS.has(node.type);
  const nextChildren: MdastNode[] = [];

  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];

    if (child.type === 'html' && typeof child.value === 'string') {
      const trimmed = child.value.trim();

      if (BR_TAG_RE.test(trimmed)) {
        nextChildren.push({type: 'break'});
        continue;
      }

      const fullMatch = FULL_ANCHOR_RE.exec(trimmed);
      if (fullMatch) {
        const id = fullMatch[1] || fullMatch[2];
        nextChildren.push(makeAnchorNode(id, isBlockParent ? 'block' : 'inline'));
        continue;
      }

      const openMatch = OPEN_ANCHOR_RE.exec(trimmed);
      if (openMatch) {
        const id = openMatch[1] || openMatch[2];
        if (isCloseAnchor(node.children[i + 1])) {
          nextChildren.push(makeAnchorNode(id, isBlockParent ? 'block' : 'inline'));
          i += 1;
          continue;
        }
        if (isWhitespaceText(node.children[i + 1]) && isCloseAnchor(node.children[i + 2])) {
          nextChildren.push(makeAnchorNode(id, isBlockParent ? 'block' : 'inline'));
          i += 2;
          continue;
        }
      }

      nextChildren.push(child);
      continue;
    }

    transformNode(child);

    if (
      isBlockParent &&
      child.type === 'paragraph' &&
      Array.isArray(child.children) &&
      child.children.length > 0 &&
      child.children.every((grandchild) => grandchild.type === 'docAnchor' || isWhitespaceText(grandchild))
    ) {
      const anchors = child.children.filter((grandchild) => grandchild.type === 'docAnchor');
      if (anchors.length > 0) {
        for (const anchor of anchors) {
          if (anchor.data?.hProperties) {
            anchor.data.hProperties['data-doc-anchor'] = 'block';
          }
          nextChildren.push(anchor);
        }
        continue;
      }
    }

    nextChildren.push(child);
  }

  node.children = nextChildren;
}

/**
 * Safely supports allowlisted static HTML idioms used in HackStart member docs
 * (`<a id="..."></a>` section anchors and `<br />` table cell breaks) without
 * enabling arbitrary raw HTML rendering (`rehype-raw`).
 */
export default function remarkSafeDocHtml() {
  return (tree: unknown) => {
    if (tree && typeof tree === 'object') {
      transformNode(tree as MdastNode);
    }
  };
}
