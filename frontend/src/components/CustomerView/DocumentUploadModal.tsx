import React, { useState, useEffect } from 'react';
import { UploadCloud, FileText, Sparkles, Check, AlertCircle, X, CheckCircle2, Download } from 'lucide-react';
import { Obligation } from '../../types.js';
import { fetchSampleDocuments, extractDocument } from '../../services/api.js';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmObligations: (extracted: Obligation[]) => void;
}

interface SampleDocument {
  id: string;
  title: string;
  filename: string;
  rawText: string;
}

type ExtractedObligationDraft = Omit<Obligation, 'amount' | 'dueDay'> & {
  amount: string;
  dueDay: string;
};

function downloadSampleDocument(doc: SampleDocument) {
  const blob = new Blob([doc.rawText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = doc.filename.replace(/\.pdf$/i, '_demo.txt');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  onConfirmObligations
}) => {
  const [sampleDocs, setSampleDocs] = useState<SampleDocument[]>([]);
  const [selectedSampleId, setSelectedSampleId] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionEngine, setExtractionEngine] = useState<string>('');
  const [extractedList, setExtractedList] = useState<ExtractedObligationDraft[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchSampleDocuments()
        .then(docs => setSampleDocs(docs))
        .catch(err => console.error('Could not load sample docs:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRunExtraction = async () => {
    setIsExtracting(true);
    setErrorMessage(null);
    try {
      const result = await extractDocument({
        sampleDocId: selectedSampleId || undefined,
        rawText: rawText || undefined,
        file: selectedFile || undefined
      });
      setExtractedList(result.obligations.map(obligation => ({
        ...obligation,
        amount: String(obligation.amount),
        dueDay: String(obligation.dueDay)
      })));
      setExtractionEngine(result.extractedBy);
    } catch (err: any) {
      setErrorMessage(err.message || 'Extraction failed');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSelectSample = (doc: any) => {
    setSelectedSampleId(doc.id);
    setSelectedFile(null);
    setRawText(doc.rawText);
  };

  const handleUpdateExtractedItem = (
    index: number,
    field: 'name' | 'amount' | 'dueDay',
    value: string
  ) => {
    if (!extractedList) return;
    const updated = [...extractedList];
    updated[index] = { ...updated[index], [field]: value };
    setExtractedList(updated);
  };

  const handleConfirmAndAdd = () => {
    if (!extractedList || extractedList.length === 0) return;
    const hasInvalidValues = extractedList.some(item => {
      const amount = Number(item.amount);
      const dueDay = Number(item.dueDay);
      return !Number.isFinite(amount) || amount <= 0 ||
        !Number.isInteger(dueDay) || dueDay < 1 || dueDay > 30;
    });
    if (hasInvalidValues) {
      setErrorMessage('Enter a total due greater than zero and a due day from 1 to 30 for each item.');
      return;
    }

    onConfirmObligations(extractedList.map(({ amount, dueDay, ...item }) => ({
      ...item,
      amount: Number(amount),
      dueDay: Number(dueDay)
    })));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Gemini Financial Document Ingestion</h3>
              <p className="text-xs text-slate-400">
                Extracts amounts, due dates & minimum dues with mandatory user confirmation
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="overflow-y-auto py-4 space-y-4 pr-1">
          {/* Step 1: Document Selection if not yet extracted */}
          {!extractedList && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Option A: Quick Test with Sample Documents (1-Click)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {sampleDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleSelectSample(doc)}
                      className={`min-w-0 p-3 rounded-xl border text-left transition-all ${
                        selectedSampleId === doc.id
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex min-w-0 items-center space-x-1.5 mb-1">
                        <FileText className="w-3.5 h-3.5 text-blue-400" />
                        <span className="min-w-0 truncate text-xs font-bold" title={doc.title}>{doc.title}</span>
                      </div>
                      <span className="block truncate text-[10px] text-slate-400 font-mono" title={doc.filename}>
                        {doc.filename}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Option B: Upload File */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Option B: Upload Statement / Bill (PDF or Image)
                </label>
                <p className="mb-2 text-xs text-slate-500">
                  Download a sample file below, then select it here. PDF and image extraction requires Gemini.
                </p>
                <label className="border-2 border-dashed border-slate-700 hover:border-blue-500/50 bg-slate-950/40 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-colors">
                  <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                  <span className="max-w-full truncate text-xs font-medium text-slate-200" title={selectedFile?.name}>
                    {selectedFile ? selectedFile.name : 'Click to browse or drop statement here'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    Supports PDF, PNG, JPG, or TXT
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.txt"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                        setSelectedSampleId('');
                        setRawText('');
                      }
                    }}
                  />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sampleDocs.map((doc) => {
                    const demoFilename = doc.filename.replace(/\.pdf$/i, '_demo.txt');
                    return (
                      <button
                        key={`download-${doc.id}`}
                        type="button"
                        onClick={() => downloadSampleDocument(doc)}
                        title={`Download ${demoFilename}`}
                        className="flex max-w-full items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-300 hover:border-blue-500 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                        <span className="max-w-[190px] truncate">{demoFilename}</span>
                      </button>
                    );
                  })}
                  {['Rent_invoice.pdf', 'CC_statement.pdf'].map((filename) => (
                    <a
                      key={filename}
                      href={`/samples/${filename}`}
                      download={filename}
                      title={`Download ${filename}`}
                      className="flex max-w-full items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-300 hover:border-blue-500 hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                      <span className="max-w-[190px] truncate">{filename}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Preview of raw text / sample text */}
              {rawText && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Document Text Preview:
                  </label>
                  <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-300 font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                    {rawText}
                  </pre>
                </div>
              )}
            </>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Step 2: Human-In-The-Loop Confirmation View (Section 2 & 4 Requirement) */}
          {extractedList && (
            <div className="space-y-3">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-slate-200">
                    Extracted via <strong>{extractionEngine}</strong>. Please review and confirm amounts and due dates before adding to the forecast.
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {extractedList.map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Obligation Name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateExtractedItem(idx, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Total Due (₹)</label>
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => handleUpdateExtractedItem(idx, 'amount', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Due Day (1-30)</label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={item.dueDay}
                          onChange={(e) => handleUpdateExtractedItem(idx, 'dueDay', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                      {item.minimumDue && (
                        <span>Min Due: <strong className="text-slate-200 font-mono">₹{item.minimumDue.toLocaleString('en-IN')}</strong></span>
                      )}
                      {item.interestRate && (
                        <span>Annual Interest: <strong className="text-amber-300 font-mono">{item.interestRate}%</strong></span>
                      )}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        Category: {item.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          {extractedList ? (
            <>
              <button
                type="button"
                onClick={() => setExtractedList(null)}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                Re-upload / Back
              </button>
              <button
                type="button"
                onClick={handleConfirmAndAdd}
                className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Extracted Dues & Update Forecast</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isExtracting || (!selectedSampleId && !selectedFile && !rawText)}
                onClick={handleRunExtraction}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white shadow-lg shadow-blue-600/30 transition-all"
              >
                {isExtracting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Gemini Processing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Extract with Gemini</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
