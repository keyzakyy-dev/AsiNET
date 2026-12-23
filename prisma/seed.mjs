// Seed data dummy AsiNET — user, kelas, materi, kuis (untuk dev & uji).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("rahasia123", 10);

  // User (hapus semua dulu agar idempoten)
  await prisma.answer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.material.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.class.deleteMany();
  await prisma.user.deleteMany();

  const [guru, siswa] = await Promise.all([
    prisma.user.create({ data: { name: "Pak Ahmad", email: "guru@asinet.test", passwordHash: hash, role: "GURU" } }),
    prisma.user.create({ data: { name: "Rani", email: "siswa@asinet.test", passwordHash: hash, role: "SISWA" } }),
  ]);

  const kelas = await prisma.class.create({
    data: {
      title: "Aljabar Linear",
      description: "Fondasi persamaan dan sistem linier, 8 modul + 3 kuis.",
      teacherId: guru.id,
    },
  });

  await prisma.enrollment.create({ data: { studentId: siswa.id, classId: kelas.id } });

  const [m1, m2] = await Promise.all([
    prisma.material.create({ data: { classId: kelas.id, title: "Persamaan Linear", content: "Materi teks tentang persamaan linear satu variabel.", orderIndex: 1 } }),
    prisma.material.create({ data: { classId: kelas.id, title: "Sistem Linier", content: "Materi tentang sistem persamaan linier.", videoUrl: "https://youtu.be/dQw4w9WgXcQ", orderIndex: 2 } }),
  ]);

  await prisma.progress.create({ data: { studentId: siswa.id, materialId: m1.id } });

  const quiz = await prisma.quiz.create({
    data: { classId: kelas.id, title: "Kuis Aljabar 1", description: "Kuis pilihan ganda, 3 soal.", maxAttempts: 3 },
  });

  const q1 = await prisma.question.create({ data: { quizId: quiz.id, text: "Berapakah hasil dari 3x + 5 jika x = 2?", orderIndex: 1, points: 1 } });
  const [oA, oB] = await Promise.all([
    prisma.option.create({ data: { questionId: q1.id, text: "11", isCorrect: true } }),
    prisma.option.create({ data: { questionId: q1.id, text: "8", isCorrect: false } }),
  ]);

  const q2 = await prisma.question.create({ data: { quizId: quiz.id, text: "Nilai maksimum f(x) = -x^2 + 4x adalah?", orderIndex: 2, points: 1 } });
  await prisma.option.createMany({ data: [{ questionId: q2.id, text: "4", isCorrect: true }, { questionId: q2.id, text: "2", isCorrect: false }] });

  console.log("Seed OK: 2 user, 1 kelas, 2 materi, 1 kuis (2 soal).");
  console.log("  Login guru : guru@asinet.test / rahasia123");
  console.log("  Login siswa: siswa@asinet.test / rahasia123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => await prisma.$disconnect());
