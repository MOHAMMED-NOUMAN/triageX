import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCaseById, saveAnnotations, startTeleSession } from '../api/mockApi';
import type { Annotation, CaseDetail } from '../types';
import CaseDetailView from '../components/CaseDetail.tsx';

function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    fetchCaseById(id)
      .then((data) => {
        if (!active) return;
        setCaseDetail(data);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load case. Check the connection or try again later.');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleEscalate = (caseId: string) => {
    console.info('Mock escalate', caseId);
  };

  const handleSendTele = async (caseId: string) => {
    const response = await startTeleSession(caseId, 'doctor_demo');
    navigate(response.url);
  };

  const handleSaveAnnotations = async (caseId: string, annotations: Annotation[]) => {
    await saveAnnotations(caseId, annotations);
  };

  if (!id) {
    return (
      <p className="text-sm text-slate-600">
        No case selected. Return to the dashboard to pick a case.
      </p>
    );
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Loading case details</p>;
  }

  if (error || !caseDetail) {
    return (
      <div className="space-y-2 text-sm text-slate-600">
        <p>{error ?? 'Case not available.'}</p>
        <button
          type="button"
          onClick={() => navigate('/cases')}
          className="inline-flex items-center rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4" aria-label="Case detail view">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Case {caseDetail.caseId}</h1>
        <p className="text-sm text-slate-600">Inspect imaging, heatmaps, and AI summary before acting.</p>
      </header>
      <CaseDetailView
        caseDetail={caseDetail}
        onEscalate={handleEscalate}
        onSendTele={handleSendTele}
        onSaveAnnotations={handleSaveAnnotations}
      />
    </div>
  );
}

export default CaseDetailPage;
