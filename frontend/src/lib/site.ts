// ข้อมูลบริษัท (ตัวอย่าง/สมมติ) ใช้ร่วมกันทั้ง header, footer, contact
export const site = {
  name: 'KlangPro',
  nameTh: 'คลังโปร',
  legalName: 'บริษัท คลังโปร ซัพพลาย จำกัด (ตัวอย่าง)',
  tagline: 'โซลูชันโลจิสติกส์และคลังสินค้า ครบจบในที่เดียว',
  founded: 2005,
  phone: '02-000-0000',
  hotline: ['080-000-0001', '080-000-0002'],
  email: 'sales@klangpro.example',
  line: '@klangpro',
  address: '99/9 ถนนตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพฯ 10000',
  hours: 'จันทร์ - ศุกร์ 08:30 - 17:30 น.',
  warehouses: [
    { name: 'คลังสินค้าบางนา', address: 'ถนนบางนา-ตราด กม.20 จ.สมุทรปราการ' },
    { name: 'คลังสินค้าลำลูกกา', address: 'ถนนลำลูกกา คลอง 6 จ.ปทุมธานี' },
  ],
}

export const yearsOfExperience = () => new Date().getFullYear() - site.founded
