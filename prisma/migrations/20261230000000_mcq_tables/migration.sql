-- Only adds tables. Nothing that exists is changed or removed.
CREATE TABLE "Subject" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Topic" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "subjectId" INTEGER NOT NULL,
    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Mcq" (
    "id" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "options" TEXT[],
    "answerIndex" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL DEFAULT '',
    "subjectId" INTEGER NOT NULL,
    "topicId" INTEGER NOT NULL,
    "difficulty" TEXT NOT NULL,
    "exam" TEXT,
    "year" INTEGER,
    "source" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL DEFAULT '',
    "sourceUrl" TEXT,
    "answerFromSource" BOOLEAN NOT NULL DEFAULT false,
    "ownerId" TEXT,
    "ownerName" TEXT,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Mcq_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");
CREATE UNIQUE INDEX "Topic_subjectId_name_key" ON "Topic"("subjectId", "name");
CREATE UNIQUE INDEX "Mcq_hash_key" ON "Mcq"("hash");
CREATE INDEX "Mcq_subjectId_topicId_idx" ON "Mcq"("subjectId", "topicId");
CREATE INDEX "Mcq_exam_year_idx" ON "Mcq"("exam", "year");
CREATE INDEX "Mcq_ownerId_idx" ON "Mcq"("ownerId");
CREATE INDEX "Mcq_updatedAt_idx" ON "Mcq"("updatedAt");
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Mcq" ADD CONSTRAINT "Mcq_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Mcq" ADD CONSTRAINT "Mcq_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Mcq" ADD CONSTRAINT "Mcq_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Questions users already shared were kept in one JSON value. Copy them into the tables; the old value stays as a backup.
CREATE TEMPORARY TABLE shared_mcq AS
SELECT DISTINCT ON (q->>'hash')
    q,
    COALESCE(NULLIF(TRIM(q->>'subject'), ''), 'Other') AS subject,
    COALESCE(NULLIF(TRIM(q->>'topic'), ''), 'General') AS topic
FROM "AppState" s, jsonb_array_elements(CASE WHEN jsonb_typeof(s."value"->'questions') = 'array' THEN s."value"->'questions' ELSE '[]'::jsonb END) q
WHERE s."key" = 'community' AND q->>'id' IS NOT NULL AND q->>'hash' IS NOT NULL AND q->>'text' IS NOT NULL
  AND jsonb_typeof(q->'options') = 'array' AND jsonb_typeof(q->'answerIndex') = 'number';
INSERT INTO "Subject" ("name") SELECT DISTINCT subject FROM shared_mcq;
INSERT INTO "Topic" ("name", "subjectId") SELECT DISTINCT m.topic, s."id" FROM shared_mcq m JOIN "Subject" s ON s."name" = m.subject;
INSERT INTO "Mcq" ("id", "hash", "text", "options", "answerIndex", "explanation", "subjectId", "topicId", "difficulty", "exam", "year", "source", "sourceName", "sourceUrl", "answerFromSource", "ownerId", "ownerName", "updatedAt")
SELECT q->>'id', q->>'hash', q->>'text', ARRAY(SELECT jsonb_array_elements_text(q->'options')), (q->>'answerIndex')::int, COALESCE(q->>'explanation', ''),
       s."id", t."id", COALESCE(q->>'difficulty', 'intermediate'), q->>'exam', CASE WHEN jsonb_typeof(q->'year') = 'number' THEN (q->>'year')::int END,
       COALESCE(q->>'source', 'pdf'), COALESCE(q->>'sourceName', ''), q->>'sourceUrl', COALESCE((q->>'answerFromSource')::boolean, false),
       a."id", split_part(COALESCE(q->'community'->>'ownerName', 'A student'), ' ', 1), CURRENT_TIMESTAMP
FROM shared_mcq m
JOIN "Subject" s ON s."name" = m.subject
JOIN "Topic" t ON t."subjectId" = s."id" AND t."name" = m.topic
LEFT JOIN "Account" a ON a."id" = q->'community'->>'ownerId'
ON CONFLICT DO NOTHING;
DROP TABLE shared_mcq;
