export interface CsvColumn<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (row: T) => string | number | boolean | null | undefined;
}

export function exportToCsv<T extends Record<string, unknown>>(
  filename: string,
  data: T[],
  columns?: CsvColumn<T>[]
): void {
  if (!data || data.length === 0) return;

  let csvContent = '\uFEFF'; // UTF-8 BOM for Excel compatibility

  if (columns && columns.length > 0) {
    // Write headers
    const headers = columns.map((col) => `"${col.header.replace(/"/g, '""')}"`).join(',');
    csvContent += headers + '\r\n';

    // Write rows
    data.forEach((row) => {
      const line = columns
        .map((col) => {
          let val: unknown = '';
          if (col.cell) {
            val = col.cell(row);
          } else if (col.accessorKey) {
            val = row[col.accessorKey];
          }
          const strVal = val === null || val === undefined ? '' : String(val);
          return `"${strVal.replace(/"/g, '""')}"`;
        })
        .join(',');
      csvContent += line + '\r\n';
    });
  } else {
    // Fallback: Use object keys
    const keys = Object.keys(data[0]);
    const headers = keys.map((k) => `"${k.replace(/"/g, '""')}"`).join(',');
    csvContent += headers + '\r\n';

    data.forEach((row) => {
      const line = keys
        .map((k) => {
          const val = row[k];
          const strVal = val === null || val === undefined ? '' : String(val);
          return `"${strVal.replace(/"/g, '""')}"`;
        })
        .join(',');
      csvContent += line + '\r\n';
    });
  }

  // Create Blob and trigger browser download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const timestamp = new Date().toISOString().split('T')[0];
  const cleanFilename = `${filename.toLowerCase().replace(/\s+/g, '_')}_${timestamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', cleanFilename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
