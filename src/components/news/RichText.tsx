import React from 'react';

const tags = new Set(['p','div','br','h1','h2','h3','h4','strong','b','em','i','u','ul','ol','li','blockquote','a','img']);
function renderNode(node:Node, key:number): React.ReactNode {
  if (node.nodeType===Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof Element)) return null;
  const tag=node.tagName.toLowerCase();
  const children=Array.from(node.childNodes).map((n,i)=>renderNode(n,i));
  if (!tags.has(tag)) return <React.Fragment key={key}>{children}</React.Fragment>;
  if (tag==='img') return <img key={key} src={node.getAttribute('src') || ''} alt={node.getAttribute('alt') || ''} className="max-w-full rounded-lg my-4"/>;
  if (tag==='a') return <a key={key} href={node.getAttribute('href') || undefined} className="underline text-red-800">{children}</a>;
  const styles:Record<string,string>={p:'my-3 leading-relaxed',div:'my-2',h1:'text-3xl font-black my-4',h2:'text-2xl font-black my-4',h3:'text-xl font-bold my-3',h4:'text-lg font-bold my-3',ul:'list-disc pl-6 my-3',ol:'list-decimal pl-6 my-3',blockquote:'border-l-4 border-red-800 pl-4 italic my-4',strong:'font-bold',b:'font-bold',em:'italic',i:'italic',u:'underline'};
  return React.createElement(tag,{key,className:styles[tag]},tag==='br' ? undefined : children);
}
export function RichText({text}:{text:string}) {
  if (!/<[a-z][\s\S]*>/i.test(text)) return <>{text.split(/\n\n/).map((p,i)=><p key={i} className="whitespace-pre-line leading-relaxed">{p}</p>)}</>;
  const doc=new DOMParser().parseFromString(text,'text/html');
  return <>{Array.from(doc.body.childNodes).map(renderNode)}</>;
}
