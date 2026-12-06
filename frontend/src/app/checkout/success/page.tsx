"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const t = useTranslations("checkout.success");

  return (
    <div className="container-page max-w-lg">
      <Card>
        <CardContent className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
          <p className="text-gray-500 mt-2">{t("message")}</p>

          {orderId && (
            <p className="mt-4 font-mono text-sm bg-gray-50 rounded-lg px-4 py-2 inline-block">
              {t("orderNumber", { id: orderId.slice(0, 8) })}
            </p>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            {orderId && (
              <Link href={`/dashboard/orders/${orderId}`}>
                <Button>{t("viewOrder")}</Button>
              </Link>
            )}
            <Link href="/gallery">
              <Button variant="outline">{t("continueBrowsing")}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  const tCommon = useTranslations("common");

  return (
    <Suspense fallback={<div className="container-page max-w-lg text-center py-12">{tCommon("loading")}</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
