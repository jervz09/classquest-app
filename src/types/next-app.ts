import type { ReactNode } from "react";

export type SearchParams = Record<string, string | string[] | undefined>;

export type RoutePageProps<Params extends Record<string, string>> = {
  params: Promise<Params>;
};

export type RoutePageWithSearchParams<Params extends Record<string, string>> = RoutePageProps<Params> & {
  searchParams: Promise<SearchParams>;
};

export type RootLayoutProps = { children: ReactNode };
