import { useState } from 'react';
import {
  BookMarked,
  Bot,
  Cpu,
  Database,
  FileText,
  Lock,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';

const SAMPLE_PROMPTS = [
  {
    question:
      "Explain Dijkstra's algorithm time complexity with a binary heap vs Fibonacci heap.",
    sourceBook: 'Introduction to Algorithms (4th Edition) — Cormen et al.',
    chapter: 'Chapter 22: Single-Source Shortest Paths • pp. 620–626',
    previewSnippet:
      'Using a binary min-heap, Dijkstra’s algorithm runs in O((V + E) log V) time. With a Fibonacci heap, DECREASE-KEY amortizes to O(1), yielding O(V log V + E).',
  },
  {
    question: 'What are the four Coffman conditions required for an OS deadlock?',
    sourceBook: 'Operating System Concepts (10th Edition) — Silberschatz',
    chapter: 'Chapter 8: Deadlocks • pp. 319–322',
    previewSnippet:
      'A deadlock situation can arise if and only if four conditions hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, and (4) Circular Wait.',
  },
  {
    question: 'Compare BCNF and 3NF decomposition trade-offs in relational databases.',
    sourceBook: 'Database System Concepts (7th Edition) — Silberschatz & Korth',
    chapter: 'Chapter 7: Relational Database Design • pp. 342–351',
    previewSnippet:
      'Any schema can be decomposed into BCNF losslessly, though dependency preservation is not always guaranteed; 3NF guarantees both lossless-join and dependency preservation.',
  },
];

const ARCHITECTURE_STAGES = [
  {
    step: '01',
    title: 'PDF Ingestion & Chunking',
    detail: 'Course syllabi and library textbook PDFs are parsed into indexed text chunks.',
    icon: FileText,
    color: 'bg-[#eef3f8] text-[#24425c] border-[#d3dfeb]',
  },
  {
    step: '02',
    title: 'Vector Embeddings Index',
    detail: 'Chunks are embedded with Book ISBN, Department, and Page metadata.',
    icon: Database,
    color: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    step: '03',
    title: 'Syllabus Retrieval',
    detail: 'Semantic search fetches the most relevant textbook passages for a question.',
    icon: Search,
    color: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    step: '04',
    title: 'Grounded Citations',
    detail: 'Responses are generated strictly from library holdings with page references.',
    icon: Cpu,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

export default function AcademicAiPreview() {
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const activeSample = SAMPLE_PROMPTS[selectedPromptIdx];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          Architectural Preview • Upcoming Module
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-stone-900">
          Ask Academic AI — RAG
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Preview of the syllabus assistant that will answer questions grounded in library textbook
          PDFs.
        </p>
      </div>

      {/* Main Architectural Preview Card */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        {/* Comfy Light Header Banner */}
        <div className="border-b border-stone-200 bg-[#f2f5f8] px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#24425c] text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  RAG Syllabus Assistant Architecture
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-stone-600">
                  Answers will be grounded in indexed textbooks from the library catalog with direct
                  chapter and page citations.
                </p>
              </div>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700">
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              Coming Soon
            </div>
          </div>
        </div>

        {/* 4-Stage RAG Pipeline Architecture */}
        <div className="border-b border-stone-200 bg-stone-50/70 p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Retrieval-Augmented Generation Pipeline
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {ARCHITECTURE_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-stone-400">
                      STAGE {stage.step}
                    </span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${stage.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-stone-900">{stage.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{stage.detail}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Mock Preview Area */}
        <div className="p-6">
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12">
            {/* Sample syllabus questions */}
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Sample Syllabus Queries
              </p>
              <div className="space-y-2.5">
                {SAMPLE_PROMPTS.map((item, idx) => {
                  const active = idx === selectedPromptIdx;
                  return (
                    <button
                      key={item.question}
                      type="button"
                      onClick={() => setSelectedPromptIdx(idx)}
                      className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#24425c] bg-[#eef3f8]/70'
                          : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      <p className="text-xs font-semibold text-stone-900">{item.question}</p>
                      <p className="mt-1.5 text-[11px] font-medium text-[#24425c]">
                        {item.sourceBook}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mocked grounded response preview */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50 p-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                    <Sparkles className="h-3.5 w-3.5 text-[#24425c]" />
                    Sample Grounded Output
                  </span>
                  <span className="rounded-md bg-stone-200/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-600">
                    PREVIEW
                  </span>
                </div>

                {/* User bubble */}
                <div className="rounded-xl bg-[#24425c] px-4 py-3 text-sm text-white">
                  {activeSample.question}
                </div>

                {/* Assistant grounded bubble */}
                <div className="rounded-xl border border-stone-200 bg-white p-4">
                  <p className="text-sm leading-relaxed text-stone-800">
                    {activeSample.previewSnippet}
                  </p>

                  <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                    <BookMarked className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div className="text-xs">
                      <p className="font-bold text-emerald-900">{activeSample.sourceBook}</p>
                      <p className="text-emerald-700">{activeSample.chapter}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disabled input bar */}
              <div className="mt-5">
                <div className="flex items-center gap-2 rounded-xl border border-stone-300 bg-stone-100 px-3.5 py-2.5 opacity-80">
                  <input
                    type="text"
                    disabled
                    value=""
                    placeholder="PDF Vector Indexing & Q&A endpoint coming soon..."
                    className="w-full bg-transparent text-xs text-stone-500 outline-none cursor-not-allowed"
                  />
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-1 rounded-lg bg-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-600 cursor-not-allowed"
                  >
                    <Send className="h-3 w-3" />
                    Ask
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
