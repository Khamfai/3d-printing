"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { modelsAPI } from "@/services/models.service";
import type { Model3D } from "@/types";

const ThreeViewer = dynamic(
  () => import("@/components/three/ThreeViewer").then((m) => ({ default: m.ThreeViewer })),
  { ssr: false, loading: () => <Skeleton className="w-full h-[400px] lg:h-[500px] rounded-xl" /> }
);

type PreviewState =
  | { status: "loading" }
  | { status: "ready"; fileUrl: string }
  | { status: "error" };

interface ModelPreviewModalProps {
  /** The model to preview; null keeps the modal closed. */
  model: Model3D | null;
  onClose: () => void;
}

/**
 * Admin preview of a model file. The list endpoint has no file URL, so this
 * fetches the model by slug to get a short-lived signed download URL.
 */
export function ModelPreviewModal({ model, onClose }: ModelPreviewModalProps) {
  const t = useTranslations("admin.models");
  const [state, setState] = useState<PreviewState>({ status: "loading" });

  useEffect(() => {
    if (!model) return;

    let isCancelled = false;
    setState({ status: "loading" });

    modelsAPI
      .getBySlug(model.slug)
      .then((res) => {
        if (isCancelled) return;
        const fileUrl = res.data?.fileUrl;
        setState(fileUrl ? { status: "ready", fileUrl } : { status: "error" });
      })
      .catch((err) => {
        console.error("Model preview failed:", err);
        if (!isCancelled) setState({ status: "error" });
      });

    return () => {
      isCancelled = true;
    };
  }, [model]);

  return (
    <Modal
      isOpen={model !== null}
      onClose={onClose}
      title={model ? t("previewTitle", { name: model.name }) : undefined}
      className="max-w-3xl"
    >
      {state.status === "loading" && <Skeleton className="w-full h-[400px] lg:h-[500px] rounded-xl" />}

      {state.status === "error" && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {t("previewFailed")}
        </p>
      )}

      {state.status === "ready" && model && (
        <ThreeViewer modelUrl={state.fileUrl} format={model.format.toLowerCase()} showDimensions />
      )}
    </Modal>
  );
}
