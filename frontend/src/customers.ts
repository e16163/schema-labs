// Schema Labs customers (schemaLabsCustomers): shared by the pages and the demo API, matching CustomerController.

export type Customer = {
  customer_id: number
  userName: string
  name: string
  company_website: string
  requirements: string
  contactInfo: string
  app_category: string | null
  detailed_requirements: string | null
  notes: string | null
  status: string
  createddatetimestamp: string
  updated_date_timestamp: string
}
export const CUSTOMER_STATUSES = ['Pending', 'In Review', 'Qualified', 'Approved - 2-Week Build', 'Declined']

/** The userName's base: the name's letters and digits, accents removed, lowercase ("Trần Bảo" becomes "tranbao"). */
export function customerHandle(name: string): string {
  const plain = name.replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '')
  return plain.slice(0, 20) || 'customer'
}

/** The intake form's checks, shared with the page so it can show each field's message. Empty when the form is fine. */
export function intakeErrors(f: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {}
  const check = (field: string, max: number, message: string) => {
    const v = (f[field] ?? '').trim()
    if (!v) errors[field] = message
    else if (v.length > max) errors[field] = `Keep this to ${max} characters.`
  }
  check('name', 150, 'Enter your name.')
  check('company_website', 255, 'Enter your company web site.')
  check('requirements', 10000, 'Enter a summary of your requirements.')
  check('contactInfo', 255, 'Enter your email or cell number.')
  if (!errors.company_website && !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(f.company_website.trim())) {
    errors.company_website = 'Enter a web site like example.com.'
  }
  const contact = (f.contactInfo ?? '').trim()
  if (!errors.contactInfo && !/[^\s@]+@[^\s@]+\.[^\s@]+/.test(contact) && contact.replace(/\D/g, '').length < 10) {
    errors.contactInfo = 'Enter an email address or a cell number with area code.'
  }
  return errors
}
