export const toStoreOptions = (
  response: unknown,
): { _id: string; store_name: string; store_logo?: string | null }[] => {
  const data = (response as any)?.data;
  const list: any[] = Array.isArray(data) ? data : (data?.stores ?? []);

  return list.map((store) => ({
    _id: store._id ?? store.store_id,
    store_name: store.store_name,
    store_logo: store.store_logo ?? null,
  }));
};
