import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { socket } from "../socket";
import { api } from "../api";
import ReactFlow from "reactflow";
import "reactflow/dist/style.css";
import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const [logs, setLogs] = useState<string[]>([]);
  const [stepStatus, setStepStatus] = useState<any>({});
  const { user } = useAuth();

  useEffect(() => {
    socket.on("step.update", (data) => {
      if (data.status === "FAILED") {
        console.log("AI ANALYSIS:", data.ai);
        toast.error(`Step ${data.stepId} failed${data.ai ? ": " + data.ai : ""}`);
      }

      setLogs((prev) => [
        ...prev,
        `${data.stepId} → ${data.status}`,
      ]);

      setStepStatus((prev: any) => ({
        ...prev,
        [data.stepId]: data.status,
      }));
    });

    socket.on("run.update", (data) => {
      setLogs((prev) => [
        ...prev,
        `RUN → ${data.status}`,
      ]);
    });

    return () => {
      socket.off("step.update");
      socket.off("run.update");
    };
  }, []);

  const runWorkflow = async () => {
    if (user.role === "VIEWER") {
      toast.error("You don't have permission to run workflows");
      return;
    }
    await api.post("/workflow/run", {
      id: "cc112d82-b4ca-4b0d-abca-97aab7b1047f",
      steps: [
        {
          id: "A",
          type: "http",
          next: ["B", "C"],
          config: { forceFail: user.role !== "ADMIN" },
        },
        { id: "B", type: "delay", config: { ms: 1000 }, next: ["D"] },
        { id: "C", type: "script", next: ["D"] },
        { id: "D", type: "http" },
      ],
    });
  };

  const baseNodes = [
    { id: "A", data: { label: "A" }, position: { x: 0, y: 0 } },
    { id: "B", data: { label: "B" }, position: { x: 200, y: 100 } },
    { id: "C", data: { label: "C" }, position: { x: 200, y: -100 } },
    { id: "D", data: { label: "D" }, position: { x: 400, y: 0 } },
  ];

  const nodes = baseNodes.map((n) => ({
    ...n,
    style: {
      background:
        stepStatus[n.id] === "SUCCESS"
          ? "#22c55e"
          : stepStatus[n.id] === "FAILED"
          ? "#ef4444"
          : stepStatus[n.id] === "RUNNING"
          ? "#facc15"
          : "#e5e7eb",
      color: "black",
      padding: 10,
      borderRadius: 8,
    },
  }));

  const edges = [
    { id: "e1", source: "A", target: "B" },
    { id: "e2", source: "A", target: "C" },
    { id: "e3", source: "B", target: "D" },
    { id: "e4", source: "C", target: "D" },
  ];

  // Calculate metrics based on stepStatus
  const stepStatuses = Object.values(stepStatus) as string[];
  const activeRuns = stepStatuses.filter(status => status === "RUNNING").length;
  const totalCompleted = stepStatuses.filter(status => status === "SUCCESS" || status === "FAILED").length;
  const successCount = stepStatuses.filter(status => status === "SUCCESS").length;
  const failureCount = stepStatuses.filter(status => status === "FAILED").length;
  const successRate = totalCompleted > 0 ? Math.round((successCount / totalCompleted) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <button
          onClick={runWorkflow}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Run Workflow
        </button>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Active Runs</h3>
          <p className="text-xl font-bold">{activeRuns}</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Success Rate</h3>
          <p className="text-xl font-bold text-green-500">{successRate}%</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Failures</h3>
          <p className="text-xl font-bold text-red-500">{failureCount}</p>
        </div>
      </div>

      {/* DAG */}
      <div className="bg-white p-4 rounded shadow h-64">
        <ReactFlow nodes={nodes} edges={edges} />
      </div>

      {/* Logs */}
      <div className="bg-black text-green-400 p-4 rounded h-40 overflow-auto font-mono text-sm">
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>
    </div>
  );
}