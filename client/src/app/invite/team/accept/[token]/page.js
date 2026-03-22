"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Loader } from "lucide-react";

export default function AcceptTeamInvitePage({ params }) {
  const { token } = use(params);
  const router = useRouter();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [teamId, setTeamId] = useState(null);

  useEffect(() => {
    const accept = async () => {
      // If not logged in → save token in URL and redirect to login
      const authToken = localStorage.getItem("token");
      if (!authToken) {
        router.push(`/login?redirect=/invite/team/accept/${token}`);
        return;
      }
      try {
        const { data } = await api.get(`/invite/teams/invite/accept/${token}`);
        setStatus("success");
        setMessage(data.message);
        setTeamId(data.team._id);
        toast.success("You joined the team!");
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Invalid or expired invite link");
        toast.error("Failed to join team");
      }
    };
    if (token) accept();
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 w-full max-w-md text-center">
        <span className="text-3xl mb-4 block">ΔX DeltaX</span>

        {status === "loading" && (
          <>
            <Loader size={40} className="text-indigo-400 animate-spin mx-auto mb-4" />
            <h2 className="text-white text-xl font-semibold">Joining team...</h2>
            <p className="text-gray-400 text-sm mt-2">Please wait while we verify your invite.</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle size={48} className="text-emerald-400 mx-auto mb-4" />
            <h2 className="text-white text-xl font-semibold">You're in! 🎉</h2>
            <p className="text-gray-400 text-sm mt-2 mb-6">{message}</p>
            <button
              onClick={() => router.push(teamId ? `/teams/${teamId}` : "/teams")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium transition">
              Go to Team
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle size={48} className="text-red-400 mx-auto mb-4" />
            <h2 className="text-white text-xl font-semibold">Invite Failed</h2>
            <p className="text-gray-400 text-sm mt-2 mb-6">{message}</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-lg font-medium transition">
              Go to Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}