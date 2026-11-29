import type { ServiceOrderStatus } from '@/services/local-db/schema'
import type { BusinessModeId, BusinessVerticalId } from '@/features/auth/data/business-playbooks'

export type IntakeFieldKey =
  | 'deviceType'
  | 'deviceBrand'
  | 'deviceModel'
  | 'deviceSerial'
  | 'accessories'
  | 'condition'
  | 'fileSource'
  | 'material'
  | 'finishing'
  | 'size'

export type IntakeField = {
  key: IntakeFieldKey
  label: string
  placeholder?: string
}

export const DEVICE_FIELD_KEYS = [
  'deviceType',
  'deviceBrand',
  'deviceModel',
  'deviceSerial',
  'accessories',
] as const

export function isDeviceIntakeField(key: string): boolean {
  return (DEVICE_FIELD_KEYS as readonly string[]).includes(key)
}

export type ServiceVerticalConfig = {
  id: string
  label: string
  /** Header for the customer/intake card, e.g. "Pelanggan & Perangkat" or "Pelanggan & Pesanan" */
  sectionCustomerLabel: string
  jobCategoryLabel: string
  jobCategoryPlaceholder: string
  /** Label for the main intake subject, e.g. "Perangkat" or "Item / Pesanan" */
  subjectLabel: string
  complaintLabel: string
  complaintPlaceholder: string
  diagnosisLabel: string
  accessoriesLabel: string
  technicianLabel: string
  technicianPlaceholder: string
  intakeFields: IntakeField[]
  quickServices: Array<{ label: string; complaint: string }>
  statusFlow: ServiceOrderStatus[]
  defaultWarrantyDays?: number
}

/**
 * Resolve a neutral summary/identity for an order intake, independent of vertical.
 * Device verticals use brand/model, printing uses production detail fields,
 * and everything else falls back to category/description.
 */
export function resolveJobSubject(
  source: {
    deviceBrand?: string
    deviceModel?: string
    jobCategory?: string
    description?: string
    details?: Record<string, string>
  },
  config?: ServiceVerticalConfig,
): string {
  const device = [source.deviceBrand, source.deviceModel].filter(Boolean).join(' ').trim()
  if (device) return device

  const detailValues = (config?.intakeFields ?? [])
    .filter((field) => !isDeviceIntakeField(field.key))
    .map((field) => source.details?.[field.key])
    .filter((value): value is string => Boolean(value && value.trim()))
  if (detailValues.length > 0) return detailValues.join(' · ')

  return source.jobCategory || source.description || ''
}

const deviceFields: IntakeField[] = [
  { key: 'deviceBrand', label: 'Merek', placeholder: 'Asus / HP / Epson' },
  { key: 'deviceModel', label: 'Model', placeholder: 'Acer Aspire 5 / L3210' },
  { key: 'deviceSerial', label: 'Serial / IMEI', placeholder: 'Opsional' },
  { key: 'accessories', label: 'Kelengkapan', placeholder: 'Charger, tas, kabel' },
]

const computerConfig: ServiceVerticalConfig = {
  id: 'service_computer',
  label: 'Servis Komputer & Laptop',
  sectionCustomerLabel: 'Pelanggan & Perangkat',
  jobCategoryLabel: 'Jenis perangkat',
  jobCategoryPlaceholder: 'Laptop / PC / Printer',
  subjectLabel: 'Perangkat',
  complaintLabel: 'Keluhan pelanggan',
  complaintPlaceholder: 'Contoh: laptop mati total setelah kena air',
  diagnosisLabel: 'Diagnosa teknisi',
  accessoriesLabel: 'Kelengkapan',
  technicianLabel: 'Teknisi',
  technicianPlaceholder: 'Nama teknisi (opsional)',
  intakeFields: deviceFields,
  quickServices: [
    { label: 'Instal Ulang OS', complaint: 'Install ulang OS + software standar' },
    { label: 'Deep Cleaning', complaint: 'Bersihkan debu + ganti thermal paste' },
    { label: 'Upgrade SSD', complaint: 'Upgrade storage ke SSD' },
    { label: 'Ganti LCD', complaint: 'LCD bergaris / pecah' },
    { label: 'Servis Printer', complaint: 'Printer head buntu / hasil bergaris' },
  ],
  statusFlow: ['Diterima', 'Menunggu Persetujuan', 'Dikerjakan', 'Selesai', 'Diambil', 'Garansi'],
  defaultWarrantyDays: 30,
}

