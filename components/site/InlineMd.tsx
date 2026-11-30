// 冻结文案里的行内标记（只有 [文字](链接) 一种）渲染成 <a>。
// 纯服务端组件，给内页正文用；工具自己的文字不经过这里。

import type { ReactNode } from "react";

const MD_LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

export function InlineMd({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(MD_LINK.source, "g");
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    nodes.push(
      <a key={`${match.index}-${match[2]}`} href={match[2]}>
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

export default InlineMd;
