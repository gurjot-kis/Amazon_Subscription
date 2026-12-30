import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useFetchAllStoresQuery } from "../../../features/store/storeApi";
import ThemeForm from "../../../features/theme/components/ThemeForm";
import { toStoreOptions } from "../../../features/theme/toStoreOptions";

export default function AdminThemeFormPage() {
  const { themeId } = useParams();

  const { data, isError } = useFetchAllStoresQuery(
    { page: 1, limit: 100 },
    { skip: Boolean(themeId) },
  );

  useEffect(() => {
    if (isError) toast.error("Couldn't load stores. Please refresh.");
  }, [isError]);

  return (
    <ThemeForm
      key={themeId ?? "new"}
      panel="admin"
      themeId={themeId}
      stores={toStoreOptions(data)}
    />
  );
}
