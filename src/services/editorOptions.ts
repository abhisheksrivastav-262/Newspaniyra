import { categoriesService } from './categories';
import { authorsService } from './authors';

export async function editorOptions() {
  const [categories, authors] = await Promise.all([
    categoriesService.list(),
    authorsService.list()
  ]);
  return { categories, authors };
}
