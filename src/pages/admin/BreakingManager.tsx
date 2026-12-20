import React from 'react';
import { Link } from 'react-router-dom';

export function BreakingManager() {
  return <div className="bg-white border rounded-2xl p-6 space-y-4">
    <h1 className="font-devanagari text-xl font-black">ब्रेकिंग और फ्लैश न्यूज़</h1>
    <p className="text-sm">खबरों को ब्रेकिंग या फ्लैश चिह्नित करने के लिए समाचार सूची खोलें। वही प्रकाशित रिकॉर्ड टिकर में दिखाई देते हैं।</p>
    <div className="flex flex-wrap gap-3">
      <Link to="/admin/articles?flag=is_breaking" className="bg-red-900 text-white px-4 py-2 rounded-xl text-sm font-bold">ब्रेकिंग खबरें</Link>
      <Link to="/admin/articles?flag=is_flash" className="border px-4 py-2 rounded-xl text-sm font-bold">फ्लैश खबरें</Link>
      <Link to="/admin/articles/new" className="border px-4 py-2 rounded-xl text-sm font-bold">नई खबर</Link>
    </div>
  </div>;
}
