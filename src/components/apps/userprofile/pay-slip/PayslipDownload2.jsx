import React, { useRef } from 'react';
import { Button } from '@mui/material';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PayslipTemplate from './PayslipTemplate';

function PayslipDownload({ payslip }) {
  const componentRef = useRef();

  const handleDownload = async () => {
    const element = componentRef.current;

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Payslip_${payslip.employee_name}_${payslip.month}-${payslip.year}.pdf`);
  };

  return (
    <div>
      <Button variant="contained" onClick={handleDownload}>
        Download PDF
      </Button>

      <div ref={componentRef}>
        <PayslipTemplate payslip={payslip} />
      </div>
    </div>
  );
}

export default PayslipDownload;
