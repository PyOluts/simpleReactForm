import { useNavigate } from "react-router-dom";

export function CreateHome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-3xl space-y-6">
        <h1 className="text-4xl font-black text-center text-blue-400">Choose a system</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/create/dnd5e")}
            className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-left hover:border-blue-500 transition"
          >
            <div className="text-2xl font-bold">D&D 5e</div>
            <div className="text-slate-400 mt-2">Full character creator (SRD)</div>
          </button>

          <button
            onClick={() => navigate("/create/morkborg")}
            className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-left hover:border-purple-500 transition"
          >
            <div className="text-2xl font-bold">MÖRK BORG</div>
            <div className="text-slate-400 mt-2">Coming soon (placeholder)</div>
          </button>
        </div>

        <button
          onClick={() => navigate("/landing")}
          className="w-full mt-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700"
        >
           Back
        </button>
      </div>
    </div>
  );
}
