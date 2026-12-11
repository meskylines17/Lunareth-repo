const UPSTREAM = "https://lunareth-proxy.meskylines17.workers.dev";

export async function proxyRepository(request: Request, repository: "core" | "extra") {
  const incomingUrl = new URL(request.url);

  // Remove the public route prefix, then append the remaining path to the
  // matching upstream repository. Query parameters are preserved.
  const relativePath = incomingUrl.pathname.replace(
    new RegExp(`^/${repository}/?`),
    ""
  );
  const upstreamUrl = new URL(
    relativePath,
    `${UPSTREAM}/repo/${repository}/`
  );
  upstreamUrl.search = incomingUrl.search;

  // Keep the incoming method, headers, and body while changing the destination.
  const upstreamRequest = new Request(upstreamUrl.toString(), request);
  return fetch(upstreamRequest);
}
