const assert = require('node:assert/strict')
const base = process.env.TEST_BASE_URL || 'http://localhost:3101'
async function main() {
  const statsResponse = await fetch(base + '/api/stats/public')
  assert.equal(statsResponse.status, 200)
  const { stats } = await statsResponse.json()
  for (const key of ['projects', 'clients', 'teamMembers', 'years']) {
    assert.ok(Number.isFinite(stats[key]) && stats[key] >= 0, `stats.${key} is a non-negative number`)
  }

  const contactResponse = await fetch(base + '/contact')
  assert.equal(contactResponse.status, 200)
  const contact = await contactResponse.text()
  for (const href of [
    'mailto:sadamarketingagency@gmail.com',
    'tel:+963982308012',
    'https://www.instagram.com/sada_marketing26?',
    'https://www.facebook.com/share/1CiEU44Lwf/',
    'https://www.tiktok.com/@sada_marketing26?',
  ]) {
    assert.ok(contact.includes('href="' + href), href)
  }
  for (const field of ['name', 'email', 'company', 'message']) {
    assert.ok(contact.includes('id="' + field + '"'), 'contact form field ' + field)
  }

  const servicesResponse = await fetch(base + '/services')
  assert.equal(servicesResponse.status, 200)
  const services = await servicesResponse.text()
  for (const text of [
    'خطوات تنفيذ المشروع',
    'اجتماع وفهم الاحتياج',
    'مناقشة الخطة وتحديد المطلوب',
    'الإنتاج والتنفيذ',
    'المراجعة والتسليم',
  ]) {
    assert.ok(services.includes(text), text)
  }

  for (const path of ['/logo-brand.svg', '/logo-white.svg', '/fonts/HacenSamra-Regular.ttf', '/fonts/thmanyahseriftext-Regular.woff2', '/fonts/thmanyahseriftext-Bold.woff2', '/fonts/thmanyahserifdisplay-Bold.woff2']) {
    const response = await fetch(base + path)
    assert.equal(response.status, 200, path)
    assert.ok((await response.arrayBuffer()).byteLength > 100, path)
  }
  console.log('Brand smoke passed: numeric stats, contact channels, form fields, service workflow and six identity assets.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
