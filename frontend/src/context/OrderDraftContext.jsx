import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const INITIAL_ORDER_DRAFT = {
  productSearch: '',
  discountAmount: '0',
  discountType: 'Fixed amount',
  discountReason: '',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  customerAddress: '',
  customerCity: '',
  customerNotes: '',
  quantity: '1',
  unitPrice: '0',
  paymentMethod: 'Cash on Delivery',
  paymentStatus: 'Pending',
  shippingMethod: 'Standard',
  shippingStatus: 'Preparing',
  tags: '',
  note: '',
  subtotal: '0',
  coupon: '0',
  shippingFee: '0',
  vat: '0',
}

const OrderDraftContext = createContext(null)

export function OrderDraftProvider({ children }) {
  const [draft, setDraft] = useState(INITIAL_ORDER_DRAFT)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const setDraftField = useCallback((field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
    setHasUnsavedChanges(true)
  }, [])

  const resetDraft = useCallback(() => {
    setDraft(INITIAL_ORDER_DRAFT)
    setHasUnsavedChanges(false)
  }, [])

  const value = useMemo(
    () => ({
      draft,
      setDraft,
      setDraftField,
      resetDraft,
      hasUnsavedChanges,
      setHasUnsavedChanges,
    }),
    [draft, hasUnsavedChanges, resetDraft, setDraftField],
  )

  return <OrderDraftContext.Provider value={value}>{children}</OrderDraftContext.Provider>
}

export function useOrderDraft() {
  const context = useContext(OrderDraftContext)
  if (!context) {
    throw new Error('useOrderDraft must be used within OrderDraftProvider')
  }
  return context
}
