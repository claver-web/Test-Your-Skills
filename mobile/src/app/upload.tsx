import * as DocumentPicker from "expo-document-picker";
import { RequireAuth } from "@/components/guard";
import { File, UploadType } from "expo-file-system";
import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { Button, Card, ErrorBox, Screen, Txt } from "@/components/ui";
import { API_URL, api, authHeaders } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BODY, useTheme } from "@/lib/theme";

interface Job {
  id: string;
  name: string;
  pages: number;
  parts: number;
  nextPart: number;
  added: number;
  found: number;
  duplicates: number;
  warnings: string[];
  status: "running" | "done";
}
interface SheetResult {
  id: string | null;
  name: string;
  added: number;
  duplicates: number;
  noCategory: number;
  invalid: number;
  rows: number;
  categories: { category: string; count: number }[];
}

const isSheet = (n: string) => /\.(xlsx|csv|txt)$/i.test(n);
const isPdf = (n: string) => /\.pdf$/i.test(n);

function Upload() {
  const t = useTheme();
  const { refresh } = useAuth();
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [pct, setPct] = useState(0);
  const [error, setError] = useState("");
  const [job, setJob] = useState<Job | null>(null);
  const [sheet, setSheet] = useState<SheetResult | null>(null);

  async function choose() {
    setError("");
    setJob(null);
    setSheet(null);
    const r = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true, multiple: false });
    if (r.canceled) return;
    const a = r.assets[0];
    if (/\.xls$/i.test(a.name)) return setError("Older .xls files are not supported. In Excel, choose Save As and pick .xlsx or .csv.");
    if (!isPdf(a.name) && !isSheet(a.name)) return setError("Please choose a PDF, Excel (.xlsx) or CSV file.");
    setFile(a);
  }

  async function sendFile(path: string, f: DocumentPicker.DocumentPickerAsset, mime: string) {
    const res = await new File(f.uri).upload(API_URL + path, {
      httpMethod: "POST",
      uploadType: UploadType.BINARY_CONTENT,
      mimeType: mime,
      headers: authHeaders({ "x-file-name": encodeURIComponent(f.name), "content-type": mime }),
      onProgress: ({ bytesSent, totalBytes }) => setPct(totalBytes ? Math.round((bytesSent / totalBytes) * 100) : 0),
    });
    let j: { error?: string } & Record<string, unknown> = {};
    try {
      j = JSON.parse(res.body);
    } catch {
      /* not JSON */
    }
    if (res.status < 200 || res.status >= 300) throw new Error(j.error || `Upload failed (${res.status}).`);
    return j;
  }

  /** A PDF goes straight to private storage through a link made for this one file, because the website cannot take large requests. */
  async function sendPdf(f: DocumentPicker.DocumentPickerAsset): Promise<Job> {
    const local = new File(f.uri);
    const to = await api<{ url: string; pathname: string; headers: Record<string, string> }>("/api/upload/phone", { body: { name: f.name, size: f.size ?? local.size } });
    const res = await local.upload(to.url, {
      httpMethod: "PUT",
      uploadType: UploadType.BINARY_CONTENT,
      mimeType: "application/pdf",
      headers: to.headers,
      onProgress: ({ bytesSent, totalBytes }) => setPct(totalBytes ? Math.round((bytesSent / totalBytes) * 100) : 0),
    });
    if (res.status < 200 || res.status >= 300) throw new Error(`The PDF could not be sent (${res.status}). Please try again.`);
    setStage("Opening your PDF");
    return (await api<{ job: Job }>("/api/upload/complete", { body: { pathname: to.pathname } })).job;
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError("");
    setJob(null);
    setSheet(null);
    setPct(0);
    try {
      if (isSheet(file.name)) {
        setStage("Sending your file");
        const j = await sendFile(`/api/upload-sheet?category=${encodeURIComponent(category.trim())}`, file, file.name.toLowerCase().endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv");
        setSheet(j as unknown as SheetResult);
      } else {
        setStage("Sending your PDF");
        let cur = await sendPdf(file);
        setJob(cur);
        setPct(0);
        // The server reads the PDF one slice at a time and saves each slice before starting the next.
        while (cur.status === "running") {
          setStage(`Reading part ${cur.nextPart + 1} of ${cur.parts}`);
          cur = (await api<{ job: Job }>(`/api/upload/${cur.id}/next`, { body: {} })).job;
          setJob(cur);
          setPct(Math.round((cur.nextPart / Math.max(1, cur.parts)) * 100));
        }
      }
      setFile(null);
      void refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  const sheetFile = !!file && isSheet(file.name);
  return (
    <Screen top={false}>
      <Txt color="muted" size={16}>Choose a PDF of MCQs, or an Excel or CSV file where every question has a category name. Uploaded MCQs are available to everyone for practice and tests.</Txt>


      <Card>
        <Txt weight="700">{file ? file.name : "No file chosen"}</Txt>
        {file?.size ? <Txt size={13} color="muted">{(file.size / 1024 / 1024).toFixed(1)} MB</Txt> : null}
        <Button label={file ? "Choose another file" : "Choose a file"} kind="ghost" onPress={choose} disabled={busy} />
      </Card>

      {sheetFile && (
        <Card>
          <Txt weight="700">Category name</Txt>
          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. Polity"
            placeholderTextColor={t.muted}
            maxLength={60}
            editable={!busy}
            accessibilityLabel="Category name"
            style={{ fontFamily: BODY, borderWidth: 1.5, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, color: t.text, backgroundColor: t.bg, fontSize: 16 }}
          />
          <Txt size={12} color="muted">
            A Category column in the file is used for each row, and this name fills in rows where it is empty. Rows with no category are not saved. Columns: Category, Question, Option A–D, Answer (A–D, 1–4 or the option text); optional Explanation, Topic, Difficulty, Exam, Year.
          </Txt>
        </Card>
      )}

      <Button label={busy ? stage || "Working…" : "Add questions"} onPress={run} busy={busy} disabled={!file} />

      {busy && (
        <View style={{ gap: 6 }}>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: t.surface2, overflow: "hidden" }}>
            <View style={{ height: 8, width: `${Math.max(pct, 4)}%`, backgroundColor: t.brand }} />
          </View>
          <Txt size={12} color="muted">
            {job ? `${job.added} questions saved so far. Keep the app open until reading finishes.` : "Keep the app open."}
          </Txt>
        </View>
      )}

      {error ? <ErrorBox message={error} /> : null}

      {job && job.status === "done" && (
        <Card style={{ borderColor: t.goodFill }}>
          <Txt weight="700" size={20}>
            {job.added > 0 ? `Added ${job.added} questions` : "No new questions were added"}
          </Txt>
          <Txt color="muted">
            Found {job.found} in {job.pages} pages{job.duplicates ? `, ${job.duplicates} already in your bank` : ""}.
          </Txt>
          {job.warnings.map((w) => (
            <Txt key={w} size={13} color="warn">
              {w}
            </Txt>
          ))}
          {job.added > 0 && <Button label="Start practising" onPress={() => router.replace("/practice")} />}
        </Card>
      )}

      {sheet && (
        <Card style={{ borderColor: sheet.added > 0 ? t.goodFill : t.warn }}>
          <Txt weight="700" size={20}>
            {sheet.added > 0 ? `Added ${sheet.added} questions` : "No new questions were added"}
          </Txt>
          <Txt color="muted">
            {sheet.rows} rows read{sheet.duplicates ? `, ${sheet.duplicates} already in your bank` : ""}.
          </Txt>
          {sheet.categories.length > 0 && <Txt>{sheet.categories.map((c) => `${c.category}: ${c.count}`).join(", ")}</Txt>}
          {sheet.noCategory > 0 && (
            <Txt size={13} color="warn">
              {sheet.noCategory} {sheet.noCategory === 1 ? "row was" : "rows were"} not saved because {sheet.noCategory === 1 ? "it has" : "they have"} no category name.
            </Txt>
          )}
          {sheet.invalid > 0 && (
            <Txt size={13} color="warn">
              {sheet.invalid} {sheet.invalid === 1 ? "row was" : "rows were"} not saved because the question, options or answer {sheet.invalid === 1 ? "is" : "are"} missing or the answer matches no option.
            </Txt>
          )}
          {sheet.id && <Button label="Start practising" onPress={() => router.replace("/practice")} />}
        </Card>
      )}
    </Screen>
  );
}

export default function UploadScreen() {
  return (
    <RequireAuth>
      <Upload />
    </RequireAuth>
  );
}
