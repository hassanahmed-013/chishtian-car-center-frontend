import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const B = {
  name: 'Chishtian Car Center',
  tag:  'Your Trusted Automotive Partner',
  addr: 'Main Road, Chishtian, Punjab, Pakistan',
  tel:  '+92 300 1234567  |  +92 301 7654321',
  mail: 'info@chishtiancar.com',
  p: [30, 64, 175],   // primary blue
  a: [6, 182, 212],   // accent cyan
  d: [15, 23, 42],    // dark
  l: [248, 250, 252], // light gray
  g: [100, 116, 139], // mid gray
};

const fmt = (n) => Number(n || 0).toLocaleString('en-PK');
const ref = (pre, id) => `${pre}-${new Date().getFullYear()}-${String(id).slice(-6).toUpperCase()}`;

function header(doc, title, no, date) {
  doc.setFillColor(...B.p); doc.rect(0, 0, 210, 26, 'F');
  doc.setFillColor(...B.a); doc.rect(0, 22, 210, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(17);
  doc.text(B.name, 14, 11);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
  doc.text(B.tag, 14, 17);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text(title, 196, 10, { align: 'right' });
  doc.setFontSize(8); doc.setFont('helvetica', 'normal');
  doc.text(`Ref: ${no}`, 196, 16, { align: 'right' });
  doc.text(`Date: ${date}`, 196, 21, { align: 'right' });
  doc.setTextColor(0, 0, 0);
}

function footer(doc) {
  const y = 283;
  doc.setDrawColor(...B.a); doc.setLineWidth(0.5); doc.line(14, y, 196, y);
  doc.setFontSize(7); doc.setTextColor(...B.g); doc.setFont('helvetica', 'normal');
  doc.text(B.addr, 14, y + 4);
  doc.text(`${B.tel}  |  ${B.mail}`, 14, y + 8);
  doc.text('Computer-generated — verify with official stamp', 196, y + 4, { align: 'right' });
}

function bar(doc, text, y) {
  doc.setFillColor(...B.p); doc.roundedRect(14, y, 182, 7, 1, 1, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
  doc.text(text.toUpperCase(), 18, y + 4.8);
  doc.setTextColor(0, 0, 0);
  return y + 10;
}

function kv(doc, label, val, x, y, lw = 44) {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...B.g);
  doc.text(`${label}:`, x, y);
  doc.setFont('helvetica', 'normal'); doc.setTextColor(...B.d);
  doc.text(String(val || 'N/A'), x + lw, y);
}

function sigs(doc, y) {
  [{ label: "Customer Signature", x: 14 }, { label: "Sales Representative", x: 80 }, { label: "Authorized Signatory", x: 146 }]
    .forEach(({ label, x }) => {
      doc.setDrawColor(...B.g); doc.setLineWidth(0.3); doc.rect(x, y, 55, 18, 'S');
      doc.setFontSize(6.5); doc.setTextColor(...B.g); doc.setFont('helvetica', 'italic');
      doc.text('[ Digital Signature ]', x + 27.5, y + 9, { align: 'center' });
      doc.setDrawColor(...B.p); doc.setLineWidth(0.4); doc.line(x, y + 19, x + 55, y + 19);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(...B.d);
      doc.text(label, x + 27.5, y + 23, { align: 'center' });
    });
}

export function generateSalePDF(order) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const customer = order.customer || {};
  const car = order.car || {};
  const saleDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-PK', { day: '2-digit', month: 'long', year: 'numeric' });
  const invNo  = ref('INV', order._id);
  const gateNo = ref('GP',  order._id);
  const tax    = Math.round((order.totalAmount || 0) * 0.05);
  const base   = (order.totalAmount || 0) - tax;

  /* ── PAGE 1: SALES INVOICE ─────────────────────────────── */
  header(doc, 'SALES INVOICE', invNo, saleDate);
  let y = 34;

  y = bar(doc, 'Customer Information', y);
  kv(doc, 'Full Name', customer.name,           14, y + 5);
  kv(doc, 'CNIC / ID', customer.cnic || 'N/A',  14, y + 11);
  kv(doc, 'Phone',     customer.phone,           14, y + 17);
  kv(doc, 'Email',     customer.email,           14, y + 23);
  kv(doc, 'City',      customer.city,            14, y + 29);
  y += 36;

  y = bar(doc, 'Vehicle Details', y);
  kv(doc, 'Make / Brand', car.brand,                         14,  y + 5);
  kv(doc, 'Model',        car.model,                         14,  y + 11);
  kv(doc, 'Year',         car.year,                          14,  y + 17);
  kv(doc, 'Color',        car.color,                         14,  y + 23);
  kv(doc, 'Chassis No.',  car.chassisNumber || 'NOT PROVIDED',14,  y + 29);
  kv(doc, 'Engine No.',   car.engineNumber  || 'NOT PROVIDED',14,  y + 35);
  kv(doc, 'Transmission', car.transmission  || 'N/A',        110, y + 5);
  kv(doc, 'Fuel Type',    car.fuelType      || 'N/A',        110, y + 11);
  kv(doc, 'Mileage',      car.mileage ? `${fmt(car.mileage)} km` : '0 km', 110, y + 17);
  y += 44;

  y = bar(doc, 'Payment Summary', y);
  autoTable(doc, {
    startY: y,
    head: [['Description', 'Amount (PKR)']],
    body: [
      ['Vehicle Base Price',           `PKR ${fmt(base)}`],
      ['Registration / Documentation', 'Included'],
      ['Tax (5%)',                      `PKR ${fmt(tax)}`],
      [{ content: 'TOTAL SALE PRICE', styles: { fontStyle: 'bold', fillColor: B.l } },
       { content: `PKR ${fmt(order.totalAmount)}`, styles: { fontStyle: 'bold', fillColor: B.l, textColor: B.p } }],
    ],
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: B.p, textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 130 }, 1: { cellWidth: 52, halign: 'right' } },
    margin: { left: 14, right: 14 },
    theme: 'grid',
  });
  y = doc.lastAutoTable.finalY + 6;

  // Payment badges
  doc.setFillColor(...B.l); doc.roundedRect(14, y, 88, 10, 2, 2, 'F');
  doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...B.p);
  doc.text(`Payment: ${(order.paymentMethod || 'cash').replace('_', ' ').toUpperCase()}`, 18, y + 6.5);
  const paid = order.paymentStatus === 'paid';
  doc.setFillColor(paid ? 22 : 234, paid ? 163 : 179, paid ? 74 : 8);
  doc.roundedRect(108, y, 38, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text(paid ? 'PAID' : 'PENDING', 127, y + 6.5, { align: 'center' });
  doc.setTextColor(0, 0, 0);
  y += 16;

  if (order.notes) {
    doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...B.g);
    doc.text('Notes:', 14, y);
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...B.d);
    const nl = doc.splitTextToSize(order.notes, 170);
    doc.text(nl, 14, y + 5);
    y += 5 + nl.length * 4 + 4;
  }

  y = bar(doc, 'Terms & Conditions', y);
  y += 3;
  const terms = [
    '1. This invoice is valid only with the official stamp and authorized signature of Chishtian Car Center.',
    '2. The vehicle is sold as-is. Warranty terms are per the separate warranty agreement.',
    '3. Full payment must be received before vehicle delivery.',
    '4. The buyer is responsible for all registration, insurance, and transfer fees unless agreed otherwise.',
    '5. Disputes shall be resolved under the jurisdiction of Chishtian, Punjab, Pakistan.',
  ];
  doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...B.g);
  terms.forEach(t => { doc.text(t, 14, y); y += 5; });

  y += 5;
  sigs(doc, y);
  footer(doc);

  /* ── PAGE 2: GATE PASS ─────────────────────────────────── */
  doc.addPage();
  header(doc, 'VEHICLE GATE PASS', gateNo, saleDate);
  y = 34;

  // Warning banner
  doc.setFillColor(254, 243, 199); doc.setDrawColor(217, 119, 6); doc.setLineWidth(0.5);
  doc.roundedRect(14, y, 182, 10, 2, 2, 'FD');
  doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(146, 64, 14);
  doc.text('This Gate Pass authorizes release of the vehicle below from Chishtian Car Center premises.', 105, y + 6.5, { align: 'center' });
  doc.setTextColor(0, 0, 0);
  y += 14;

  autoTable(doc, {
    startY: y,
    body: [
      ['Gate Pass No.', gateNo,    'Invoice No.',  invNo],
      ['Issue Date',    saleDate,  'Valid Until',  `${saleDate} (Same Day)`],
      ['Issued By',     B.name,    'Authorized By','Sales Manager'],
    ],
    styles: { fontSize: 9, cellPadding: 3.5 },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 1: { cellWidth: 55 }, 2: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 3: { cellWidth: 47 } },
    margin: { left: 14, right: 14 }, theme: 'grid',
  });
  y = doc.lastAutoTable.finalY + 8;

  y = bar(doc, 'Vehicle Being Released', y);
  autoTable(doc, {
    startY: y,
    head: [['Field', 'Details', 'Field', 'Details']],
    body: [
      ['Make / Brand',    car.brand || 'N/A',                        'Model',      car.model || 'N/A'],
      ['Year',            String(car.year || 'N/A'),                  'Color',      car.color || 'N/A'],
      ['Chassis No.',     car.chassisNumber || 'NOT PROVIDED',        'Engine No.', car.engineNumber || 'NOT PROVIDED'],
      ['Transmission',    car.transmission  || 'N/A',                 'Fuel Type',  car.fuelType || 'N/A'],
      ['Mileage at Sale', car.mileage ? `${fmt(car.mileage)} km` : '0 km', 'Condition', 'As Inspected'],
    ],
    styles: { fontSize: 9, cellPadding: 3.5 },
    headStyles: { fillColor: B.p, textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 1: { cellWidth: 55 }, 2: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 3: { cellWidth: 47 } },
    margin: { left: 14, right: 14 }, theme: 'grid',
  });
  y = doc.lastAutoTable.finalY + 8;

  y = bar(doc, 'Authorized Recipient', y);
  autoTable(doc, {
    startY: y,
    body: [
      ['Full Name',   customer.name  || 'N/A', 'CNIC / ID',  customer.cnic  || 'N/A'],
      ['Phone',       customer.phone || 'N/A', 'City',       customer.city  || 'N/A'],
      ['Sale Amount', `PKR ${fmt(order.totalAmount)}`, 'Payment', (order.paymentMethod || 'cash').replace('_', ' ').toUpperCase()],
    ],
    styles: { fontSize: 9, cellPadding: 3.5 },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 1: { cellWidth: 55 }, 2: { fontStyle: 'bold', fillColor: B.l, cellWidth: 40 }, 3: { cellWidth: 47 } },
    margin: { left: 14, right: 14 }, theme: 'grid',
  });
  y = doc.lastAutoTable.finalY + 10;

  y = bar(doc, 'Security Checklist (Gate Officer)', y);
  y += 4;
  ['Invoice verified and matches vehicle details',
   'Payment confirmed by Finance Department',
   'Vehicle inspection completed — no damage noted',
   'All keys, documents, and accessories handed over',
   'Customer CNIC verified against records',
  ].forEach(c => {
    doc.setDrawColor(...B.p); doc.setLineWidth(0.3); doc.rect(14, y - 3.5, 4, 4, 'S');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...B.d);
    doc.text(c, 21, y);
    y += 7;
  });

  y += 4;
  sigs(doc, y);

  // Official stamp box
  doc.setDrawColor(...B.a); doc.setLineWidth(1);
  doc.roundedRect(140, y - 2, 56, 30, 3, 3, 'S');
  doc.setFontSize(7); doc.setTextColor(...B.g); doc.setFont('helvetica', 'italic');
  doc.text('OFFICIAL STAMP', 168, y + 10, { align: 'center' });
  doc.text(B.name, 168, y + 16, { align: 'center' });

  footer(doc);

  /* ── Save PDF ──────────────────────────────────────────── */
  const fname = `Sale_${invNo}_${(customer.name || 'Customer').replace(/\s+/g, '_')}.pdf`;
  doc.save(fname);
  return fname;
}
