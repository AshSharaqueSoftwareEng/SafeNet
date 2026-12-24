"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BarChart2,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  Pencil,
  RefreshCcw,
  Save,
  X,
  XCircle,
} from "lucide-react";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AdminSubscriptionPlansService,
  type SubscriptionPlan,
} from "@/services/admin-service/subscription-plans.service";

const editSchema = z.object({
  displayName: z
    .string()
    .min(1, "Display name is required")
    .max(100, "Must be at most 100 characters"),
  price: z
    .string()
    .regex(/^\d+$/, "Must be a non-negative whole number")
    .transform(Number),
});

type EditFormInput = z.input<typeof editSchema>;
type EditFormValues = z.output<typeof editSchema>;

function PlanCard({
  plan,
  onSaved,
}: {
  plan: SubscriptionPlan;
  onSaved: (updated: SubscriptionPlan) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isPro = plan.name === "pro";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EditFormInput, unknown, EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { displayName: plan.displayName, price: String(plan.price) },
  });

  const startEditing = () => {
    reset({ displayName: plan.displayName, price: String(plan.price) });
    setSubmitError(null);
    setSaved(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setSubmitError(null);
  };

  const onSubmit = async (values: EditFormValues) => {
    setSubmitError(null);
    const result = await AdminSubscriptionPlansService.update(plan.id, {
      displayName: values.displayName,
      price: values.price,
    });
    if ("error" in result) {
      setSubmitError(result.message);
      return;
    }
    onSaved(result.data);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const priceLabel = plan.price === 0 ? "Free" : `$${plan.price} / month`;

  return (
    <Card
      className={[
        "border-slate-800/80 bg-slate-950/70 backdrop-blur-sm",
        isPro ? "border-l-2 border-l-violet-500/70" : "",
      ].join(" ")}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 px-4 py-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-semibold text-slate-100">
              {plan.displayName}
            </CardTitle>
            <Badge
              className={
                isPro
                  ? "border border-violet-300/20 bg-violet-500/15 text-violet-100"
                  : "border border-slate-600/40 bg-slate-700/40 text-slate-300"
              }
            >
              {plan.name.toUpperCase()}
            </Badge>
            {saved && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <Check className="h-3 w-3" />
                Saved
              </span>
            )}
          </div>
          <CardDescription className="text-xs text-slate-400">
            {isPro ? "Paid tier with full feature access" : "Default tier for new organizations"}
          </CardDescription>
        </div>

        {!editing && (
          <Button
            size="sm"
            variant="ghost"
            onClick={startEditing}
            className="h-7 shrink-0 gap-1.5 border border-slate-700/60 bg-slate-900/60 px-2.5 text-slate-400 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </Button>
        )}
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0">
        {!editing ? (
          <div className="space-y-1.5">
            {/* Price row */}
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-400">Price</p>
              <p className="text-sm font-semibold text-slate-100">{priceLabel}</p>
            </div>

            {/* Analytics row */}
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-3.5 w-3.5 text-slate-500" />
                <p className="text-xs uppercase tracking-wide text-slate-400">Analytics</p>
              </div>
              {plan.hasAnalytics ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Enabled
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <XCircle className="h-3.5 w-3.5" />
                  Disabled
                </div>
              )}
            </div>

            {/* Reports row */}
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-slate-500" />
                <p className="text-xs uppercase tracking-wide text-slate-400">Reports</p>
              </div>
              {plan.hasReports ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Enabled
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <XCircle className="h-3.5 w-3.5" />
                  Disabled
                </div>
              )}
            </div>

            {/* Stripe price ID row */}
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-400">Stripe Price ID</p>
              {plan.stripePriceId ? (
                <code className="max-w-40 truncate rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-300">
                  {plan.stripePriceId}
                </code>
              ) : (
                <span className="text-xs text-slate-600">—</span>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-3">
            {submitError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                <p className="text-xs text-red-300">{submitError}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor={`displayName-${plan.id}`}
                className="text-xs uppercase tracking-wide text-slate-400"
              >
                Display Name <span className="text-red-400">*</span>
              </Label>
              <Input
                id={`displayName-${plan.id}`}
                placeholder="e.g. Free, Pro, Enterprise"
                {...register("displayName")}
                disabled={isSubmitting}
                className="border-slate-700/80 bg-slate-900/70 text-slate-100 placeholder:text-slate-600 focus-visible:ring-violet-500/50"
              />
              {errors.displayName && (
                <p className="text-xs text-red-400">{errors.displayName.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor={`price-${plan.id}`}
                className="text-xs uppercase tracking-wide text-slate-400"
              >
                Price — USD / month <span className="text-red-400">*</span>
              </Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                  $
                </span>
                <Input
                  id={`price-${plan.id}`}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  {...register("price")}
                  disabled={isSubmitting}
                  className="border-slate-700/80 bg-slate-900/70 pl-7 text-slate-100 placeholder:text-slate-600 focus-visible:ring-violet-500/50"
                />
              </div>
              {errors.price && (
                <p className="text-xs text-red-400">{errors.price.message}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800/60 pt-3">
              <Button
                type="button"
                variant="ghost"
                onClick={cancelEditing}
                disabled={isSubmitting}
                className="h-7 gap-1.5 border border-slate-700/60 bg-slate-900/60 px-2.5 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              >
                <X className="h-3 w-3" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="h-7 gap-1.5 bg-violet-600 px-3 text-white hover:bg-violet-500 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Save className="h-3 w-3" />
                )}
                {isSubmitting ? "Saving…" : "Save"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function SkeletonPlanCard() {
  return (
    <Card className="border-slate-800/80 bg-slate-950/70">
      <CardHeader className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
          <div className="h-4 w-12 animate-pulse rounded-full bg-slate-800" />
        </div>
        <div className="h-3 w-40 animate-pulse rounded bg-slate-800/60" />
      </CardHeader>
      <CardContent className="space-y-1.5 px-4 pb-4 pt-0">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
          >
            <div className="h-3 w-20 animate-pulse rounded bg-slate-700/60" />
            <div className="h-3 w-16 animate-pulse rounded bg-slate-700/50" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

const SubscriptionPlansPage = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    const result = await AdminSubscriptionPlansService.getAll();
    if ("error" in result) {
      setFetchError(result.message);
    } else {
      setPlans(result.data ?? []);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handlePlanSaved = (updated: SubscriptionPlan) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const paidCount = plans.filter((p) => p.price > 0).length;

  return (
    <AdminPageShell
      title="Subscription Plans"
      description="Update plan display names and monthly pricing."
      icon={<CreditCard className="h-4 w-4" />}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void load()}
          disabled={isLoading}
          className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
        >
          {isLoading ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCcw className="mr-1.5 h-3.5 w-3.5" />
          )}
          Refresh
        </Button>
      }
    >
      {/* KPI bar */}
      {!isLoading && !fetchError && plans.length > 0 && (
        <AdminKpiGrid
          items={[
            { label: "Total Plans", value: plans.length },
            { label: "Free", value: plans.length - paidCount },
            { label: "Paid", value: paidCount },
          ]}
        />
      )}

      {/* Error */}
      {fetchError && (
        <AdminStateCard
          tone="danger"
          title="Failed to load plans"
          description={fetchError}
          action={
            <Button
              variant="outline"
              size="sm"
              className="border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20"
              onClick={() => void load()}
            >
              <RefreshCcw className="mr-2 h-3.5 w-3.5" />
              Retry
            </Button>
          }
        />
      )}

      {/* Plan cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {isLoading
          ? [0, 1].map((i) => <SkeletonPlanCard key={i} />)
          : plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onSaved={handlePlanSaved} />
            ))}
      </div>

      {!isLoading && !fetchError && (
        <p className="text-[11px] text-slate-600">
          The internal plan key (free / pro) cannot be changed — it drives business logic and Stripe integration.
        </p>
      )}
    </AdminPageShell>
  );
};

export default SubscriptionPlansPage;
