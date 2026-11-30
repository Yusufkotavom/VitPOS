import { localDb } from '@/services/local-db/client'

export type DeleteGuardResult = {
  allowed: boolean
  reason?: string
  /** Non-blocking info: entity masih dipakai, tapi tetap boleh dihapus */
  warning?: string
}

/**
 * Cek apakah payment method bisa dihapus.
 * Tidak bisa jika sudah dipakai di tabel payments atau cash.
 */
export async function canDeletePaymentMethod(
  methodName: string,
  tenantId: string,
): Promise<DeleteGuardResult> {
  const paymentCount = await localDb.payments
    .where('method')
    .equals(methodName)
    .count()
  if (paymentCount > 0) {
    return {
      allowed: false,
      reason: `${paymentCount} pembayaran masih menggunakan metode ini`,
    }
  }

  const cashCount = await localDb.cash
    .where('[tenantId+account]')
    .equals([tenantId, methodName])
    .count()
  if (cashCount > 0) {
    return {
      allowed: false,
      reason: `${cashCount} transaksi kas masih menggunakan metode ini`,
    }
  }

  return { allowed: true }
}

/**
 * Cek apakah cash category bisa dihapus.
 * Tidak bisa jika sudah dipakai di tabel cash.
 */
export async function canDeleteCashCategory(
  categoryName: string,
  _tenantId: string,
): Promise<DeleteGuardResult> {
  const cashCount = await localDb.cash
    .where('category')
    .equals(categoryName)
    .count()
  if (cashCount > 0) {
    return {
      allowed: false,
      reason: `${cashCount} transaksi kas menggunakan kategori ini`,
    }
  }

  return { allowed: true }
}

export type ProductUsage = {
  sales: number
  purchases: number
  returns: number
  stockMovements: number
  productionBatches: number
  total: number
}

/**
 * Hitung seberapa sering produk dipakai di transaksi.
 * Item transaksi menyimpan snapshot nama, jadi riwayat tetap utuh walau
 * produknya dihapus — hitungan ini hanya untuk memberi peringatan.
 */
export async function getProductUsage(
  productId: string,
  tenantId: string,
): Promise<ProductUsage> {
  const sales = await localDb.salesOrderItems
    .where('productId')
    .equals(productId)
    .count()

  const purchases = await localDb.purchaseItems
    .where('productId')
    .equals(productId)
    .count()

  const returns = await localDb.returnItems
    .where('productId')
    .equals(productId)
    .count()

  const stockMovements = await localDb.stockMovements
    .where('[tenantId+productId]')
    .equals([tenantId, productId])
    .count()

  const productionBatches = await localDb.productionBatches
    .where('[tenantId+productId]')
    .equals([tenantId, productId])
    .count()

  return {
    sales,
    purchases,
    returns,
    stockMovements,
    productionBatches,
    total: sales + purchases + returns + stockMovements + productionBatches,
  }
}

/**
 * Produk selalu boleh dihapus. Riwayat transaksi menyimpan snapshot nama
 * produk sehingga tidak ikut rusak saat produk dihapus.
 * Jika produk pernah dipakai, kembalikan `warning` untuk ditampilkan ke user.
 */
export async function canDeleteProduct(
  productId: string,
  tenantId: string,
): Promise<DeleteGuardResult> {
  const usage = await getProductUsage(productId, tenantId)
  if (usage.total > 0) {
    return {
      allowed: true,
      warning: `Produk ini dipakai di ${usage.total} transaksi. Riwayat transaksi tetap tersimpan.`,
    }
  }

  return { allowed: true }
}
