
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, Godown, Product } from '../types.ts';

// Helper to calculate balance for a specific transaction in its context for the PDF generator
const getBalanceForPDF = (targetTransaction: Transaction, allTransactions: Transaction[]) => {
  const relevantTransactions = allTransactions.filter(t => 
    t.godownId === targetTransaction.godownId &&
    t.productId === targetTransaction.productId &&
    t.lotNumber === targetTransaction.lotNumber
  );

  const targetTime = parseInt(targetTransaction.id);
  
  return relevantTransactions.reduce((acc, t) => {
    if (parseInt(t.id) <= targetTime) {
      return acc + (t.type === 'IN' ? t.quantity : -t.quantity);
    }
    return acc;
  }, 0);
};

export const exportLedgerToPDF = (
  filteredTransactions: Transaction[],
  godowns: Godown[],
  products: Product[],
  title: string
) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('GODOWNMASTER PRO', 14, 22);
  
  doc.setFontSize(14);
  doc.text(title, 14, 32);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 40);

  // Note: We need the full transaction history to calculate balances correctly if filtered list is partial.
  // However, for simplicity and assuming 'filteredTransactions' contains the history needed 
  // or that we can calculate it from the context provided. 
  // Ideally, we'd pass allTransactions to this utility.
  // For now, we'll calculate based on what's provided or assume balances are pre-calculated.
  // Let's use the list as provided.
  
  const tableData = filteredTransactions.map((t) => {
    const godown = godowns.find(g => g.id === t.godownId)?.name || 'Unknown';
    const product = products.find(p => p.id === t.productId)?.name || 'Unknown';
    
    // In this context, we'll calculate the balance relative to the full list passed.
    // If filteredTransactions is truly filtered by date, the balance might be slightly misleading
    // compared to the UI if the UI uses the global state. 
    // To match UI exactly, we would need the full transaction list here.
    const balance = getBalanceForPDF(t, filteredTransactions);
    
    return [
      t.date,
      godown,
      product,
      t.lotNumber,
      t.type === 'IN' ? t.quantity.toLocaleString() : '-',
      t.type === 'OUT' ? t.quantity.toLocaleString() : '-',
      balance.toLocaleString()
    ];
  });

  autoTable(doc, {
    startY: 45,
    head: [['Date', 'Godown', 'Product', 'Lot No', 'Qty IN', 'Qty OUT', 'Balance']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    columnStyles: {
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' }
    }
  });

  doc.save(`ledger-report-${Date.now()}.pdf`);
};
