"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { FileUpload } from "@/components/upload/FileUpload";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { uploadAPI } from "@/services/upload.service";
import { useConfigStore } from "@/store/config-store";
import { useAuthStore } from "@/store/auth-store";

const ThreeViewer = dynamic(
  () => import("@/components/three/ThreeViewer").then((m) => ({ default: m.ThreeViewer })),
  { ssr: false, loading: () => <Skeleton className="w-full h-[400px] rounded-xl" /> }
);

export default function UploadPage() {
  const t = useTranslations("upload");
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const setModel = useConfigStore((s) => s.setModel);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [modelId, setModelId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileFormat, setFileFormat] = useState("stl");
  const [hasUploadError, setHasUploadError] = useState(false);

  const handleFileSelect = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() || "stl";
    setFileFormat(ext);

    // Create local preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    if (!isAuthenticated) return;

    setIsUploading(true);
    setUploadProgress(0);
    setHasUploadError(false);
    setModelId(null);

    try {
      // Get presigned URL
      const res = await uploadAPI.getPresignedUrl({
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
      });

      if (res.data) {
        setModelId(res.data.modelId);

        // Upload to R2
        await uploadAPI.uploadToPresignedUrl(res.data.uploadUrl, file, setUploadProgress);
        setUploadProgress(100);
      }
    } catch (err) {
      console.error("Upload failed:", err);
      setModelId(null);
      setHasUploadError(true);
    } finally {
      setIsUploading(false);
    }
  };

  const handleContinue = () => {
    if (modelId) {
      setModel(modelId, t("uploadedModelName"));
      router.push("/configure");
    }
  };

  return (
    <div className="container-page max-w-4xl">
      <PageHeader
        title={t("title")}
        description={t("description")}
      />

      {!isAuthenticated && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-sm text-yellow-800">
          {t.rich("signInNotice", {
            link: (chunks) => (
              <a href="/login" className="font-medium underline">
                {chunks}
              </a>
            ),
          })}
        </div>
      )}

      <FileUpload
        onFileSelect={handleFileSelect}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
      />

      {hasUploadError && (
        <div role="alert" className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          {t("uploadFailed")}
        </div>
      )}

      {previewUrl && (
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">{t("previewTitle")}</h2>
          <ThreeViewer
            modelUrl={previewUrl}
            format={fileFormat}
            showDimensions
            onLoad={(dims) => {
              // Confirm upload with dimensions
              if (modelId) {
                uploadAPI.confirmUpload({
                  modelId,
                  dimensionX: dims.x,
                  dimensionY: dims.y,
                  dimensionZ: dims.z,
                }).catch((err) => {
                  console.error("Confirm upload failed:", err);
                  setHasUploadError(true);
                });
              }
            }}
          />

          {modelId && !hasUploadError && (
            <Button onClick={handleContinue} size="lg" className="w-full sm:w-auto">
              {t("continue")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
