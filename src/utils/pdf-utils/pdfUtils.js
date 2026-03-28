// src/utils/pdfUtils.js
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export const generateMarksCardPDF = async (element, filename = 'marks_card.pdf') => {
    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        scrollY: -window.scrollY,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
    pdf.save(filename);
};
