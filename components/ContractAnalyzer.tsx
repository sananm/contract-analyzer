'use client';

import { useState } from "react";
import type { ContractAnalysis } from "@/lib/schema";
import { ContractInput } from "./ContractInput";
import { LoadingState } from "./LoadingState";
import { AnalysisResults } from "./AnalysisResults";
import { ExampleContractButtons } from "./ExampleContractButtons";

type AppState = "idle" | "loading" | "result" | "error";

async function pollForResult(runId: string): Promise<ContractAnalysis> {
  const maxAttempts = 60; // 3s interval × 60 = 3 minutes max
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 3000));

    const res = await fetch(`/api/analyze?runId=${encodeURIComponent(runId)}`);
    const data = await res.json();

    if (data.status === "succeeded" && data.result) {
      return data.result as ContractAnalysis;
    }
    if (data.status === "failed") {
      throw new Error("Analysis failed. Please try again.");
    }
    // Otherwise still processing — continue polling
  }
  throw new Error("Analysis timed out. Please try a shorter contract.");
}

export function ContractAnalyzer() {
  const [text, setText] = useState("");
  const [appState, setAppState] = useState<AppState>("idle");
  const [result, setResult] = useState<ContractAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handleAnalyze() {
    if (!text.trim()) {
      setErrorMsg("Please paste a contract before analyzing.");
      setAppState("error");
      return;
    }

    setAppState("loading");
    setResult(null);
    setErrorMsg("");

    try {
      // Step 1: Create the run (returns instantly)
      const createRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText: text }),
      });

      const createData = await createRes.json();

      if (!createRes.ok || createData.error) {
        setErrorMsg(createData.message ?? "Something went wrong. Please try again.");
        setAppState("error");
        return;
      }

      // Step 2: Poll for result (no timeout issues — each poll is <1s)
      const analysis = await pollForResult(createData.runId);
      setResult(analysis);
      setAppState("result");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setAppState("error");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Contract Analyzer</h1>
          <p className="text-sm text-gray-500">
            Paste any contract or legal agreement to get an instant AI-powered risk analysis.
          </p>
        </div>

        <ExampleContractButtons onSelect={setText} />
      </div>

      <ContractInput
        text={text}
        onChange={setText}
        onSubmit={handleAnalyze}
        isLoading={appState === "loading"}
      />

      {appState === "loading" && <LoadingState />}

      {appState === "result" && result && (
        <AnalysisResults analysis={result} />
      )}

      {appState === "error" && (
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="bg-red-50 border border-red-200 rounded-sm p-4" role="alert">
            <p className="text-sm font-medium text-red-800">Analysis failed</p>
            <p className="text-sm text-red-700 mt-1">{errorMsg}</p>
            <button
              onClick={() => setAppState("idle")}
              className="mt-3 text-sm text-red-700 underline hover:text-red-900"
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
