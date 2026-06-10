import React, { useState } from "react";

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [status, setStatus] = useState("");
  const [isPdfProcessed, setIsPdfProcessed] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const statusLower = status.toLowerCase();
  const hasStatus = Boolean(status);
  const isErrorStatus =
    statusLower.includes("error") || statusLower.includes("failed") || statusLower.includes("please select") || statusLower.includes("please enter");
  const isSuccessStatus = statusLower.includes("successfully");
  const isLoadingStatus = loading || statusLower.includes("uploading") || statusLower.includes("getting answer");
  const selectedFileName = pdfFile?.name ?? "No PDF selected yet";

  const handleFileChange = (e) => {
    setPdfFile(e.target.files?.[0] ?? null);
    setStatus("");
    setIsPdfProcessed(false);
    setAnswer("");
    setQuestion("");
  };

  const handleUpload = async () => {
    if (!pdfFile) {
      setStatus("Please select a PDF file.");
      return;
    }

    setLoading(true);
    setStatus("Uploading and processing PDF...");
    setIsPdfProcessed(false);
    setAnswer("");
    setQuestion("");

    try {
      const formData = new FormData();
      formData.append("pdf", pdfFile);

      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process PDF.");
      }

      setStatus("PDF processed successfully. You can now ask questions.");
      setIsPdfProcessed(true);
    } catch (error) {
      setStatus(error.message || "An error occurred during upload.");
      setIsPdfProcessed(false);
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async () => {
    if (!question.trim()) {
      setStatus("Please enter a question.");
      return;
    }

    setLoading(true);
    setStatus("Getting answer...");
    setAnswer("");

    try {
      const response = await fetch("http://localhost:5000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error("Failed to get answer.");
      }

      const data = await response.json();
      setAnswer(data.answer || "No answer returned.");
      setStatus("");
    } catch (error) {
      setStatus(error.message || "An error occurred while asking the question.");
      setAnswer("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="absolute top-24 right-[-6rem] h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-[-5rem] h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <main className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium tracking-[0.24em] text-slate-300 uppercase shadow-[0_12px_50px_rgba(2,6,23,0.35)] backdrop-blur-md">
            AI Document Intelligence
          </div>

          <div className="relative isolate mb-6">
            <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-violet-500/20 via-cyan-400/20 to-fuchsia-500/20 blur-3xl" />
            <h1 className="font-display gradient-text text-balance text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-7xl">
              Research Paper Scraper
            </h1>
          </div>

          <p className="max-w-3xl text-pretty text-base leading-8 text-slate-300 sm:text-lg lg:text-xl">
            Upload research papers and chat with your documents using AI.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm text-slate-300">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">Upload PDF</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">Processing</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">Ask Questions</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">Read Answers</span>
          </div>
        </header>

        <section className="mt-10 grid flex-1 gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          <div className="shine-border glass-card relative overflow-hidden rounded-[2rem] p-1 shadow-2xl shadow-violet-950/30">
            <div className="upload-grid relative overflow-hidden rounded-[1.9rem] border border-white/5 bg-[linear-gradient(180deg,rgba(15,23,42,0.86),rgba(15,23,42,0.7))] p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300/80">Step 1</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Upload your paper</h2>
                </div>
                <div className="hidden rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100 sm:block">
                  Drag and drop ready
                </div>
              </div>

              <label className="group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-[1.6rem] border border-dashed border-slate-600/80 bg-white/[0.03] px-6 text-center transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300/60 hover:bg-white/[0.05]">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />

                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/20 via-violet-500/20 to-fuchsia-500/20 shadow-[0_0_40px_rgba(34,211,238,0.18)] transition duration-300 group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="h-10 w-10 text-cyan-200" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4" />
                    <path d="m8 8 4-4 4 4" />
                    <path d="M4 16.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2.5" />
                  </svg>
                </div>

                <p className="text-lg font-semibold text-white">Drop your PDF here</p>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-400 sm:text-base">
                  Or click anywhere in this card to browse and select a research paper.
                </p>

                <div className="mt-6 inline-flex max-w-full items-center gap-3 rounded-full border border-white/10 bg-slate-950/40 px-4 py-2 text-sm text-slate-300 shadow-lg shadow-black/20">
                  <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.9)]" />
                  <span className="truncate">{selectedFileName}</span>
                </div>

                <p className="mt-4 text-xs uppercase tracking-[0.28em] text-slate-500">PDF only</p>
              </label>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <button
                  onClick={handleUpload}
                  disabled={loading || !pdfFile}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-5 py-4 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(59,130,246,0.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_60px_rgba(59,130,246,0.45)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                      Processing PDF
                    </>
                  ) : (
                    <>Upload PDF</>
                  )}
                </button>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400 backdrop-blur-md">
                  Once processed, the question panel unlocks below.
                </div>
              </div>

              <div
                className={`status-enter mt-6 flex items-start gap-3 rounded-2xl border px-4 py-4 text-sm leading-6 ${
                  !hasStatus
                    ? 'border-white/10 bg-white/[0.03] text-slate-400'
                    : isErrorStatus
                      ? 'border-red-500/20 bg-red-500/10 text-red-200'
                      : isSuccessStatus
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100'
                        : 'border-cyan-500/20 bg-cyan-500/10 text-cyan-100'
                }`}
              >
                <span
                  className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    !hasStatus
                      ? 'bg-slate-500'
                      : isErrorStatus
                        ? 'bg-red-400'
                        : isSuccessStatus
                          ? 'bg-emerald-400'
                          : 'bg-cyan-300'
                  } ${isLoadingStatus ? 'animate-pulse' : ''}`}
                />
                <span className="min-h-[1.5rem]">{status || 'Ready when you are. Upload a PDF to begin.'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {isPdfProcessed && (
              <section className="glass-card rounded-[2rem] border border-white/10 p-1 shadow-2xl shadow-slate-950/30">
                <div className="rounded-[1.9rem] border border-white/5 bg-[linear-gradient(180deg,rgba(15,23,42,0.88),rgba(15,23,42,0.74))] p-6 sm:p-8">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300/80">Step 2</p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Ask questions</h2>
                    </div>
                    <div className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-100">
                      AI chat mode
                    </div>
                  </div>

                  <div className="rounded-[1.4rem] border border-white/10 bg-slate-950/40 p-3 shadow-inner shadow-black/20">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                      <div className="flex-1">
                        <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                          Your question
                        </label>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 transition duration-300 focus-within:border-cyan-400/60 focus-within:bg-white/[0.05] focus-within:shadow-[0_0_0_1px_rgba(34,211,238,0.18)]">
                          <input
                            type="text"
                            placeholder="Type your question here..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={loading}
                            className="modern-question-input w-full bg-transparent text-base text-white outline-none placeholder:text-slate-500 sm:text-lg"
                          />
                        </div>
                      </div>

                      <button
                        className="modern-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-5 py-4 text-sm font-semibold text-white shadow-[0_18px_50px_rgba(59,130,246,0.3)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_60px_rgba(59,130,246,0.42)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60 lg:min-w-[140px]"
                        onClick={handleAsk}
                        disabled={loading || !question.trim()}
                      >
                        {loading ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                            Loading...
                          </>
                        ) : (
                          <>Ask</>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {answer && (
              <section className="glass-card rounded-[2rem] border border-white/10 p-1 shadow-2xl shadow-emerald-950/20">
                <div className="rounded-[1.9rem] border border-white/5 bg-[linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.76))] p-6 sm:p-8">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300/80">Response</p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">AI answer</h2>
                    </div>
                    <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-100">
                      Ready
                    </div>
                  </div>

                  <div className="answer-prose max-h-[36rem] overflow-auto rounded-[1.4rem] border border-white/10 bg-slate-950/45 p-5 text-slate-200 ai-scrollbar sm:p-6">
                    {answer}
                  </div>
                </div>
              </section>
            )}

            {!isPdfProcessed && (
              <section className="glass-card rounded-[2rem] border border-white/10 p-1 shadow-2xl shadow-slate-950/20">
                <div className="rounded-[1.9rem] border border-white/5 bg-[linear-gradient(180deg,rgba(15,23,42,0.78),rgba(15,23,42,0.66))] p-6 sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Step 2</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Chat unlocks after upload</h2>
                  <p className="mt-3 max-w-md text-sm leading-7 text-slate-400">
                    After the PDF is processed, this area becomes your AI chat surface for asking follow-up questions.
                  </p>
                </div>
              </section>
            )}
          </div>
        </section>

        <footer className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-slate-500 sm:mt-10">
          &copy; {new Date().getFullYear()} Research Paper Scraper
        </footer>
      </main>
    </div>
  );
}

export default App;
