import { RouteLoading } from "@/components/NavLoader";

/** Shown while the route loads. Invisible for 400ms, so fast pages never show it (<NavLoader>). */
export default function Loading() {
  return <RouteLoading />;
}
