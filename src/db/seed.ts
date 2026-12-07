import { db } from "./index";
import { tracks, questions } from "./schema";
import { INITIAL_TRACKS, INITIAL_QUESTIONS } from "./seed-data";

async function seed() {
  if (!db) {
    console.error(
      "DATABASE_URL não configurada. Defina DATABASE_URL no .env para popular o PostgreSQL."
    );
    process.exit(1);
  }

  console.log("Semeando trilhas do BitQuiz...");
  for (const track of INITIAL_TRACKS) {
    await db
      .insert(tracks)
      .values(track)
      .onConflictDoUpdate({
        target: tracks.slug,
        set: {
          title: track.title,
          description: track.description,
          icon: track.icon,
          accentColor: track.accentColor,
          order: track.order,
        },
      });
  }

  console.log(`Semeando ${INITIAL_QUESTIONS.length} questões...`);
  for (const q of INITIAL_QUESTIONS) {
    await db
      .insert(questions)
      .values({
        id: q.id,
        stack: q.stack,
        difficulty: q.difficulty,
        codeTemplate: q.codeTemplate,
        variablesSchema: q.variablesSchema,
        language: q.language,
        prompt: q.prompt,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
        docUrl: q.docUrl,
        authorGithub: q.authorGithub,
        status: q.status,
        timesShown: q.timesShown,
        timesCorrect: q.timesCorrect,
      })
      .onConflictDoUpdate({
        target: questions.id,
        set: {
          stack: q.stack,
          difficulty: q.difficulty,
          codeTemplate: q.codeTemplate,
          variablesSchema: q.variablesSchema,
          language: q.language,
          prompt: q.prompt,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          docUrl: q.docUrl,
          authorGithub: q.authorGithub,
          status: q.status,
        },
      });
  }

  console.log("Seed concluído com sucesso!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Erro ao rodar seed:", err);
  process.exit(1);
});
