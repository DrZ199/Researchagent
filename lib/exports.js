import PDFDocument from 'pdfkit';

export function generateMarkdown(session, sources, findings) {
  let markdown = `# ${session.title}\n\n`;
  markdown += `## Research Objective\n${session.objective}\n\n`;

  if (findings && findings.length > 0) {
    markdown += `## TL;DR\n`;
    markdown += `[3-sentence summary of main findings]\n\n`;

    markdown += `## Findings\n`;
    findings.forEach((finding, idx) => {
      markdown += `${idx + 1}. **${finding.statement}** (Confidence: ${finding.confidence})\n`;

      if (finding.evidence && finding.evidence.length > 0) {
        finding.evidence.forEach(ev => {
          const sourceTitle = ev.sources?.title || 'Unknown';
          markdown += `   - "${ev.quote}" (${sourceTitle}, ${ev.location})\n`;
        });
      }
      markdown += `\n`;
    });
  }

  if (sources && sources.length > 0) {
    markdown += `## Sources\n`;
    sources.forEach(source => {
      markdown += `- ${source.title} (${source.type})`;
      if (source.url) {
        markdown += ` - ${source.url}`;
      }
      markdown += `\n`;
    });
    markdown += `\n`;
  }

  markdown += `## Next Steps\n`;
  markdown += `[Generated recommendations for continuing this research]\n`;

  return markdown;
}

export function generateCSV(findings) {
  let csv = 'Finding,Confidence,Evidence,Source,Location\n';

  findings.forEach(finding => {
    if (finding.evidence && finding.evidence.length > 0) {
      finding.evidence.forEach(ev => {
        const sourceTitle = ev.sources?.title || 'Unknown';
        const row = [
          `"${finding.statement.replace(/"/g, '""')}"`,
          finding.confidence,
          `"${ev.quote.replace(/"/g, '""')}"`,
          `"${sourceTitle.replace(/"/g, '""')}"`,
          ev.location
        ].join(',');
        csv += row + '\n';
      });
    } else {
      const row = [
        `"${finding.statement.replace(/"/g, '""')}"`,
        finding.confidence,
        '',
        '',
        ''
      ].join(',');
      csv += row + '\n';
    }
  });

  return csv;
}

export function generateBibTeX(sources) {
  let bibtex = '';

  sources.forEach((source, idx) => {
    const id = `source_${idx + 1}`;
    bibtex += `@article{${id},\n`;
    bibtex += `  title={${source.title}},\n`;

    if (source.authors) {
      bibtex += `  author={${source.authors}},\n`;
    }

    if (source.publication_date) {
      const year = new Date(source.publication_date).getFullYear();
      bibtex += `  year={${year}},\n`;
    }

    if (source.url) {
      bibtex += `  url={${source.url}},\n`;
    }

    bibtex += `}\n\n`;
  });

  return bibtex;
}

export async function generatePDF(session, sources, findings) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(buffers);
      resolve(pdfBuffer);
    });
    doc.on('error', reject);

    doc.fontSize(20).text(session.title, { align: 'center' });
    doc.moveDown();

    doc.fontSize(14).text('Research Objective', { underline: true });
    doc.fontSize(12).text(session.objective);
    doc.moveDown();

    if (findings && findings.length > 0) {
      doc.fontSize(14).text('Findings', { underline: true });
      findings.forEach((finding, idx) => {
        doc.fontSize(12).text(`${idx + 1}. ${finding.statement} (Confidence: ${finding.confidence})`);

        if (finding.evidence && finding.evidence.length > 0) {
          finding.evidence.forEach(ev => {
            const sourceTitle = ev.sources?.title || 'Unknown';
            doc.fontSize(10).text(`   - "${ev.quote}" (${sourceTitle}, ${ev.location})`);
          });
        }
        doc.moveDown(0.5);
      });
    }

    if (sources && sources.length > 0) {
      doc.fontSize(14).text('Sources', { underline: true });
      sources.forEach(source => {
        doc.fontSize(10).text(`- ${source.title} (${source.type})`);
      });
    }

    doc.end();
  });
}
