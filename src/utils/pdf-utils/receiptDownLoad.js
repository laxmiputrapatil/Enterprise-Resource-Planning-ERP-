import React from 'react';
import { createRoot } from 'react-dom/client';
import html2pdf from 'html2pdf.js';
import { hitApi } from 'src/api/apiCall';
import { numberToWord } from '../number-to-word/NumberToWords';
import ReceiptPDFTemplate from '../../components/apps/userprofile/admission/student-profile/student-fees/collect-fees/collect-fees-components/ReceiptPDFTemplate';

export async function downloadReceiptPDF(studentId, receiptNumber) {

  const fd = new FormData();
  fd.append('studentId', studentId);
  fd.append('receiptNumber', receiptNumber);

  const res = await hitApi(
    'studentAccounting/collect_fees',
    'printReceiptOfPayment',
    fd
  );

  if (!res.success) {
    console.error('Failed to fetch receipt data');
    return;
  }

  const branchData = res.branchDetails[0];
  const feeData = res.data;
  const studentData = res.student[0];

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-10000px';
  container.style.left = '-10000px';

  document.body.appendChild(container);

  const root = createRoot(container);

  root.render(
    <ReceiptPDFTemplate
      branchData={branchData}
      studentData={studentData}
      feeData={feeData}
      numberToWord={numberToWord}
      refCallback={(refEl) => {

        const opt = {
          margin: [10, 10, 10, 10],

          filename: `${studentData?.first_name || 'Student'}_Fee_Receipt.pdf`,

          image: {
            type: 'jpeg',
            quality: 1
          },

          html2canvas: {
            scale: 3,
            useCORS: true
          },

          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait'
          }
        };

        html2pdf()
          .set(opt)
          .from(refEl)
          .save()
          .then(() => {
            root.unmount();
            document.body.removeChild(container);
          });

      }}
    />
  );
}