const printingConfig: ServiceVerticalConfig = {
  id: 'printing',
  label: 'Percetakan & Digital Printing',
  sectionCustomerLabel: 'Pelanggan & Pesanan',
  jobCategoryLabel: 'Jenis pesanan',
  jobCategoryPlaceholder: 'Banner / Kartu nama / Jilid',
  subjectLabel: 'Item / Pesanan',
  complaintLabel: 'Spesifikasi pesanan',
  complaintPlaceholder: 'Banner flexi 280gr 3x1 m, finishing mata ayam',
  diagnosisLabel: 'Catatan produksi',
  accessoriesLabel: 'File & bahan',
  technicianLabel: 'Penanggung Jawab',
  technicianPlaceholder: 'Nama operator / PIC (opsional)',
  intakeFields: [
    { key: 'fileSource', label: 'Sumber file', placeholder: 'WhatsApp / Flashdisk / Email' },
    { key: 'material', label: 'Bahan', placeholder: 'Flexi 280gr / Art paper' },
    { key: 'size', label: 'Ukuran', placeholder: '3 x 1 meter' },
    { key: 'finishing', label: 'Finishing', placeholder: 'Mata ayam / laminasi' },
  ],
  quickServices: [
    { label: 'Banner per m²', complaint: 'Cetak banner flexi per meter persegi' },
    { label: 'Print A4 BW', complaint: 'Print hitam putih A4 per lembar' },
    { label: 'Cetak Kartu Nama', complaint: 'Kartu nama 1 box isi 100' },
    { label: 'Jilid Buku', complaint: 'Jilid spiral / lem panas' },
  ],
  statusFlow: ['Diterima', 'Menunggu Persetujuan', 'Dikerjakan', 'Selesai', 'Diambil', 'Garansi'],
  defaultWarrantyDays: 0,
}

const gadgetConfig: ServiceVerticalConfig = {
  id: 'service_gadget',
  label: 'Servis HP & Gadget',
  sectionCustomerLabel: 'Pelanggan & Perangkat',
  jobCategoryLabel: 'Jenis perangkat',
  jobCategoryPlaceholder: 'HP / Tablet / Aksesoris',
  subjectLabel: 'Perangkat',
  complaintLabel: 'Keluhan pelanggan',
  complaintPlaceholder: 'Contoh: layar pecah, baterai cepat habis',
  diagnosisLabel: 'Diagnosa teknisi',
  accessoriesLabel: 'Kelengkapan',
  technicianLabel: 'Teknisi',
  technicianPlaceholder: 'Nama teknisi (opsional)',
  intakeFields: deviceFields,
  quickServices: [
    { label: 'Ganti LCD', complaint: 'Layar pecah / touch tidak berfungsi' },
    { label: 'Ganti Baterai', complaint: 'Baterai cepat habis' },
    { label: 'Flash Software', complaint: 'Bootloop / lupa pola' },
    { label: 'Ganti Konektor', complaint: 'Tidak bisa charge' },
  ],
  statusFlow: ['Diterima', 'Menunggu Persetujuan', 'Dikerjakan', 'Selesai', 'Diambil', 'Garansi'],
  defaultWarrantyDays: 14,
}

const generalConfig: ServiceVerticalConfig = {
  id: 'general',
  label: 'Pekerjaan & Jasa Umum',
  sectionCustomerLabel: 'Pelanggan & Detail',
  jobCategoryLabel: 'Jenis pekerjaan',
  jobCategoryPlaceholder: 'Servis / Pesanan / Jasa',
  subjectLabel: 'Item / Pekerjaan',
  complaintLabel: 'Permintaan pelanggan',
  complaintPlaceholder: 'Jelaskan pekerjaan yang diminta',
  diagnosisLabel: 'Catatan pengerjaan',
  accessoriesLabel: 'Kelengkapan',
  technicianLabel: 'Petugas',
  technicianPlaceholder: 'Nama petugas (opsional)',
  intakeFields: [
    { key: 'deviceBrand', label: 'Item / perangkat', placeholder: 'Opsional' },
    { key: 'accessories', label: 'Kelengkapan', placeholder: 'Opsional' },
  ],
  quickServices: [],
  statusFlow: ['Diterima', 'Menunggu Persetujuan', 'Dikerjakan', 'Selesai', 'Diambil', 'Garansi'],
  defaultWarrantyDays: 0,
}

const configByVertical: Record<string, ServiceVerticalConfig> = {
  service_computer: computerConfig,
  atk_printing: printingConfig,
  service_gadget: gadgetConfig,
  general: generalConfig,
}

const configByMode: Record<string, ServiceVerticalConfig> = {
  computer_service_repair: computerConfig,
  computer_printer_combo: computerConfig,
  printing_only: printingConfig,
  atk_only: generalConfig,
  atk_printing_combo: printingConfig,
  hp_service_repair: gadgetConfig,
  hp_accessories_combo: gadgetConfig,
  general_standard: generalConfig,
}

export const SERVICE_VERTICALS: ServiceVerticalConfig[] = [
  computerConfig,
  printingConfig,
  gadgetConfig,
  generalConfig,
]

export function resolveServiceVertical(input: {
  verticalId?: BusinessVerticalId | string | null
  modeId?: BusinessModeId | string | null
}): ServiceVerticalConfig {
  const byMode = input.modeId ? configByMode[input.modeId] : undefined
  if (byMode) return byMode

  const byVertical = input.verticalId ? configByVertical[input.verticalId] : undefined
  return byVertical ?? generalConfig
}

export function getServiceVerticalById(id?: string | null): ServiceVerticalConfig {
  return (id ? configByVertical[id] : undefined) ?? generalConfig
}
