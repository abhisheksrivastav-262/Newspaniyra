import type { Article } from '../types';

export const normalizeNewsLabel = (value = '') => value.toLowerCase().trim().replace(/[-_]+/g, ' ');
const groups: Record<string, string[]> = {
  pradesh: ['state news', 'city news', 'state', 'states', 'pradesh', 'प्रदेश', 'राज्य', 'स्थानीय', 'local news'],
  local: ['city news', 'local news', 'local', 'स्थानीय', 'शहर'],
  sports: ['sports', 'cricket', 'खेल', 'क्रिकेट'],
  entertainment: ['entertainment', 'bollywood', 'मनोरंजन', 'बॉलीवुड'],
  religion: ['religion', 'religious', 'dharma', 'culture', 'festival', 'spiritual', 'धर्म', 'संस्कृति', 'त्योहार', 'आध्यात्म'],
  'देश विदेश': ['india', 'world', 'national', 'देश', 'विदेश', 'देश विदेश'],
  'लाइफस्टाइल & हेल्थ': ['lifestyle', 'health', 'wellness', 'लाइफस्टाइल', 'स्वास्थ्य'],
  'टेक': ['technology', 'tech', 'startups', 'automobile', 'तकनीक'],
  'विचार': ['opinion', 'explainer', 'explainers', 'editorial', 'विचार']
};
const aliases: Record<string,string> = {
  'प्रदेश':'pradesh', 'state news':'pradesh', 'स्थानीय':'local', 'खेल':'sports', 'khel':'sports',
  'धर्म':'religion', 'dharm':'religion', 'manoranjan':'entertainment', 'मनोरंजन':'entertainment',
  'देश विदेश':'देश विदेश', 'tech':'टेक', 'टेक':'टेक',
  'विचार':'विचार', 'लाइफस्टाइल & हेल्थ':'लाइफस्टाइल & हेल्थ'
};
export function matchesSection(a: Article, section: string) {
  const key=normalizeNewsLabel(section);
  if (key==='latest' || key==='search') return true;
  if (key==='breaking') return !!(a.isBreaking || a.isFlash);
  if (key==='featured') return !!a.isFeatured;
  const group=aliases[key] || key;
  if (group==='pradesh' && a.state) return true;
  if (group==='local' && a.city) return true;
  const labels=[a.category,a.categorySlug,a.categoryNameHi,a.subcategory].map(v=>normalizeNewsLabel(v));
  return (groups[group] || [group]).some(term=>labels.includes(normalizeNewsLabel(term)));
}
export function newestFirst(a: Article,b: Article) {
  return (Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0) || a.id.localeCompare(b.id);
}
export function regionalFirst(a: Article,b: Article) {
  const priority=(article: Article) => /^(uttar pradesh|उत्तर प्रदेश|uttar-pradesh|chhattisgarh|छत्तीसगढ़|छत्तीसगढ़)$/i.test(article.state || '') ? 1 : 0;
  return priority(b)-priority(a) || newestFirst(a,b);
}
