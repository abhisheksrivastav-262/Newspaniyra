import React from 'react';

export function NewsSkeleton() {
  return <div role="status" aria-label="खबरें लोड हो रही हैं" className="animate-pulse space-y-4 py-4">
    <div className="aspect-[16/9] rounded-xl bg-slate-200 dark:bg-slate-800"/>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({length:4},(_,i)=><div key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-3">
        <div className="aspect-[16/10] rounded bg-slate-200 dark:bg-slate-800"/>
        <div className="h-4 rounded bg-slate-200 dark:bg-slate-800"/>
        <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800"/>
      </div>)}
    </div>
  </div>;
}
export function NewsError({retry}:{retry:()=>void}) {
  return <div role="alert" className="my-4 rounded-lg border border-red-200 p-4">
    <p className="font-devanagari">खबरें लोड नहीं हो पाईं। दोबारा कोशिश करें।</p>
    <button type="button" onClick={retry} className="mt-3 rounded-full bg-[#8B0000] px-4 py-2 text-white font-bold">दोबारा कोशिश करें</button>
  </div>;
}

export function NewsEmpty({search=false,home=false}:{search?:boolean;home?:boolean}) {
  return <section className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
    <h2 className="font-devanagari text-xl font-black text-slate-900 dark:text-slate-100">
      {search ? 'कोई खबर नहीं मिली' : 'अभी कोई प्रकाशित खबर उपलब्ध नहीं है'}
    </h2>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
      {search ? 'दूसरे शब्दों से खोजें या नवीनतम खबरें देखें।' :
        home ? 'नई खबरें प्रकाशित होने पर वे यहाँ दिखाई देंगी।' : 'इस सूची में नई खबरें प्रकाशित होने पर दिखाई देंगी।'}
    </p>
    {!home && <a href="/latest" className="mt-4 inline-block rounded-full bg-[#8B0000] px-4 py-2 text-sm font-bold text-white">नवीनतम खबरें देखें</a>}
  </section>;
}
