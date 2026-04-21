import { toast } from "@opentui-ui/toast";

type P<T> = Parameters<typeof toast.promise<T>>

export function createPromiseToast<T>(promise: P<T>[0], data: P<T>[1]) {
  return toast.promise(
    promise,
    {
      ...data,
      error: (e) => {
        if (e instanceof Error) return e.message;
        return `${data?.error ?? 'There was an issue'}`
      }
    }
  )
}