import { AlertTriangle, Eye, Package, Pencil, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AddAssetModal } from "../components/assets/AddAssetModal";
import { AssetDetailDrawer } from "../components/details/AssetDetailDrawer";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useAssets } from "../hooks/useAssets";

export function AssetsPage({ canEdit, initialViewAsset = null }) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [viewAsset, setViewAsset] = useState(null);
  const query = useAssets();

  useEffect(() => {
    if (initialViewAsset) setViewAsset(initialViewAsset);
  }, [initialViewAsset]);

  const filteredAssets = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];

    return (query.data ?? []).filter((asset) =>
      [
        asset.asset_no,
        asset.category,
        asset.brand,
        asset.model,
        asset.serial_number,
        asset.location_floor,
        asset.status,
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [query.data, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Employee assets
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Search inventory and create new asset records.
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => {
              setSelectedAsset(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add asset
          </Button>
        )}
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Read-only access. Ask an <code>it_admin</code> to add assets.
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
              className="ml-3 h-8 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {query.isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : query.error ? (
            <div className="flex items-center gap-3 px-5 py-12 text-sm text-red-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              {query.error.message}
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <Package className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No assets found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {search ? "Try a different search." : "Add the first asset to begin."}
              </p>
            </div>
          ) : (
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Asset</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Brand / model</th>
                    <th className="px-5 py-3 font-medium">Location</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-muted/30">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">{asset.asset_no}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {asset.serial_number || "No serial number"}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {asset.category}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {[asset.brand, asset.model].filter(Boolean).join(" · ") || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {asset.location_floor || "—"}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={asset.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewAsset(asset)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Button>
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedAsset(asset);
                                setModalOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                          )}
                        </div>
                        <div className="divide-y divide-border md:hidden">
                          {filteredAssets.map((asset) => (
                            <div key={asset.id} className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">
                                    {asset.asset_no}
                                  </p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {asset.category} · {asset.brand || "No brand"}{" "}
                                    {asset.model || ""}
                                  </p>
                                </div>
                                <StatusBadge status={asset.status} />
                              </div>
                              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <p className="text-muted-foreground">Serial</p>
                                  <p className="mt-0.5 break-words text-foreground">
                                    {asset.serial_number || "—"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Location</p>
                                  <p className="mt-0.5 break-words text-foreground">
                                    {asset.location_floor || "—"}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-1">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setViewAsset(asset)}
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  View
                                </Button>
                                {canEdit && (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedAsset(asset);
                                      setModalOpen(true);
                                    }}
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    Edit
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AddAssetModal
        open={modalOpen}
        asset={selectedAsset}
        onClose={() => {
          setModalOpen(false);
          setSelectedAsset(null);
        }}
      />
      <AssetDetailDrawer
        asset={viewAsset}
        onClose={() => setViewAsset(null)}
        canEdit={canEdit}
        onEdit={() => {
          setSelectedAsset(viewAsset);
          setViewAsset(null);
          setModalOpen(true);
        }}
      />
    </div>
  );
}

function StatusBadge({ status }) {
  const variant =
    status === "in_stock"
      ? "success"
      : status === "in_repair"
        ? "warning"
        : status === "retired"
          ? "danger"
          : "secondary";

  return (
    <Badge variant={variant}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
