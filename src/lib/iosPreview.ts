export function isNativeApp() {
  return process.env.NEXT_PUBLIC_NATIVE_APP === "1";
}

export function isIosPreview() {
  if (isNativeApp()) return true;
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("app") === "ios") {
    sessionStorage.setItem("df-ios-preview", "1");
    return true;
  }
  return sessionStorage.getItem("df-ios-preview") === "1";
}

export function appHref(path: string) {
  if (isNativeApp()) return path;
  const url = new URL(path, "https://preview.local");
  url.searchParams.set("app", "ios");
  return `${url.pathname}${url.search}`;
}
