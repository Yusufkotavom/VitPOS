import { localDb } from '@/services/local-db/client'
import { productRepository } from '@/services/local-db/repository'

/**
 * Hapus produk beserta baris inventory turunannya.
 * Riwayat transaksi (item penjualan/pembelian/retur, movement stok) tidak
 * disentuh karena menyimpan snapshot nama produknya sendiri.
 */
export async function removeProduct(productId: string, tenantId?: string): Promise<void> {
  const product = await localDb.products.get(productId)
  const tid = tenantId ?? product?.tenantId

  await productRepository.remove(productId, tenantId)

  if (!tid) return

  const prefix = `${tid}_${productId}_`
  const inventoryRows = await localDb.inventory
    .where('tenantId')
    .equals(tid)
    .filter((row) => row.id.startsWith(prefix))
    .toArray()

  // Delete satu per satu agar event live-query tetap terpicu.
  for (const row of inventoryRows) {
    await localDb.inventory.delete(row.id)
  }
}
