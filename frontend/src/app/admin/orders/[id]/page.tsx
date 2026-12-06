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
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { ordersAPI } from "@/services/orders.service";
import { useFormat } from "@/i18n/useFormat";
import type { Order, OrderStatus } from "@/types";

type TransitionTarget = Exclude<OrderStatus, "PENDING">;

/** Allowed next statuses per current status. Labels live under "admin.orderDetail.transitions". */
const TRANSITIONS: Partial<Record<OrderStatus, TransitionTarget[]>> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["PRINTING", "CANCELLED"],
  PRINTING: ["FINISHED", "CANCELLED"],
  FINISHED: ["SHIPPED"],
  SHIPPED: ["COMPLETED"],
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("admin.orderDetail");
  const tQuality = useTranslations("quality");
  const format = useFormat();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [nextStatus, setNextStatus] = useState("");

  useEffect(() => {
    ordersAPI.getById(id).then((res) => {
      if (res.data) {
        setOrder(res.data);
        const transitions = TRANSITIONS[res.data.status];
        if (transitions?.length) setNextStatus(transitions[0]);
      }
    }).catch(console.error).finally(() => setIsLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!nextStatus) return;
    setIsUpdating(true);
    try {
      const res = await ordersAPI.updateStatus(id, nextStatus);
      if (res.data) {
        setOrder(res.data);
        const transitions = TRANSITIONS[res.data.status];
        if (transitions?.length) setNextStatus(transitions[0]);
        else setNextStatus("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <Skeleton className="h-8 w-64 mb-8" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">{t("notFound")}</h1>
        <Link href="/admin/orders"><Button className="mt-4">{t("backToOrders")}</Button></Link>
      </div>
    );
  }

  const transitionOptions = (TRANSITIONS[order.status] ?? []).map((value) => ({
    value,
    label: t(`transitions.${value}`),
  }));

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={t("title", { id: order.id.slice(0, 8) })}
        description={t("customerLine", {
          name: order.user?.name ?? "",
          email: order.user?.email ?? "",
          date: format.dateTime(order.createdAt),
        })}
      />

      {/* Status */}
      <Card className="mb-6">
        <CardContent className="py-6">
          <OrderStatusTracker currentStatus={order.status} />
        </CardContent>
      </Card>

      {/* Status Update */}
      {transitionOptions.length > 0 && (
        <Card className="mb-6">
          <CardContent className="flex items-center gap-4">
            <Select
              options={transitionOptions}
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="w-48"
              aria-label={t("nextStatus")}
            />
            <Button onClick={handleUpdateStatus} isLoading={isUpdating}>
              {t("updateStatus")}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Items */}
      <Card className="mb-6">
        <CardContent>
          <h3 className="text-lg font-semibold mb-4">{t("items")}</h3>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3 border-b last:border-0">
              <div className="w-10 h-10 rounded" style={{ backgroundColor: item.colorHex }} />
              <div className="flex-1">
                <p className="font-medium">{item.model?.name || t("modelFallback")}</p>
                <p className="text-xs text-gray-500">
                  {item.material?.name} &middot; {tQuality(`${item.quality}.label`)} &middot; {item.infillPercent}% &middot; x{item.quantity}
                </p>
              </div>
              <p className="font-medium">{format.currency(item.totalPrice)}</p>
            </div>
          ))}
          <div className="flex justify-between pt-4 text-lg font-bold">
            <span>{t("total")}</span>
            <span className="text-brand-600">{format.currency(order.totalAmount)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
