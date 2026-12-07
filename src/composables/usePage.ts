import { ref, shallowRef } from "vue";
import { message } from "@/api/client";

export function usePage<T>(fetcher: (limit: number, offset: number) => Promise<T[]>, limit = 50) {
  const items = shallowRef<T[]>([]);
  const offset = ref(0);
  const loading = ref(false);
  const error = ref("");
  let generation = 0;
  async function load(next = offset.value) {
    const current = ++generation;
    loading.value = true; error.value = "";
    try {
      const result = await fetcher(limit, next);
      if (current !== generation) return;
      if (result.length === 0 && next > 0) { await load(Math.max(0,next-limit)); return; }
      items.value = result; offset.value = next;
    } catch (e) { if (current === generation) error.value = message(e); }
    finally { if (current === generation) loading.value = false; }
  }
  return { items, offset, loading, error, limit, load };
}
