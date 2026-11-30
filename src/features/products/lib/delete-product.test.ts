import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockProductRemove = vi.fn()
const mockInventoryRows = vi.fn<() => Promise<{ id: string }[]>>()

vi.mock('@/services/local-db/repository', () => ({
  productRepository: { remove: (...args: unknown[]) => mockProductRemove(...args) },
}))

vi.mock('@/services/local-db/client', () => ({
  localDb: {
    products: {
      get: vi.fn(async (id: string) => ({ id, tenantId: 'tenant-1' })),
    },
    inventory: {
      where: () => ({
        equals: () => ({
          filter: () => ({
            toArray: () => mockInventoryRows(),
          }),
        }),
      }),
      delete: vi.fn(),
    },
  },
}))

describe('removeProduct', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockProductRemove.mockResolvedValue(undefined)
    mockInventoryRows.mockResolvedValue([])
  })

  it('removes the product through the repository', async () => {
    const { removeProduct } = await import('./delete-product')
    await removeProduct('prod-1', 'tenant-1')
    expect(mockProductRemove).toHaveBeenCalledWith('prod-1', 'tenant-1')
  })

  it('deletes derived inventory rows for the product', async () => {
    mockInventoryRows.mockResolvedValue([
      { id: 'tenant-1_prod-1_Gudang Utama' },
      { id: 'tenant-1_prod-1_Gudang Cabang' },
    ])
    const { removeProduct } = await import('./delete-product')
    await removeProduct('prod-1', 'tenant-1')

    const { localDb } = await import('@/services/local-db/client')
    expect(localDb.inventory.delete).toHaveBeenCalledWith('tenant-1_prod-1_Gudang Utama')
    expect(localDb.inventory.delete).toHaveBeenCalledWith('tenant-1_prod-1_Gudang Cabang')
  })
})
