/**
 * utils/format.js — helpers định dạng dữ liệu hiển thị.
 */

/**
 * Format số tiền VNĐ.
 * @param {number} amount
 * @returns {string}  "50.000 ₫"
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format timestamp thành "HH:mm:ss DD/MM/YYYY"
 * @param {Date|string|number} date
 * @returns {string}
 */
export function formatDateTime(date) {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'medium',
    hour12: false,
  }).format(new Date(date))
}

/**
 * Che số điện thoại: 0901***789
 * @param {string} phone
 * @returns {string}
 */
export function maskPhone(phone) {
  if (!phone || phone.length < 6) return phone
  return phone.slice(0, 4) + '***' + phone.slice(-3)
}

/**
 * Rút gọn chuỗi dài.
 * @param {string} str
 * @param {number} maxLen
 */
export function truncate(str, maxLen = 30) {
  if (!str) return ''
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str
}
