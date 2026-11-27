import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const COPY = {
  Arabic: {
    title: "مُلخِّص الشخصيات بالذكاء الاصطناعي",
    subtitle: "اكتب اسم أي شخصية لتحصل على ملخص سريع وحقيقتين مثيرتين للاهتمام.",
    personLabel: "اسم الشخصية",
    personPlaceholder: "مثال: الحسن بن الهيثم أو Ada Lovelace",
    languageLabel: "لغة الإجابة",
    submitIdle: "اعرض الملخص",
    submitLoading: "جاري الإنشاء...",
    loadingTitle: "جاري البحث وكتابة الملخص...",
    loadingHint: "قد يستغرق الرد من 5 إلى 20 ثانية.",
    emptyPersonError: "الرجاء إدخال اسم الشخصية أولاً.",
    networkError: "تعذّر الاتصال بالخادم الخلفي. تأكد من تشغيله على:",
    resultHeading: "النتيجة",
    healthChecking: "جاري التحقق من الخادم...",
    healthOk: "الخادم متصل",
    healthOffline: "الخادم غير متصل",
  },
  English: {
    title: "AI Person Summary",
    subtitle: "Enter any person's name to get a short summary and two interesting facts.",
    personLabel: "Person's Name",
    personPlaceholder: "e.g., Ada Lovelace or Ibn al-Haytham",
    languageLabel: "Response Language",
    submitIdle: "Get Summary",
    submitLoading: "Generating...",
    loadingTitle: "Generating summary and facts...",
    loadingHint: "Responses usually take 5–20 seconds.",
    emptyPersonError: "Please enter a person's name first.",
    networkError: "Could not reach the backend server. Make sure it is running at:",
    resultHeading: "Summary",
    healthChecking: "Checking server...",
    healthOk: "Backend connected",
    healthOffline: "Backend offline",
  },
};

export default function App() {
  const [person, setPerson] = useState("");
  const [language, setLanguage] = useState("Arabic");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [health, setHealth] = useState("checking");

  const isArabicUI = language === "Arabic";
  const text = COPY[language] || COPY.Arabic;

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      try {
        const res = await fetch(`${API_URL}/api/health`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setHealth("offline");
          return;
        }
        const data = await res.json();
        setHealth(data?.status === "ok" ? "ok" : "offline");
      } catch (err) {
        if (err.name !== "AbortError") {
          setHealth("offline");
        }
      }
    }

    checkHealth();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedPerson = person.trim();

    if (!trimmedPerson) {
      setError(text.emptyPersonError);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/summary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          person: trimmedPerson,
          language,
        }),
      });

      if (!response.ok) {
        let serverMessage = `HTTP ${response.status}`;
        try {
          const errData = await response.json();
          if (typeof errData?.detail === "string") {
            serverMessage = errData.detail;
          } else if (Array.isArray(errData?.detail) && errData.detail[0]?.msg) {
            serverMessage = errData.detail[0].msg;
          }
        } catch {
          // Ignore JSON parse errors on non-JSON error bodies
        }
        throw new Error(serverMessage);
      }

      const data = await response.json();
      setResult({
        person: trimmedPerson,
        language,
        content: data.content,
      });
      setHealth("ok");
    } catch (err) {
      if (err instanceof TypeError) {
        setError(`${text.networkError} ${API_URL}`);
        setHealth("offline");
      } else {
        setError(err.message || "Unexpected error");
      }
    } finally {
      setLoading(false);
    }
  }

  const healthLabel =
    health === "ok"
      ? text.healthOk
      : health === "offline"
        ? text.healthOffline
        : text.healthChecking;

  return (
    <div className="page" dir={isArabicUI ? "rtl" : "ltr"}>
      <main className="container">
        <header className="header">
          <div className="status-row">
            <span className={`status-badge status-${health}`}>
              <span className="status-dot" aria-hidden="true" />
              {healthLabel}
            </span>
          </div>
          <h1>{text.title}</h1>
          <p className="subtitle">{text.subtitle}</p>
        </header>

        <section className="card">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="person-input">{text.personLabel}</label>
              <input
                id="person-input"
                type="text"
                value={person}
                onChange={(e) => {
                  setPerson(e.target.value);
                  if (error) setError("");
                }}
                placeholder={text.personPlaceholder}
                disabled={loading}
                autoComplete="off"
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="language-select">{text.languageLabel}</label>
                <select
                  id="language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={loading}
                >
                  <option value="Arabic">العربية (Arabic)</option>
                  <option value="English">English (الإنجليزية)</option>
                </select>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading && <span className="spinner" aria-hidden="true" />}
                <span>{loading ? text.submitLoading : text.submitIdle}</span>
              </button>
            </div>
          </form>
        </section>

        {error && (
          <section className="alert-error" role="alert">
            {error}
          </section>
        )}

        {loading && (
          <section className="card loading-card" aria-live="polite">
            <div className="loading-content">
              <span className="spinner spinner-lg" aria-hidden="true" />
              <div>
                <p className="loading-title">{text.loadingTitle}</p>
                <p className="loading-hint">{text.loadingHint}</p>
              </div>
            </div>
          </section>
        )}

        {result && !loading && (
          <section
            className="card result-card"
            dir={result.language === "Arabic" ? "rtl" : "ltr"}
            aria-live="polite"
          >
            <div className="result-header">
              <h2>{result.person}</h2>
              <span className="lang-pill">
                {result.language === "Arabic" ? "العربية" : "English"}
              </span>
            </div>
            <div className="markdown-body">
              <ReactMarkdown>{result.content}</ReactMarkdown>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
