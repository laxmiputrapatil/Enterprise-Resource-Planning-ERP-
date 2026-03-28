// components/ReceiptPrinter.jsx
import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import ReceiptPreview from './ReceiptPreview';

const ReceiptPrinter = ({ receiptData, onClose }) => {
  const printRef = useRef();

  useEffect(() => {
    setTimeout(() => {
      const printContent = printRef.current;
      const printWindow = window.open('', '', 'width=800,height=600');
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Receipt</title>
            <style>
              @page { size: A4; margin: 20mm; }
              body { font-family: Arial; }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();

      onClose(); // hide this component after printing
    }, 500);
  }, []);

  return (
    <div style={{ display: 'none' }}>
      <div ref={printRef}>
        <ReceiptPreview receiptData={receiptData} />
      </div>
    </div>
  );
};

export default ReceiptPrinter;
