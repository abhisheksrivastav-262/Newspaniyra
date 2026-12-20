import { categoriesService } from './categories';
import { authorsService } from './authors';
import { hasNewsMigration } from './newsDatabase';
import { mockArticles } from '../data/mockNewsData';

export async function editorOptions() {
  const [categories,authors,migrated]=await Promise.all([
    categoriesService.list().catch(()=>[]), authorsService.list().catch(()=>[]), hasNewsMigration()
  ]);
  if(migrated) return {categories,authors};
  const cats=[...categories], people=[...authors];
  for(const a of mockArticles) {
    const id='cat-'+a.category;
    if(!cats.some(c=>c.id===id)) cats.push({id,name:a.category,name_hi:a.category,slug:a.category.toLowerCase(),display_order:0,is_active:true,created_at:a.publishedAt});
    if(!people.some(p=>p.id===a.author.id)) people.push({id:a.author.id,name:a.author.name,slug:a.author.id,avatar_url:a.author.avatar,is_active:true,article_count:0,created_at:a.publishedAt});
  }
  return {categories:cats,authors:people};
}
