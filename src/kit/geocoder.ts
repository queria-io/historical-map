// Queria のジオコーダー (geocoder.queria.io) で住所から座標を引く
const GEOCODER = "https://geocoder.queria.io/v1/forward";

// ジオコーダーはキーのない呼び出しを断る。ビルド時の VITE_QUERIA_API_KEY（このサイトの Origin を登録したブラウザ用キー）を付ける
const KEY = (import.meta.env.VITE_QUERIA_API_KEY as string | undefined) ?? "";

export type Place = { label: string; lng: number; lat: number };

type Result = {
  full_address: string;
  unmatched_address: string[] | null;
  latitude: number | null;
  longitude: number | null;
};

/** 住所全体が一致した候補を最大 10 件返す。都道府県や市区町村を省いた住所は複数の候補になる */
export const geocode = async (address: string, signal?: AbortSignal): Promise<Place[]> => {
  const query = new URLSearchParams({ limit: "10", address });
  if (KEY) query.set("key", KEY);
  const res = await fetch(`${GEOCODER}?${query}`, { signal });
  if (!res.ok) return [];
  const body = (await res.json()) as { results: Result[] };
  return body.results.flatMap((r) =>
    !r.unmatched_address?.length && r.longitude != null && r.latitude != null
      ? [{ label: r.full_address, lng: r.longitude, lat: r.latitude }]
      : [],
  );
};
