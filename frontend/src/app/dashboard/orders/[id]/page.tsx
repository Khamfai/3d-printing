"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrderStatusTracker } from "@/components/order/OrderStatusTracker";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ordersAPI } from "@/services/orders.service";
import { useFormat } from "@/i18n/useFormat";
import type { Order } from "@/types";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("dashboard.orderDetail");
  const tQuality = useTranslations("quality");
  const format = useFormat();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    ordersAPI.getById(id).then((res) => {
      if (res.data) setOrder(res.data);
    }).catch(console.error).finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="container-page">
        <Skeleton className="h-8 w-64 mb-8" />
        <Skeleton className="h-16 w-full mb-8 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page text-center py-20">
        <h1 className="text-2xl font-bold text-gray-900">{t("notFound")}</h1>
        <Link href="/dashboard/orders"><Button className="mt-4">{t("backToOrders")}</Button></Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-4xl">
      <PageHeader
        title={t("title", { id: order.id.slice(0, 8) })}
        description={t("placedOn", { date: format.dateTime(order.createdAt) })}
      />

      {/* Status Tracker */}
      <Card className="mb-8">
        <CardContent className="py-6">
          <OrderStatusTracker currentStatus={order.status} />
        </CardContent>
      </Card>

      {/* Items */}
      <Card className="mb-6">
        <CardContent>
          <h3 className="text-lg font-semibold mb-4">{t("items")}</h3>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-4 border-b last:border-0">
              <div className="w-12 h-12 rounded-lg shrink-0" style={{ backgroundColor: item.colorHex }} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{item.model?.name || t("modelFallback")}</p>
                <p className="text-xs text-gray-500">
                  {item.material?.name} &middot; {tQuality(`${item.quality}.label`)} &middot; {t("infill", { percent: item.infillPercent })} &middot; {t("quantity", { quantity: item.quantity })}
                </p>
              </div>
              <p className="font-medium">{format.currency(item.totalPrice)}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">{t("status")}</p>
              <Badge status={order.status} className="mt-1" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">{t("total")}</p>
              <p className="text-2xl font-bold text-brand-600">{format.currency(order.totalAmount)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
