/**
 * Utility to export attendance data
 */

export const exportToCSV = (data, filename) => {
    const headers = ['Date', 'Student', 'Subject', 'Status'];
    const csvRows = [
        headers.join(','),
        ...data.map(row => [
            row.date,
            `"${row.student_name}"`,
            `"${row.subject_name}"`,
            row.status
        ].join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

export const exportToPDF = (data, filename) => {
    // In a real app, use jspdf or a backend endpoint
    // For this demo, we'll alert and log
    console.log('Exporting to PDF:', data);
    alert('Exporting to PDF feature is being generated. This typically requires a backend PDF generator or a library like jsPDF.');
};
