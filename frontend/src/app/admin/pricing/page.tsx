"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { pricingAPI } from "@/services/pricing.service";
import type { PricingRule } from "@/types";

export default function AdminPricingPage() {
  const t = useTranslations("admin.pricing");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", machineCostPerHour: "", markupPercent: "", minimumPrice: "" });
  const [isSaving, setIsSaving] = useState(false);

  const loadRules = () => {
    setIsLoading(true);
    pricingAPI.getRules().then((res) => {
      setRules(res.data || []);
    }).catch(console.error).finally(() => setIsLoading(false));
  };

  useEffect(() => { loadRules(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: "", machineCostPerHour: "5", markupPercent: "30", minimumPrice: "5" });
    setShowModal(true);
  };

  const openEdit = (rule: PricingRule) => {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      machineCostPerHour: String(rule.machineCostPerHour),
      markupPercent: String(rule.markupPercent),
      minimumPrice: String(rule.minimumPrice),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = {
        name: form.name,
        machineCostPerHour: Number(form.machineCostPerHour),
        markupPercent: Number(form.markupPercent),
        minimumPrice: Number(form.minimumPrice),
      };
      if (editingId) {
        await pricingAPI.updateRule(editingId, data);
      } else {
        await pricingAPI.createRule(data);
      }
      setShowModal(false);
      loadRules();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("deleteConfirm"))) return;
    await pricingAPI.deleteRule(id);
    loadRules();
  };

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={<Button onClick={openCreate}>{t("add")}</Button>}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{rule.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${rule.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {rule.isActive ? tAdmin("active") : tAdmin("inactive")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {t("machine", { cost: rule.machineCostPerHour })} &middot;{" "}
                    {t("markup", { percent: rule.markupPercent })} &middot;{" "}
                    {t("minimum", { price: rule.minimumPrice })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(rule)}>{tCommon("edit")}</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(rule.id)}>{tCommon("delete")}</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? t("editTitle") : t("addTitle")}>
        <div className="space-y-4">
          <Input label={t("fields.ruleName")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label={t("fields.machineCost")} type="number" step="0.5" value={form.machineCostPerHour} onChange={(e) => setForm({ ...form, machineCostPerHour: e.target.value })} required />
          <Input label={t("fields.markup")} type="number" step="1" value={form.markupPercent} onChange={(e) => setForm({ ...form, markupPercent: e.target.value })} required />
          <Input label={t("fields.minimumPrice")} type="number" step="0.5" value={form.minimumPrice} onChange={(e) => setForm({ ...form, minimumPrice: e.target.value })} required />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowModal(false)}>{tCommon("cancel")}</Button>
            <Button onClick={handleSave} isLoading={isSaving}>{editingId ? tAdmin("update") : tAdmin("create")}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
