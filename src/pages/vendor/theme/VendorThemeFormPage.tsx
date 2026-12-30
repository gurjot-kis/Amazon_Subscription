import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useFetchVendorActiveStoresQuery } from "../../../features/store/storeApi";
import ThemeForm from "../../../features/theme/components/ThemeForm";
import { toStoreOptions } from "../../../features/theme/toStoreOptions";

export default function VendorThemeFormPage() {
  const { themeId } = useParams();

  const { data, isError } = useFetchVendorActiveStoresQuery(undefined, {
    skip: Boolean(themeId),
  });

  useEffect(() => {
    if (isError) toast.error("Couldn't load your stores. Please refresh.");
  }, [isError]);

  return (
    <ThemeForm
      key={themeId ?? "new"}
      panel="vendor"
      themeId={themeId}
      stores={toStoreOptions(data)}
    />
  );
}
