import { useNavigate } from "react-router-dom";

export function MorkBorgPlaceholder() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
        <h1 className="text-3xl font-black">MÖRK BORG</h1>
        <p className="text-slate-300">Character creator coming soon.</p>

        <button
          onClick={() => navigate("/create")}
          className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold"
        >
           Back to system choice
        </button>
      </div>
    </div>
  );
}
