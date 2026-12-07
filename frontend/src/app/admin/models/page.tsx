"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { ModelPreviewModal } from "@/components/admin/ModelPreviewModal";
import { modelsAPI } from "@/services/models.service";
import { useFormat } from "@/i18n/useFormat";
import type { Model3D } from "@/types";

export default function AdminModelsPage() {
  const t = useTranslations("admin.models");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const [models, setModels] = useState<Model3D[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [previewModel, setPreviewModel] = useState<Model3D | null>(null);
  const closePreview = useCallback(() => setPreviewModel(null), []);

  const loadModels = () => {
    setIsLoading(true);
    modelsAPI.getAll({ page: String(page), limit: "20" }).then((res) => {
      setModels(res.data || []);
      setTotalPages(res.meta?.totalPages || 1);
    }).catch(console.error).finally(() => setIsLoading(false));
  };

  useEffect(() => { loadModels(); }, [page]);

  const handleDelete = async (id: string) => {
    if (!confirm(t("deleteConfirm"))) return;
    await modelsAPI.delete(id);
    loadModels();
  };

  return (
    <div>
      <PageHeader title={t("title")} description={t("description")} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">{t("columns.name")}</th>
                  <th className="pb-3 font-medium">{t("columns.format")}</th>
                  <th className="pb-3 font-medium">{t("columns.category")}</th>
                  <th className="pb-3 font-medium">{t("columns.type")}</th>
                  <th className="pb-3 font-medium">{t("columns.date")}</th>
                  <th className="pb-3 font-medium text-right">{t("columns.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {models.map((model) => (
                  <tr key={model.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 font-medium text-gray-900">{model.name}</td>
                    <td className="py-3 font-mono text-xs">{model.format}</td>
                    <td className="py-3">{model.category || "-"}</td>
                    <td className="py-3">
                      {model.isSample ? (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{t("sample")}</span>
                      ) : (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t("upload")}</span>
                      )}
                    </td>
                    <td className="py-3 text-gray-500">{format.date(model.createdAt)}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setPreviewModel(model)}>{t("preview")}</Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(model.id)}>{tCommon("delete")}</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ModelPreviewModal model={previewModel} onClose={closePreview} />
    </div>
  );
}
