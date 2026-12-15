"use client";

import { useMemo, useState } from "react";
import type { Dictionary } from "@/i18n";
import { basePriceFor, calculateQuote, complexityMultiplier, urgencyMultiplier, type PricingSettingsLike } from "@/lib/pricing";
import { COMPLEXITIES, type Complexity } from "@/lib/academic";
import { saveQuotation } from "@/app/[lang]/admin/actions";

interface Props {
  lang: string;
  requestId: string;
  d: Dictionary;
  services: { id: string; label: string; pricingUnit: string; price: number | null; group: string }[];
  promotions: { id: string; label: string; type: string; value: number }[];
  settings: PricingSettingsLike & { currency: string; quoteValidityDays: number };
  deadline: string | null;
  defaultPages: number | null;
  defaultServiceId: string | null;
}

export default function QuoteBuilder(p: Props) {
  const t = p.d.admin.detail;
  const [serviceId, setServiceId] = useState(p.defaultServiceId ?? "");
  const [pages, setPages] = useState(p.defaultPages ? String(p.defaultPages) : "");
  const [complexity, setComplexity] = useState<Complexity>("MEDIUM");
  const [promotionId, setPromotionId] = useState("");
  const [extra, setExtra] = useState("");
  const [overrides, setOverrides] = useState<{ base?: string; cmul?: string; umul?: string }>({});
  const [title, setTitle] = useState("");

  const service = p.services.find((s) => s.id === serviceId) ?? null;
  const promotion = p.promotions.find((x) => x.id === promotionId) ?? null;

  const auto = useMemo(() => {
    const base = basePriceFor(service, Number(pages) || 0, p.settings);
    return {
      base,
      cmul: complexityMultiplier(complexity, p.settings),
      umul: urgencyMultiplier(p.deadline ? new Date(p.deadline) : null, p.settings),
    };
  }, [service, pages, complexity, p.settings, p.deadline]);

  const val = (o: string | undefined, a: number) => (o !== undefined && o !== "" && Number.isFinite(Number(o)) ? Number(o) : a);
  const calc = calculateQuote({
    basePrice: val(overrides.base, auto.base),
    complexityMul: val(overrides.cmul, auto.cmul),
    urgencyMul: val(overrides.umul, auto.umul),
    minimumPrice: p.settings.minimumPrice,
    promotion,
    extraDiscount: Number(extra) || 0,
  });
  const cur = p.settings.currency;

  return (
    <form action={saveQuotation} className="space-y-4">
      <input type="hidden" name="lang" value={p.lang} />
      <input type="hidden" name="id" value={p.requestId} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">{t.serviceItem}</label>
          <select
            name="serviceItemId"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="input"
          >
            <option value="">—</option>
            {Array.from(new Set(p.services.map((s) => s.group))).map((g) => (
              <optgroup key={g} label={g}>
                {p.services.filter((s) => s.group === g).map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">{t.customTitle}</label>
          <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={service?.label} className="input" />
        </div>
        <div>
          <label className="label">{t.pageCount}</label>
          <input name="pageCount" type="number" min={0} value={pages} onChange={(e) => setPages(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">{t.complexity}</label>
          <select name="complexity" value={complexity} onChange={(e) => setComplexity(e.target.value as Complexity)} className="input">
            {COMPLEXITIES.map((c) => <option key={c} value={c}>{p.d.complexity[c]}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t.basePrice} ({cur})</label>
          <input name="basePrice" type="number" step="0.01" min={0} placeholder={auto.base.toFixed(2)} value={overrides.base ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, base: e.target.value }))} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t.complexityMul}</label>
            <input name="complexityMul" type="number" step="0.01" min={0} placeholder={String(auto.cmul)} value={overrides.cmul ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, cmul: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="label">{t.urgencyMul}</label>
            <input name="urgencyMul" type="number" step="0.01" min={0} placeholder={String(auto.umul)} value={overrides.umul ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, umul: e.target.value }))} className="input" />
          </div>
        </div>
        <div>
          <label className="label">{t.promotion}</label>
          <select name="promotionId" value={promotionId} onChange={(e) => setPromotionId(e.target.value)} className="input">
            <option value="">{t.noPromotion}</option>
            {p.promotions.map((x) => (
              <option key={x.id} value={x.id}>{x.label} ({x.type === "FIXED" ? `${x.value} ${cur}` : `${x.value}%`})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t.extraDiscount} ({cur})</label>
          <input name="extraDiscount" type="number" step="0.01" min={0} value={extra} onChange={(e) => setExtra(e.target.value)} className="input" />
        </div>
      </div>

      <div className="rounded-xl bg-brand-50 p-4 text-sm">
        <div className="flex justify-between"><span>{t.suggested}</span><span dir="ltr">{calc.subtotal.toFixed(2)} {cur}</span></div>
        {calc.discount > 0 && <div className="flex justify-between text-emerald-700"><span>− {p.d.quote.discount}</span><span dir="ltr">{calc.discount.toFixed(2)} {cur}</span></div>}
        <div className="mt-1 flex justify-between text-base font-bold text-brand-800"><span>{p.d.quote.total}</span><span dir="ltr">{calc.total.toFixed(2)} {cur}</span></div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label">{t.finalTotal} ({cur})</label>
          <input name="total" type="number" step="0.01" min={0} placeholder={calc.total.toFixed(2)} className="input" />
        </div>
        <div>
          <label className="label">{t.validDays}</label>
          <input name="validDays" type="number" min={1} defaultValue={p.settings.quoteValidityDays} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">{t.quoteMessage}</label>
          <textarea name="message" rows={3} className="input" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button name="intent" value="draft" className="btn-ghost">{t.saveDraft}</button>
        <button name="intent" value="send" className="btn-primary">{t.saveAndSend}</button>
      </div>
    </form>
  );
}
