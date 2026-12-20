import { FREE_SHIPPING_FROM, formatINR } from '../../utils/money'

export function Totals({ summary, shippingLabel = 'Standard delivery', hint = true }) {
  const left = FREE_SHIPPING_FROM - summary.subtotal
  return (
    <div>
      <dl className="space-y-3 text-[0.9375rem]">
        <div className="flex justify-between"><dt className="text-titanium">Subtotal</dt><dd className="price">{formatINR(summary.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-titanium">{shippingLabel}</dt><dd className="price">{summary.shipping ? formatINR(summary.shipping) : 'Free'}</dd></div>
        {summary.wrap > 0 && <div className="flex justify-between"><dt className="text-titanium">Gift packaging</dt><dd className="price">{formatINR(summary.wrap)}</dd></div>}
        <div className="flex items-baseline justify-between border-t border-line pt-4"><dt className="font-medium">Total</dt><dd className="price text-2xl">{formatINR(summary.total)}</dd></div>
      </dl>
      {hint && left > 0 && (
        <div className="mt-4">
          <div className="h-0.5 bg-line"><div className="h-full bg-cyan transition-[width] duration-500" style={{ width: `${(summary.subtotal / FREE_SHIPPING_FROM) * 100}%` }} /></div>
          <p className="mt-2 text-sm text-titanium">Add {formatINR(left)} for free standard delivery.</p>
        </div>
      )}
    </div>
  )
}
