import React, { useState } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  Clock,
  Printer,
  FileSpreadsheet,
  Building2,
  TrendingUp,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Project } from '../types';

interface ReportsProps {
  projects: Project[];
}

interface GeneratedReport {
  id: string;
  name: string;
  type: string;
  date: string;
  projectName: string;
  status: 'Ready' | 'Processing';
  fileSize: string;
}

const Reports: React.FC<ReportsProps> = ({ projects }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [reportType, setReportType] = useState<string>('Comprehensive Executive Audit');
  const [startDate, setStartDate] = useState<string>('2024-01-01');
  const [endDate, setEndDate] = useState<string>('2025-12-31');
  const [activeReportPreview, setActiveReportPreview] = useState<boolean>(true);
  const [pdfGenerating, setPdfGenerating] = useState<boolean>(false);

  // Pre-populated sample archives
  const [reportArchive] = useState<GeneratedReport[]>([
    {
      id: 'rep-01',
      name: 'Q3-2024 State Infrastructure Risk Evaluation',
      type: 'Executive Risk Audit',
      date: '2026-11-01',
      projectName: 'All State Projects',
      status: 'Ready',
      fileSize: '2.4 MB',
    },
    {
      id: 'rep-02',
      name: 'Indore-Bhopal Highway Structural Variance Memo',
      type: 'Project Delay Assessment',
      date: '2026-10-25',
      projectName: 'Indore–Bhopal Highway Expansion',
      status: 'Ready',
      fileSize: '1.1 MB',
    },
    {
      id: 'rep-03',
      name: 'Narmada Bridge Steel Price Fluctuation Impact',
      type: 'Financial & Escalation Audit',
      date: '2026-10-18',
      projectName: 'Narmada River Bridge Development',
      status: 'Ready',
      fileSize: '840 KB',
    },
    {
      id: 'rep-04',
      name: 'Ujjain Rail Electrification Workforce Analysis',
      type: 'Human Resource Diagnostic',
      date: '2026-10-10',
      projectName: 'Ujjain Railway Infrastructure Development',
      status: 'Ready',
      fileSize: '1.6 MB',
    },
    {
      id: 'rep-05',
      name: 'Smart Road IoT Sensor Deployment Handover Log',
      type: 'Milestone Verification',
      date: '2026-09-30',
      projectName: 'Bhopal Smart Road Project',
      status: 'Ready',
      fileSize: '620 KB',
    },
  ]);

  const targetProjects =
    selectedProjectId === 'all'
      ? projects
      : projects.filter((p) => p.id === selectedProjectId);

  const totalBudget = targetProjects.reduce((acc, p) => acc + p.budget, 0);
  const totalSpend = targetProjects.reduce((acc, p) => acc + p.expenditure, 0);
  const totalPredicted = targetProjects.reduce((acc, p) => acc + p.predictedFinalCost, 0);
  const avgProgress = Math.round(
    targetProjects.reduce((acc, p) => acc + p.progress, 0) / (targetProjects.length || 1)
  );

  const reportRows = (items: Project[]) => [
    ['Project ID','Project Name','Location','Category','Budget (Cr)','Expenditure (Cr)',
     'Planned Progress %','Actual Progress %','Variance (points)','Risk Level','Risk Score',
     'Status','Estimated Delay (days)','Estimated Final Cost (Cr)','Project Manager','Monitoring Officer'],
    ...items.map(p => [p.projectId,p.name,p.location,p.category,p.budget,p.expenditure,
      p.plannedProgress ?? '',p.actualProgress ?? p.progress,p.progressVariance ?? '',
      p.riskLevel,p.riskScore,p.status,p.predictedDelay,p.predictedFinalCost,p.projectManager,
      p.monitoringOfficerName || 'Unassigned'])
  ];
  const handleDownloadCSV = (project?: Project) => {
    const items = project ? [project] : targetProjects;
    if (!items.length) return;
    const escape = (v: string | number) => '"' + String(v).replace(/"/g,'""') + '"';
    const csv = '\ufeff' + reportRows(items).map(row => row.map(escape).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'InfraVision_' + (project?.projectId || (selectedProjectId === 'all' ? 'All_Projects' : selectedProjectId)).replace(/[^a-zA-Z0-9_-]/g,'_') + '_' + new Date().toISOString().slice(0,10) + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const printProject = (project: Project) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    if (!doc || !frame.contentWindow) { frame.remove(); return; }
    const heading = doc.createElement('h1');
    heading.textContent = project.name + ' — Project Report';
    doc.body.appendChild(heading);
    const table = doc.createElement('table');
    const [headers, row] = reportRows([project]);
    headers.forEach((h,i) => {
      const tr=doc.createElement('tr'), th=doc.createElement('th'), td=doc.createElement('td');
      th.textContent=String(h); td.textContent=String(row[i]); tr.append(th,td); table.appendChild(tr);
    });
    doc.body.appendChild(table);
    const style=doc.createElement('style');
    style.textContent='body{font:14px Arial;padding:24px}th,td{text-align:left;border-bottom:1px solid #ccc;padding:8px}table{border-collapse:collapse;width:100%}';
    doc.head.appendChild(style);
    frame.contentWindow.focus();
    frame.contentWindow.print();
    window.setTimeout(()=>frame.remove(), 60000);
  };

  // Simulated PDF generation / printable trigger
  const handlePrintOrPDF = () => {
    setPdfGenerating(true);
    setTimeout(() => {
      setPdfGenerating(false);
      window.print();
    }, 600);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px' }}>
          Reports &amp; Executive Documentation
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
          Generate standardized government compliance briefs, project variance audits, and downloadable data exports.
        </p>
      </div>

      {/* Generator Control Toolbar */}
      <div className="card mb-24" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} color="var(--primary-green)" />
            Configure Report Parameters
          </div>
          <span className="badge badge-success">Automated Audit Suite</span>
        </div>
        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 16,
            }}
          >
            {/* Project Select */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Scope of Analysis</label>
              <select
                className="form-input form-select"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
              >
                <option value="all">All Infrastructure Projects (Consolidated)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Report Type */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Report Template</label>
              <select
                className="form-input form-select"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option value="Comprehensive Executive Audit">Comprehensive Executive Audit</option>
                <option value="Financial & Cost Overrun Audit">Financial &amp; Cost Overrun Audit</option>
                <option value="AI Predictive Delay Diagnostic">AI Predictive Delay Diagnostic</option>
                <option value="Contractor Compliance & Milestone Log">Contractor Compliance &amp; Milestone Log</option>
              </select>
            </div>

            {/* Date Range Start */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">From Date</label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            {/* Date Range End */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">To Date</label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 8 }}>
            <button
              className="btn btn-primary"
              onClick={() => setActiveReportPreview(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <FileText size={16} />
              Generate Report View
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => handleDownloadCSV()}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <FileSpreadsheet size={16} color="var(--primary-green)" />
              Export Data (CSV)
            </button>

            <button
              className="btn btn-secondary"
              onClick={handlePrintOrPDF}
              disabled={pdfGenerating}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Printer size={16} />
              {pdfGenerating ? 'Preparing Document...' : 'Print / Export PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* Live Generated Document Preview */}
      {activeReportPreview && (
        <div
          className="card mb-24"
          style={{
            marginBottom: 24,
            borderColor: 'var(--border-grey)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* Document Header */}
          <div
            style={{
              padding: '24px 28px',
              borderBottom: '2px solid var(--border-grey)',
              background: 'linear-gradient(to right, #F7F9F7, #FFFFFF)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Building2 size={20} color="var(--primary-green)" />
                <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.5px', color: 'var(--primary-green)' }}>
                  INFRAVISION AI &bull; STATE INFRASTRUCTURE MONITORING DIRECTORY
                </span>
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-dark)', marginTop: 2 }}>
                {reportType}
              </h3>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                Generated on: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} &bull; Window: {startDate} to {endDate}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-success" style={{ fontSize: 11.5 }}>
                Official State Record
              </span>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Doc ID: INFRA-{Date.now().toString().slice(-6)}
              </div>
            </div>
          </div>

          {/* Document Body */}
          <div style={{ padding: '24px 28px' }}>
            {/* Executive Highlights Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 14,
                marginBottom: 24,
              }}
            >
              <div style={{ padding: 14, background: 'var(--light-grey)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>PROJECTS AUDITED</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-dark)', marginTop: 2 }}>
                  {targetProjects.length}
                </div>
              </div>

              <div style={{ padding: 14, background: 'var(--light-grey)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL SANCTIONED BUDGET</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary-green)', marginTop: 2 }}>
                  ₹{totalBudget.toLocaleString('en-IN')} Cr
                </div>
              </div>

              <div style={{ padding: 14, background: 'var(--light-grey)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>ACTUAL EXPENDITURE</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#3B82F6', marginTop: 2 }}>
                  ₹{totalSpend.toLocaleString('en-IN')} Cr
                </div>
              </div>

              <div style={{ padding: 14, background: 'var(--light-grey)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>PROJECTED FINAL OUTLAY</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: totalPredicted > totalBudget ? 'var(--red-accent)' : 'var(--primary-green)', marginTop: 2 }}>
                  ₹{totalPredicted.toLocaleString('en-IN')} Cr
                </div>
              </div>

              <div style={{ padding: 14, background: 'var(--light-grey)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>AVERAGE PROGRESS</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-dark)', marginTop: 2 }}>
                  {avgProgress}%
                </div>
              </div>
            </div>

            {/* Formatted Project Table for this Report */}
            <div style={{ overflowX: 'auto', marginBottom: 20 }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Project &amp; ID</th>
                    <th>Category</th>
                    <th>Sanctioned Budget</th>
                    <th>Spend to Date</th>
                    <th>Progress</th>
                    <th>AI Risk Score</th>
                    <th>Predicted Delay</th>
                    <th>Current Status</th>
                  </tr>
                </thead>
                <tbody>
                  {targetProjects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="font-semibold" style={{ fontSize: 13 }}>{p.name}</div>
                        <div className="text-muted text-sm">{p.projectId} &bull; {p.location}</div>
                      </td>
                      <td>
                        <span className="badge badge-grey">{p.category}</span>
                      </td>
                      <td className="font-semibold">₹{p.budget} Cr</td>
                      <td className="text-muted">₹{p.expenditure} Cr ({Math.round((p.expenditure / p.budget) * 100)}%)</td>
                      <td style={{ minWidth: 100 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 700 }}>{p.progress}%</span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            p.riskScore >= 70 ? 'badge-danger' : p.riskScore >= 45 ? 'badge-warning' : 'badge-success'
                          }`}
                        >
                          {p.riskScore} / 100
                        </span>
                      </td>
                      <td>
                        {p.predictedDelay > 0 ? (
                          <span style={{ color: 'var(--red-accent)', fontWeight: 700 }}>+{p.predictedDelay} d</span>
                        ) : (
                          <span style={{ color: 'var(--primary-green)', fontWeight: 600 }}>On Schedule</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            p.status === 'On Track' || p.status === 'Completed'
                              ? 'badge-success'
                              : p.status === 'At Risk'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Executive Remarks Footer */}
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--pale-yellow)',
                border: '1px solid #f5e0a0',
                fontSize: 12.5,
                color: 'var(--text-dark)',
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: '#92710a' }}>Auditor Observation &amp; Predictive Guidance:</strong> Cross-correlation
              indicates that 2 of the inspected projects exhibit high risk of milestone slippage attributed to supply-chain
              material escalation and localized labour deficit. It is advised that the Department of Infrastructure expedite
              clearances for Section 4-7 on National Highway-52 and approve rate adjustments for Narmada River Bridge steel procurement.
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header"><div className="card-title">Individual Project Reports</div></div>
        <div className="card-body">
          {projects.length === 0 && <p className="text-muted">No projects available.</p>}
          {projects.map(p => <div key={p.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, padding:'12px 0', flexWrap:'wrap' }}>
            <div><strong>{p.name}</strong><div className="text-muted text-sm">{p.projectId}</div></div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-sm btn-secondary" onClick={() => handleDownloadCSV(p)}><Download size={13} /> Download CSV</button>
              <button className="btn btn-sm btn-outline" onClick={() => printProject(p)}><Printer size={13} /> Print / Save PDF</button>
            </div>
          </div>)}
        </div>
      </div>
    </div>
  );
};

export default Reports;

