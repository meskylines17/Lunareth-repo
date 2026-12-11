import { proxyRepository } from "../_proxy";

export async function onRequest({ request }: { request: Request }) {
  return proxyRepository(request, "extra");
}
