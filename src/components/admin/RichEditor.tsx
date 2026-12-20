import React, { useEffect, useRef } from 'react';

export function RichEditor({value,onChange}:{value:string;onChange:(v:string)=>void}) {
  const ref=useRef<HTMLDivElement>(null);
  const initialized=useRef(false);
  useEffect(()=>{
    if (!ref.current || initialized.current) return;
    if (/<[a-z][\s\S]*>/i.test(value)) ref.current.innerHTML=value;
    else ref.current.textContent=value;
    initialized.current=true;
  },[value]);
  const command=(name:string,arg?:string)=>{
    ref.current?.focus();
    document.execCommand(name,false,arg);
    if (ref.current) onChange(ref.current.innerHTML);
  };
  const link=(image=false)=>{
    const url=window.prompt(image?'Image URL':'Link URL');
    if (url) command(image?'insertImage':'createLink',url);
  };
  const tools=[['bold','B'],['italic','I'],['underline','U'],['formatBlock','Heading','h2'],['formatBlock','Paragraph','p'],
    ['insertUnorderedList','• List'],['insertOrderedList','1. List']];
  return <div className="rounded-xl border overflow-hidden bg-white text-slate-900">
    <div className="flex flex-wrap gap-1 p-2 border-b bg-slate-50">
      {tools.map(([cmd,label,arg])=><button type="button" key={label} onMouseDown={e=>e.preventDefault()} onClick={()=>command(cmd,arg)} className="px-2 py-1 rounded border bg-white text-xs font-bold">{label}</button>)}
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>link()} className="px-2 py-1 rounded border bg-white text-xs">Link</button>
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>link(true)} className="px-2 py-1 rounded border bg-white text-xs">Image</button>
    </div>
    <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-label="समाचार सामग्री" aria-multiline className="min-h-64 p-4 font-devanagari outline-none prose max-w-none" onInput={e=>onChange(e.currentTarget.innerHTML)} />
  </div>;
}
