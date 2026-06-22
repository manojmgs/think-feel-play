export type RouteEnvelope<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: { message: string } };

export function toOkEnvelope<T = unknown>(data: T): RouteEnvelope<T> {
  return { ok: true, data } as RouteEnvelope<T>;
}

export function toErrorEnvelope(message: string): RouteEnvelope<unknown> {
  return { ok: false, error: { message } } as RouteEnvelope<unknown>;
}

export function toDashboardRouteResponse<TDashboard = unknown, TOverview = unknown>(bundle: {
  dashboard: RouteEnvelope<TDashboard>;
  overview: RouteEnvelope<TOverview>;
}) {
  return {
    ok: bundle?.dashboard?.ok === true,
    dashboard: bundle.dashboard,
    overview: bundle.overview,
  } as {
    ok: boolean;
    dashboard: RouteEnvelope<TDashboard>;
    overview: RouteEnvelope<TOverview>;
  };
}

export function toTranslationsRouteResponse<TTranslations = unknown, TOverview = unknown>(bundle: {
  translations: RouteEnvelope<TTranslations>;
  overview: RouteEnvelope<TOverview>;
}) {
  return {
    ok: bundle?.translations?.ok === true,
    translations: bundle.translations,
    overview: bundle.overview,
  } as {
    ok: boolean;
    translations: RouteEnvelope<TTranslations>;
    overview: RouteEnvelope<TOverview>;
  };
}

export function toSourcesRouteResponse<TSources = unknown, TOverview = unknown>(bundle: {
  sources: RouteEnvelope<TSources>;
  overview: RouteEnvelope<TOverview>;
}) {
  return {
    ok: bundle?.sources?.ok === true,
    sources: bundle.sources,
    overview: bundle.overview,
  } as {
    ok: boolean;
    sources: RouteEnvelope<TSources>;
    overview: RouteEnvelope<TOverview>;
  };
}

export function buildMeta(total: number) {
  return { total };
}

export function attachMeta<T extends object>(response: T, total: number): T & { meta: { total: number } } {
  return Object.assign({}, response, { meta: buildMeta(total) }) as T & { meta: { total: number } };
}

export function toDashboardRouteResponseWithMeta<TDashboard = unknown, TOverview = unknown>(bundle: {
  dashboard: RouteEnvelope<TDashboard>;
  overview: RouteEnvelope<TOverview>;
}) {
  const resp = toDashboardRouteResponse<TDashboard, TOverview>(bundle);
  let total = 0;
  const maybeDashboard = bundle.dashboard;
  if (maybeDashboard?.ok === true) {
    const data = maybeDashboard.data as unknown;
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;
      const summary = d["summary"];
      if (summary && typeof summary === "object") {
        const s = summary as Record<string, unknown>;
        const counts = s["counts"];
        if (counts && typeof counts === "object") {
          const c = counts as Record<string, unknown>;
          const pending = c["pendingSourceCount"];
          if (typeof pending === "number") total = pending;
        }
      }
    }
  }
  return attachMeta(resp, total);
}

export function toTranslationsRouteResponseWithMeta<TTranslations = unknown, TOverview = unknown>(bundle: {
  translations: RouteEnvelope<TTranslations>;
  overview: RouteEnvelope<TOverview>;
}) {
  const resp = toTranslationsRouteResponse<TTranslations, TOverview>(bundle);
  let total = 0;
  const maybeTranslations = bundle.translations;
  if (maybeTranslations?.ok === true) {
    const data = maybeTranslations.data as unknown;
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;
      const pendingTranslations = d["pendingTranslations"];
      if (pendingTranslations && typeof pendingTranslations === "object") {
        const pt = pendingTranslations as Record<string, unknown>;
        const t = pt["total"];
        if (typeof t === "number") total = t;
      }
    }
  }
  return attachMeta(resp, total);
}

export function toSourcesRouteResponseWithMeta<TSources = unknown, TOverview = unknown>(bundle: {
  sources: RouteEnvelope<TSources>;
  overview: RouteEnvelope<TOverview>;
}) {
  const resp = toSourcesRouteResponse<TSources, TOverview>(bundle);
  let total = 0;
  const maybeSources = bundle.sources;
  if (maybeSources?.ok === true) {
    const data = maybeSources.data as unknown;
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;
      const pendingSources = d["pendingSources"];
      if (pendingSources && typeof pendingSources === "object") {
        const ps = pendingSources as Record<string, unknown>;
        const t = ps["total"];
        if (typeof t === "number") total = t;
      }
    }
  }
  return attachMeta(resp, total);
}

export function toSafeDashboardRouteResponse<TDashboard = unknown, TOverview = unknown>(bundleOrError: unknown) {
  const maybeError = bundleOrError as { ok?: boolean; error?: { message?: unknown } };
  if (maybeError?.ok === false && typeof maybeError?.error?.message === "string") {
    return toErrorEnvelope(maybeError.error.message as string);
  }

  const bundle = bundleOrError as { dashboard: RouteEnvelope<TDashboard>; overview: RouteEnvelope<TOverview> };
  return toOkEnvelope(toDashboardRouteResponse<TDashboard, TOverview>(bundle));
}

export function toSafeTranslationsRouteResponse<TTranslations = unknown, TOverview = unknown>(bundleOrError: unknown) {
  const maybeError = bundleOrError as { ok?: boolean; error?: { message?: unknown } };
  if (maybeError?.ok === false && typeof maybeError?.error?.message === "string") {
    return toErrorEnvelope(maybeError.error.message as string);
  }

  const bundle = bundleOrError as { translations: RouteEnvelope<TTranslations>; overview: RouteEnvelope<TOverview> };
  return toOkEnvelope(toTranslationsRouteResponse<TTranslations, TOverview>(bundle));
}

export function toSafeSourcesRouteResponse<TSources = unknown, TOverview = unknown>(bundleOrError: unknown) {
  const maybeError = bundleOrError as { ok?: boolean; error?: { message?: unknown } };
  if (maybeError?.ok === false && typeof maybeError?.error?.message === "string") {
    return toErrorEnvelope(maybeError.error.message as string);
  }

  const bundle = bundleOrError as { sources: RouteEnvelope<TSources>; overview: RouteEnvelope<TOverview> };
  return toOkEnvelope(toSourcesRouteResponse<TSources, TOverview>(bundle));
}
