import { ref } from "vue";
import { message } from "@/api/client";
export function useTask() {
  const busy = ref(false);
  const error = ref("");
  async function run(task: () => Promise<void>) {
    if (busy.value) return;
    busy.value = true; error.value = "";
    try { await task(); } catch (e) { error.value = message(e); }
    finally { busy.value = false; }
  }
  return { busy, error, run };
}
